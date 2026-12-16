export interface TenantContext {
  tenantId: string;
  role: "owner" | "admin" | "member";
}

export function assertTenantAccess(recordTenantId: string | null, ctx: TenantContext): boolean {
  if (!recordTenantId) return false;
  return recordTenantId === ctx.tenantId;
}
