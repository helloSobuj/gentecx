import "server-only";
import type { NotificationType } from "@/types/database";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

interface NotifyParams {
  type: NotificationType;
  title: string;
  message?: string | null;
  link?: string | null;
}

/** Service-role client when configured (bypasses RLS), else the caller's session (staff may insert per RLS). */
async function writer() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      return createAdminClient();
    } catch {
      /* fall through */
    }
  }
  return createClient();
}

/** Notify specific users. Never throws -- a failed notification must not break the action. */
export async function notifyUsers(userIds: (string | null | undefined)[], params: NotifyParams) {
  const ids = [...new Set(userIds.filter((id): id is string => !!id))];
  if (ids.length === 0) return;
  try {
    const supabase = await writer();
    const { error } = await supabase.from("notifications").insert(
      ids.map((user_id) => ({
        user_id,
        type: params.type,
        title: params.title,
        message: params.message ?? null,
        link: params.link ?? null,
      }))
    );
    if (error) console.error("notification insert failed", error.message);
  } catch (err) {
    console.error("notification insert failed", err);
  }
}

/** Notify the owner (and any members) of a business. */
export async function notifyBusiness(businessId: string, params: NotifyParams) {
  try {
    const supabase = await writer();
    const [{ data: biz }, { data: members }] = await Promise.all([
      supabase.from("businesses").select("owner_id").eq("id", businessId).maybeSingle(),
      supabase.from("business_members").select("user_id").eq("business_id", businessId),
    ]);
    await notifyUsers([biz?.owner_id, ...(members ?? []).map((m) => m.user_id)], params);
  } catch (err) {
    console.error("notifyBusiness failed", err);
  }
}

/** Notify every admin/staff account (e.g. a client opened a support ticket). */
export async function notifyStaff(params: NotifyParams) {
  try {
    const supabase = await writer();
    const { data } = await supabase.from("user_roles").select("user_id").in("role", ["admin", "staff"]);
    await notifyUsers((data ?? []).map((r) => r.user_id), params);
  } catch (err) {
    console.error("notifyStaff failed", err);
  }
}
