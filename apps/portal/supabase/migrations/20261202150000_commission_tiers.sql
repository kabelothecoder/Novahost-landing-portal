-- 2026-12-02: tiered commission. A mentor's rate is set by how many paid keys
-- they bring in THIS calendar month, and that rate applies to every sale in the
-- month (retroactive bump). Tiers are data so the owner can tune them.
-- Replaces the A/B option + target model; every approved mentor moves to tiers.

alter table public.affiliate_settings
  add column if not exists commission_tiers jsonb not null default
  '[{"name":"Bronze","min":0,"rate":0.15},
    {"name":"Silver","min":10,"rate":0.20},
    {"name":"Gold","min":25,"rate":0.25},
    {"name":"Diamond","min":50,"rate":0.30}]'::jsonb;

update public.mentor_agreements set commission_option = 'B' where status = 'approved';

-- The tier for n paid keys in a month, plus the next one up (null at the top).
create or replace function public.commission_tier(p_keys bigint)
returns table (name text, rate numeric, next_name text, next_min integer, next_rate numeric)
language sql
stable
set search_path = public
as $$
  with t as (
    select x.name, x.min, x.rate
    from affiliate_settings s,
         jsonb_to_recordset(s.commission_tiers) as x(name text, min integer, rate numeric)
    where s.id = 1
  ),
  cur as (select * from t where t.min <= p_keys order by t.min desc limit 1),
  nxt as (select * from t where t.min > p_keys order by t.min asc limit 1)
  select cur.name, cur.rate, nxt.name, nxt.min, nxt.rate
  from cur left join nxt on true;
$$;

drop function if exists public.mentor_commission_balance(uuid);

create function public.mentor_commission_balance(p_mentor uuid)
returns table (
  earned numeric,
  on_hold numeric,
  in_progress numeric,
  paid numeric,
  available numeric,
  withdraw_min numeric,
  hold_days integer,
  approved boolean,
  month_keys bigint,
  month_revenue numeric,
  month_earned numeric,
  tier_name text,
  tier_rate numeric,
  next_tier_name text,
  next_tier_min integer,
  next_tier_rate numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with s as (select * from affiliate_settings where id = 1),
  ok as (
    select true as approved from mentor_agreements
    where mentor_id = p_mentor and status = 'approved'
  ),
  sales as (
    select v.qualified_at, v.gross,
           v.qualified_at < now() - make_interval(days => s.withdraw_hold_days) as ripe
    from affiliate_license_sales v cross join s
    where v.mentor_id = p_mentor and v.qualified and v.qualified_at is not null
  ),
  months as (
    select date_trunc('month', qualified_at) as m,
           count(*) as n,
           sum(gross) as total,
           coalesce(sum(gross) filter (where ripe), 0) as ripe_total
    from sales group by 1
  ),
  rated as (
    select mo.*, t.rate from months mo cross join lateral commission_tier(mo.n) t
  ),
  e as (
    select coalesce(sum(total * rate), 0) as earned,
           coalesce(sum(ripe_total * rate), 0) as ripe_earned
    from rated
  ),
  cm as (
    select coalesce(n, 0) as n, coalesce(total, 0) as total
    from (select 1) one
    left join months on months.m = date_trunc('month', now())
  ),
  p as (
    select
      coalesce(sum(amount) filter (where status in ('requested', 'pending')), 0) as in_progress,
      coalesce(sum(amount) filter (where status = 'paid'), 0) as paid
    from mentor_payouts where mentor_id = p_mentor
  )
  select
    case when ok.approved then round(e.earned, 2) else 0 end,
    case when ok.approved then round(e.earned - e.ripe_earned, 2) else 0 end,
    p.in_progress,
    p.paid,
    case when ok.approved
         then greatest(0, round(e.ripe_earned - p.in_progress - p.paid, 2)) else 0 end,
    s.withdraw_min,
    s.withdraw_hold_days,
    coalesce(ok.approved, false),
    cm.n,
    cm.total,
    round(cm.total * t.rate, 2),
    t.name, t.rate, t.next_name, t.next_min, t.next_rate
  from s cross join p cross join e cross join cm
  cross join lateral commission_tier(cm.n) t
  left join ok on true;
$$;

revoke all on function public.mentor_commission_balance(uuid) from public, anon, authenticated;
