-- ============================================================================
-- 0005_billing.sql
-- invoices, invoice_items, payments
-- NOTE: no raw card data is ever stored. transaction_reference is a free-text
-- reference to an external processor / bank transfer, never a card number.
-- ============================================================================

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  business_id uuid not null references public.businesses(id) on delete cascade,
  billing_period_start date,
  billing_period_end date,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  due_date date,
  status invoice_status not null default 'draft',
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invoices_business_idx on public.invoices(business_id);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(12,2) not null default 0,
  amount numeric(12,2) not null default 0,
  display_order int not null default 0
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete set null,
  business_id uuid not null references public.businesses(id) on delete cascade,
  amount numeric(12,2) not null,
  method payment_method not null default 'bank_transfer',
  transaction_reference text,
  status payment_status not null default 'pending',
  paid_at timestamptz,
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists payments_business_idx on public.payments(business_id);
create index if not exists payments_invoice_idx on public.payments(invoice_id);
