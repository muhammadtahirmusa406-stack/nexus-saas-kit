export type JobStatus = "pending" | "running" | "completed" | "failed" | "dlq";

export interface QueuedJob<TPayload = Record<string, unknown>> {
  id: string;
  jobName: string;
  idempotencyKey: string;
  payload: TPayload;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  runAfter: string;
  lastError?: string | null;
}
