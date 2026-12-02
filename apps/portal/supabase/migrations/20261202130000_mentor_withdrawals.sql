-- 2026-12-02: mentors can request a withdrawal of earned commission.
-- A request is a mentor_payouts row with status 'requested'; the admin pays by
-- EFT and marks it 'paid' (or 'cancelled', which frees the amount again).
-- The balance is computed here, never in an app (see CLAUDE.md).

alter table public.affiliate_settings
  add column if not exists withdraw_min numeric not null default 500,
  add column if not exists withdraw_hold_days integer not null default 7;

alter table public.mentor_payouts drop constraint if exists mentor_payouts_status_check;
alter table public.mentor_payouts
  add constraint mentor_payouts_status_check
  check (status in ('requested', 'pending', 'paid', 'cancelled'));

alter table public.mentor_payouts
  add column if not exists requested_at timestamptz;

-- One open request per mentor; also the backstop against a double click.
create unique index if not exists mentor_payouts_one_open_request
  on public.mentor_payouts (mentor_id) where status = 'requested';

create or replace function public.mentor_commission_balance(p_mentor uuid)
returns table (
  earned numeric,
  on_hold numeric,
  in_progress numeric,
  paid numeric,
  available numeric,
  withdraw_min numeric,
  hold_days integer,
  approved boolean
)
language sql
stable
security definer
set search_path = public
as $$
  with s as (select * from affiliate_settings where id = 1),
  a as (
    select
      m.commission_option as opt,
      coalesce(m.commission_rate,
        case when m.commission_option = 'A' then s.option_a_rate else s.option_b_rate end) as rate,
      coalesce(m.qualifying_target,
        case when m.commission_option = 'A' then s.option_a_target else s.option_b_target end) as target
    from mentor_agreements m cross join s
    where m.mentor_id = p_mentor and m.status = 'approved'
  ),
  sales as (
    select v.qualified_at, v.gross,
           v.qualified_at < now() - make_interval(days => s.withdraw_hold_days) as ripe
    from affiliate_license_sales v cross join s
    where v.mentor_id = p_mentor and v.qualified and v.qualified_at is not null
  ),
  -- Option B: a month earns only once its own count meets the target.
  months as (
    select date_trunc('month', qualified_at) as m,
           count(*) as n,
           sum(gross) as total,
           coalesce(sum(gross) filter (where ripe), 0) as ripe_total
    from sales group by 1
  ),
  e as (
    select
      case when a.opt = 'A' then
        case when (select count(*) from sales) >= a.target
             then (select coalesce(sum(gross), 0) from sales) else 0 end
      else (select coalesce(sum(total), 0) from months where n >= a.target)
      end * a.rate as earned,
      case when a.opt = 'A' then
        case when (select count(*) from sales) >= a.target
             then (select coalesce(sum(gross) filter (where ripe), 0) from sales) else 0 end
      else (select coalesce(sum(ripe_total), 0) from months where n >= a.target)
      end * a.rate as ripe_earned
    from a
  ),
  p as (
    select
      coalesce(sum(amount) filter (where status in ('requested', 'pending')), 0) as in_progress,
      coalesce(sum(amount) filter (where status = 'paid'), 0) as paid
    from mentor_payouts where mentor_id = p_mentor
  )
  select
    round(coalesce(e.earned, 0), 2),
    round(coalesce(e.earned - e.ripe_earned, 0), 2),
    p.in_progress,
    p.paid,
    greatest(0, round(coalesce(e.ripe_earned, 0) - p.in_progress - p.paid, 2)),
    s.withdraw_min,
    s.withdraw_hold_days,
    e.earned is not null
  from s cross join p left join e on true;
$$;

create or replace function public.mentor_request_withdrawal(p_mentor uuid)
returns public.mentor_payouts
language plpgsql
security definer
set search_path = public
as $$
declare
  b record;
  r public.mentor_payouts;
  rate numeric;
begin
  -- Serialise per mentor so two requests cannot both pass the balance check.
  perform pg_advisory_xact_lock(hashtext('withdraw:' || p_mentor::text));

  select * into b from mentor_commission_balance(p_mentor);
  if not b.approved then
    raise exception 'NO_AGREEMENT' using errcode = 'P0001';
  end if;
  if exists (select 1 from mentor_payouts where mentor_id = p_mentor and status = 'requested') then
    raise exception 'ALREADY_OPEN' using errcode = 'P0001';
  end if;
  if b.available < b.withdraw_min then
    raise exception 'BELOW_MIN' using errcode = 'P0001';
  end if;

  select commission_rate into rate from mentor_agreements where mentor_id = p_mentor;

  insert into mentor_payouts (mentor_id, period_start, period_end, commission_rate, amount,
                              status, requested_at, created_by, note)
  values (p_mentor, current_date, current_date, coalesce(rate, 0), b.available,
          'requested', now(), p_mentor, 'Withdrawal requested by mentor')
  returning * into r;
  return r;
end;
$$;

-- Service role only: both are called from edge functions that have already
-- established who the mentor is.
revoke all on function public.mentor_commission_balance(uuid) from public, anon, authenticated;
revoke all on function public.mentor_request_withdrawal(uuid) from public, anon, authenticated;
