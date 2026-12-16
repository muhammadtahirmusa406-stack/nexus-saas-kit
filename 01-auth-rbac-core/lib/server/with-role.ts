import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export type AppRole = "admin" | "operator" | "partner" | "user";

export type ActionResponse<T = void> =
  | (T extends void ? { success: true; data?: T } : { success: true; data: T })
  | { success: false; error: string };

export interface RoleContext {
  supabase: SupabaseClient;
  user: User;
  role: string;
  isAdmin: boolean;
  tenantId: string | null;
}

export function withRole<TInput, TOutput = void>(
  allowedRoles: AppRole[],
  handler: (ctx: RoleContext, input: TInput) => Promise<ActionResponse<TOutput>>
) {
  return async (input: TInput): Promise<ActionResponse<TOutput>> => {
    try {
      const supabase = await createClient();
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) return { success: false, error: "Authentication required." };

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, tenant_id")
        .eq("id", user.id)
        .maybeSingle();

      const role = String(profile?.role || "user").toLowerCase();
      const isAdmin = role === "admin" || role === "super_admin";

      if (!isAdmin && !allowedRoles.includes(role as AppRole)) {
        return { success: false, error: "Unauthorized: Insufficient role permissions." };
      }

      return await handler(
        { supabase, user, role, isAdmin, tenantId: (profile?.tenant_id as string | null) ?? null },
        input
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unexpected server error.";
      return { success: false, error: message };
    }
  };
}
