-- ============================================================================
-- 0006_vault.sql
-- Credentials Vault: business-owned access info (hosting, ad account IDs,
-- analytics IDs, etc). Secrets are ALWAYS encrypted before they reach this
-- table -- encryption/decryption happens server-side only, in
-- src/lib/security/vault.ts, using AES-256-GCM with VAULT_ENCRYPTION_KEY.
-- The database never sees or stores a plaintext secret.
-- ============================================================================

create table if not exists public.credentials (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,             -- e.g. "Hostinger cPanel", "Meta Business Manager"
  platform text,                  -- e.g. "hosting", "google_ads", "facebook", "domain"
  username text,                  -- non-secret identifier, safe to display
  encrypted_secret text not null, -- ciphertext: iv:authTag:ciphertext (base64)
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists credentials_business_idx on public.credentials(business_id);

-- Every view/reveal/copy/edit/delete of a credential is logged for audit.
create table if not exists public.credential_access_logs (
  id uuid primary key default gen_random_uuid(),
  credential_id uuid not null references public.credentials(id) on delete cascade,
  accessed_by uuid references auth.users(id) on delete set null,
  action credential_action not null,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists credential_logs_credential_idx on public.credential_access_logs(credential_id);
