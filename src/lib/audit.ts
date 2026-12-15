import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

interface AuditParams {
  userId: string;
  action: string; // e.g. "client.created", "invoice.updated", "credential.revealed"
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}

/** Writes one row to audit_logs. Never throws -- a failed audit write should
 *  not block the action it's logging. */
export async function logAudit(supabase: SupabaseClient, params: AuditParams) {
  try {
    await supabase.from("audit_logs").insert({
      user_id: params.userId,
      action: params.action,
      entity_type: params.entityType ?? null,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    console.error("audit log write failed", err);
  }
}
