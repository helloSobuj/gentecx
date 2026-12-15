-- ============================================================================
-- 0001_extensions_and_types.sql
-- Extensions and shared enum types used across the Gentecx schema.
-- ============================================================================

create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";       -- fast search on names/titles

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type app_role as enum ('client', 'staff', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type content_status as enum ('draft', 'published', 'scheduled', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type generic_status as enum ('active', 'inactive');
exception when duplicate_object then null; end $$;

do $$ begin
  create type client_service_status as enum ('active', 'paused', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type project_status as enum ('planning', 'in_progress', 'review', 'completed', 'on_hold');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invoice_status as enum ('draft', 'sent', 'paid', 'pending', 'overdue', 'cancelled', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('paid', 'pending', 'overdue', 'cancelled', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('bank_transfer', 'card', 'mobile_banking', 'cash', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_category as enum ('suggestion', 'review', 'comment', 'complaint', 'support_request', 'general');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_priority as enum ('low', 'medium', 'high', 'urgent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_status as enum ('open', 'in_progress', 'waiting_for_client', 'resolved', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type employment_type as enum ('full_time', 'part_time', 'internship', 'contract', 'remote', 'hybrid');
exception when duplicate_object then null; end $$;

do $$ begin
  create type job_status as enum ('draft', 'published', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type application_stage as enum ('applied', 'screening', 'shortlisted', 'interview', 'final_review', 'selected', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_status as enum ('new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_source as enum ('contact_form', 'service_inquiry', 'package_inquiry', 'referral', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type credential_action as enum ('view', 'reveal', 'copy', 'edit', 'delete', 'create');
exception when duplicate_object then null; end $$;

do $$ begin
  create type notification_type as enum (
    'new_report', 'payment_due', 'invoice_created', 'payment_received', 'project_update',
    'new_message', 'support_reply', 'package_update', 'announcement'
  );
exception when duplicate_object then null; end $$;
