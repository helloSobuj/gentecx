"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { encryptSecret, decryptSecret } from "@/lib/security/vault";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
  secret?: string;
}

async function getRequestMeta() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for") ?? "unknown",
    userAgent: h.get("user-agent") ?? "unknown",
  };
}

export async function createCredential(businessId: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const name = formData.get("name")?.toString().trim();
  const secret = formData.get("secret")?.toString();
  if (!name || !secret) return { success: false, error: "Name and secret are required." };

  let encrypted: string;
  try {
    encrypted = encryptSecret(secret);
  } catch {
    console.error("VAULT_ENCRYPTION_KEY is missing or invalid");
    return { success: false, error: "The vault isn't configured yet. Please contact Gentecx support." };
  }

  const { data: credential, error } = await supabase
    .from("credentials")
    .insert({
      business_id: businessId,
      name,
      platform: formData.get("platform")?.toString() || null,
      username: formData.get("username")?.toString() || null,
      encrypted_secret: encrypted,
      notes: formData.get("notes")?.toString() || null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  const meta = await getRequestMeta();
  await supabase.from("credential_access_logs").insert({
    credential_id: credential.id,
    accessed_by: user.id,
    action: "create",
    ip_address: meta.ip.split(",")[0].trim(),
    user_agent: meta.userAgent,
  });
  await logAudit(supabase, { userId: user.id, action: "credential.created", entityType: "credentials", entityId: credential.id });

  revalidatePath("/dashboard/vault");
  return { success: true };
}

export async function revealCredential(credentialId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const { data: credential, error } = await supabase
    .from("credentials")
    .select("encrypted_secret")
    .eq("id", credentialId)
    .single();

  if (error || !credential) return { success: false, error: "Credential not found." };

  const meta = await getRequestMeta();
  await supabase.from("credential_access_logs").insert({
    credential_id: credentialId,
    accessed_by: user.id,
    action: "reveal",
    ip_address: meta.ip.split(",")[0].trim(),
    user_agent: meta.userAgent,
  });

  try {
    const secret = decryptSecret(credential.encrypted_secret);
    return { success: true, secret };
  } catch {
    return { success: false, error: "Couldn't decrypt this credential." };
  }
}

export async function deleteCredential(credentialId: string, businessId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const meta = await getRequestMeta();
  await supabase.from("credential_access_logs").insert({
    credential_id: credentialId,
    accessed_by: user.id,
    action: "delete",
    ip_address: meta.ip.split(",")[0].trim(),
    user_agent: meta.userAgent,
  });

  const { error } = await supabase.from("credentials").delete().eq("id", credentialId);
  if (error) return { success: false, error: error.message };

  await logAudit(supabase, { userId: user.id, action: "credential.deleted", entityType: "credentials", entityId: credentialId });
  revalidatePath("/dashboard/vault");
  return { success: true };
}
