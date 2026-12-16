export interface KpiMetricCard {
  id: string;
  label: string;
  value: string | number;
  deltaPercent?: number;
  tone?: "neutral" | "success" | "warning" | "danger";
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}
