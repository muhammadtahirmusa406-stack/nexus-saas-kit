import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueuedJob } from "../../types/jobs";

export async function enqueueJob<TPayload extends Record<string, unknown>>(
  supabase: SupabaseClient,
  params: {
    jobName: string;
    idempotencyKey: string;
    payload: TPayload;
    delaySeconds?: number;
    maxAttempts?: number;
  }
): Promise<{ enqueued: boolean; duplicate?: boolean; error?: string }> {
  const runAfter = new Date(Date.now() + (params.delaySeconds ?? 0) * 1000).toISOString();

  const { error } = await supabase.from("job_queue").insert({
    job_name: params.jobName,
    idempotency_key: params.idempotencyKey,
    payload: params.payload,
    status: "pending",
    attempts: 0,
    max_attempts: params.maxAttempts ?? 3,
    run_after: runAfter,
  });

  if (error) {
    if (error.code === "23505") return { enqueued: false, duplicate: true };
    return { enqueued: false, error: error.message };
  }
  return { enqueued: true };
}

export async function processNextJobs(
  supabase: SupabaseClient,
  handlers: Record<string, (job: QueuedJob) => Promise<void>>,
  batchSize = 10
): Promise<{ processed: number; failed: number }> {
  const nowIso = new Date().toISOString();
  const { data: jobs } = await supabase
    .from("job_queue")
    .select("*")
    .in("status", ["pending", "failed"])
    .lte("run_after", nowIso)
    .order("run_after", { ascending: true })
    .limit(batchSize);

  let processed = 0;
  let failed = 0;

  for (const row of jobs ?? []) {
    const handler = handlers[row.job_name];
    if (!handler) continue;

    const nextAttempt = Number(row.attempts || 0) + 1;
    await supabase.from("job_queue").update({ status: "running", attempts: nextAttempt }).eq("id", row.id);

    try {
      await handler({
        id: row.id,
        jobName: row.job_name,
        idempotencyKey: row.idempotency_key,
        payload: row.payload,
        status: "running",
        attempts: nextAttempt,
        maxAttempts: row.max_attempts,
        runAfter: row.run_after,
      });
      await supabase.from("job_queue").update({ status: "completed", last_error: null }).eq("id", row.id);
      processed += 1;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Job execution error";
      const exhausted = nextAttempt >= Number(row.max_attempts || 3);
      const backoffSec = Math.pow(2, nextAttempt) * 15;
      await supabase
        .from("job_queue")
        .update({
          status: exhausted ? "dlq" : "failed",
          last_error: msg,
          run_after: new Date(Date.now() + backoffSec * 1000).toISOString(),
        })
        .eq("id", row.id);
      failed += 1;
    }
  }

  return { processed, failed };
}
