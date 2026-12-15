import "server-only";
import crypto from "node:crypto";

/**
 * AES-256-GCM encryption for the Credentials Vault.
 *
 * The database only ever stores the ciphertext produced by encryptSecret().
 * Decryption happens on-demand, server-side, only when an authorized user
 * clicks "Reveal" -- see src/app/dashboard/vault/actions.ts, which also
 * writes a credential_access_logs row for every reveal.
 *
 * VAULT_ENCRYPTION_KEY must be a 64-character hex string (32 bytes).
 * Generate one with: openssl rand -hex 32
 */
const ALGORITHM = "aes-256-gcm";

function getKey(): Buffer {
  const hex = process.env.VAULT_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error(
      "VAULT_ENCRYPTION_KEY must be set to a 64-character hex string (32 bytes). Generate one with `openssl rand -hex 32`."
    );
  }
  return Buffer.from(hex, "hex");
}

/** Encrypts a plaintext secret. Returns "iv:authTag:ciphertext", all base64. */
export function encryptSecret(plaintext: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(":");
}

/** Decrypts a value produced by encryptSecret(). Throws if tampered with. */
export function decryptSecret(payload: string): string {
  const key = getKey();
  const [ivB64, authTagB64, dataB64] = payload.split(":");
  if (!ivB64 || !authTagB64 || !dataB64) {
    throw new Error("Malformed vault payload.");
  }

  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(authTagB64, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

/** Masks a secret for display in lists, e.g. "sk_live_••••••••3f2a". */
export function maskSecret(plaintext: string): string {
  if (plaintext.length <= 4) return "••••";
  return `••••••••${plaintext.slice(-4)}`;
}
