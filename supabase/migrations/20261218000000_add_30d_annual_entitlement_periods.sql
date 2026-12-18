alter table public.entitlements
  add column if not exists period_started_at timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists retention_until timestamptz,
  add column if not exists duration_days integer,
  add column if not exists stripe_payment_intent_id text,
  add column if not exists reminder_50_sent_at timestamptz,
  add column if not exists reminder_58_sent_at timestamptz,
  add column if not exists last_paid_at timestamptz;

alter table public.entitlements
  drop constraint if exists entitlements_duration_days_check;
alter table public.entitlements
  add constraint entitlements_duration_days_check
  check (duration_days is null or duration_days in (30, 365));

create index if not exists entitlements_retention_until_idx
  on public.entitlements (retention_until)
  where retention_until is not null;

create table if not exists public.entitlement_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  product_key text not null check (product_key in ('on_se_lance', 'premium_full')),
  duration_days integer not null check (duration_days in (30, 365)),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'eur' check (currency = lower(currency)),
  stripe_checkout_session_id text not null unique,
  stripe_payment_intent_id text,
  paid_at timestamptz not null,
  period_started_at timestamptz not null,
  expires_at timestamptz not null,
  retention_until timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.entitlement_orders enable row level security;

create index if not exists entitlement_orders_user_paid_idx
  on public.entitlement_orders (user_id, paid_at desc);

create or replace function public.activate_entitlement_purchase(
  p_user_id uuid,
  p_product_key text,
  p_duration_days integer,
  p_amount_cents integer,
  p_currency text,
  p_checkout_session_id text,
  p_payment_intent_id text,
  p_paid_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ent public.entitlements%rowtype;
  v_start timestamptz;
  v_expires timestamptz;
  v_retention timestamptz;
  v_inserted integer;
begin
  if p_user_id is null
     or p_product_key not in ('on_se_lance', 'premium_full')
     or p_duration_days not in (30, 365)
     or p_amount_cents not in (
       case when p_product_key = 'on_se_lance' and p_duration_days = 30 then 399
            when p_product_key = 'on_se_lance' and p_duration_days = 365 then 3990
            when p_product_key = 'premium_full' and p_duration_days = 30 then 699
            when p_product_key = 'premium_full' and p_duration_days = 365 then 6990 end
     )
     or lower(coalesce(p_currency, '')) <> 'eur'
     or nullif(p_checkout_session_id, '') is null
     or p_paid_at is null then
    raise exception 'invalid_entitlement_purchase';
  end if;

  insert into public.entitlements (user_id, product_key, active)
  values (p_user_id, p_product_key, false)
  on conflict (user_id, product_key) do nothing;

  select * into v_ent
  from public.entitlements
  where user_id = p_user_id and product_key = p_product_key
  for update;

  if exists (
    select 1 from public.entitlement_orders
    where stripe_checkout_session_id = p_checkout_session_id
  ) then
    return jsonb_build_object('activated', false, 'duplicate', true);
  end if;

  v_start := case
    when v_ent.expires_at is not null and v_ent.expires_at > p_paid_at
      then v_ent.expires_at
    else p_paid_at
  end;
  v_expires := v_start + make_interval(days => p_duration_days);
  v_retention := v_expires + interval '60 days';

  insert into public.entitlement_orders (
    user_id, product_key, duration_days, amount_cents, currency,
    stripe_checkout_session_id, stripe_payment_intent_id, paid_at,
    period_started_at, expires_at, retention_until
  ) values (
    p_user_id, p_product_key, p_duration_days, p_amount_cents, 'eur',
    p_checkout_session_id, p_payment_intent_id, p_paid_at,
    v_start, v_expires, v_retention
  ) on conflict (stripe_checkout_session_id) do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return jsonb_build_object('activated', false, 'duplicate', true);
  end if;

  update public.entitlements
  set active = true,
      period_started_at = v_start,
      expires_at = v_expires,
      retention_until = v_retention,
      duration_days = p_duration_days,
      stripe_payment_intent_id = p_payment_intent_id,
      stripe_checkout_session_id = p_checkout_session_id,
      last_paid_at = p_paid_at,
      reminder_50_sent_at = null,
      reminder_58_sent_at = null,
      updated_at = now()
  where id = v_ent.id;

  return jsonb_build_object(
    'activated', true,
    'period_started_at', v_start,
    'expires_at', v_expires,
    'retention_until', v_retention
  );
end;
$$;

revoke all on function public.activate_entitlement_purchase(uuid,text,integer,integer,text,text,text,timestamptz) from public, anon, authenticated;
grant execute on function public.activate_entitlement_purchase(uuid,text,integer,integer,text,text,text,timestamptz) to service_role;
