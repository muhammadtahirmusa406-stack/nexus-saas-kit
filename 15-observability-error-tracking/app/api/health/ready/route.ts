import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon) {
    return NextResponse.json({ status: "degraded", reason: "Missing Supabase env vars" }, { status: 503 });
  }

  try {
    const supabase = createClient(url, anon);
    const { error } = await supabase.from("profiles").select("id").limit(1);
    if (error && error.code !== "PGRST116") {
      return NextResponse.json({ status: "degraded", reason: error.message }, { status: 503 });
    }
    return NextResponse.json({ status: "ready", database: "connected", timestamp: new Date().toISOString() });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Readiness check failed";
    return NextResponse.json({ status: "down", reason: msg }, { status: 503 });
  }
}
