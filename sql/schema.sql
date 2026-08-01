-- ============================================================
-- ReputeAI Database Schema (Supabase / PostgreSQL)
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- Table: businesses
-- ============================================================
create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_businesses_email on businesses (email);

-- ============================================================
-- Table: customers
-- ============================================================
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  customer_name text,
  whatsapp_number varchar(10) not null,
  sale_amount numeric(12, 2) not null,
  status text not null default 'pending',
  scheduled_time timestamptz not null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_whatsapp_number_format check (whatsapp_number ~ '^\d{10}$'),
  constraint chk_sale_amount_positive check (sale_amount > 0),
  constraint chk_status_valid check (status in ('pending', 'sent', 'cancelled'))
);

create index if not exists idx_customers_business_id on customers (business_id);
create index if not exists idx_customers_status on customers (status);
create index if not exists idx_customers_scheduled_time on customers (scheduled_time);
create index if not exists idx_customers_business_status on customers (business_id, status);
create index if not exists idx_customers_created_at on customers (created_at desc);

-- ============================================================
-- Trigger: keep updated_at fresh
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_businesses_updated_at on businesses;
create trigger trg_businesses_updated_at
  before update on businesses
  for each row execute function set_updated_at();

drop trigger if exists trg_customers_updated_at on customers;
create trigger trg_customers_updated_at
  before update on customers
  for each row execute function set_updated_at();

-- ============================================================
-- RPC: get_business_stats
-- Performs all aggregation (COUNT, SUM, AVG) in SQL, not JS.
-- ============================================================
create or replace function get_business_stats(p_business_id uuid)
returns table (
  total_customers bigint,
  pending_count bigint,
  sent_count bigint,
  cancelled_count bigint,
  total_sales numeric,
  average_sale numeric
) as $$
begin
  return query
  select
    count(*) as total_customers,
    count(*) filter (where status = 'pending') as pending_count,
    count(*) filter (where status = 'sent') as sent_count,
    count(*) filter (where status = 'cancelled') as cancelled_count,
    coalesce(sum(sale_amount), 0) as total_sales,
    coalesce(avg(sale_amount), 0) as average_sale
  from customers
  where business_id = p_business_id;
end;
$$ language plpgsql stable;
