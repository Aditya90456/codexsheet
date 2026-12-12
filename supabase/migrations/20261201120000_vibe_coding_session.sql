-- A dedicated ₹199 Vibe Coding session keeps the existing ₹100 mentor-session
-- product and historical payment claims unchanged.

alter table public.mentorship_orders
  drop constraint if exists mentorship_orders_plan_check;

alter table public.mentorship_orders
  add constraint mentorship_orders_plan_check check (
    plan in (
      'dsa250', 'interview-research', 'roadmap', 'patterns', 'battle', 'session',
      'codexsheet-pass', 'javascript-course', 'dsa450', 'family', 'one-to-one',
      'ltm-3-months', 'ltm-6-months', 'vibe-coding-session'
    )
  );

alter table public.mentorship_orders
  drop constraint if exists mentorship_orders_amount_matches_plan;

alter table public.mentorship_orders
  add constraint mentorship_orders_amount_matches_plan check (
    (plan = 'dsa250' and amount in (10, 100))
    or (plan = 'interview-research' and amount = 100)
    or (plan = 'roadmap' and amount in (19, 159))
    or (plan = 'patterns' and amount = 200)
    or (plan = 'battle' and amount = 200)
    or (plan = 'session' and amount = 100)
    or (plan = 'codexsheet-pass' and amount = 101)
    or (plan = 'javascript-course' and amount = 100)
    or (plan = 'dsa450' and amount = 20)
    or (plan = 'family' and amount >= 10 and amount <= 800)
    or (plan = 'one-to-one' and amount = 19)
    or (plan = 'ltm-3-months' and amount = 100)
    or (plan = 'ltm-6-months' and amount = 499)
    or (plan = 'vibe-coding-session' and amount = 199)
  );

create or replace function public.mentorship_orders_validate()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_price numeric;
  v_name text;
begin
  if new.plan = 'codexsheet-pass' then
    v_price := 101;
    v_name := 'CodexSheet Pass';
    new.unlocks_all := true;
  elsif new.plan = 'javascript-course' then
    v_price := 100;
    v_name := 'JavaScript DSA Course';
    new.unlocks_all := false;
  elsif new.plan = 'dsa450' then
    v_price := 20;
    v_name := 'DSA 450 Pattern Sheet';
    new.unlocks_all := false;
  elsif new.plan = 'vibe-coding-session' then
    v_price := 199;
    v_name := 'Vibe Coding Session';
    new.unlocks_all := false;
  else
    raise exception 'Only the CodexSheet Pass, JavaScript DSA Course, DSA 450 Pattern Sheet, and Vibe Coding Session are currently sold.'
      using errcode = '22023';
  end if;

  if new.amount is distinct from v_price then
    raise exception 'The CodexSheet % costs exactly ₹% (got ₹%)', v_name, v_price, new.amount
      using errcode = '22023';
  end if;

  if coalesce(new.user_id, '') <> '' or coalesce(new.buyer_email, '') <> '' then
    perform 1
    from public.mentorship_orders placed
    where placed.status in ('confirmed', 'delivered')
      and (
        coalesce(placed.unlocks_all, false)
        or (new.plan = 'codexsheet-pass' and placed.plan = 'codexsheet-pass')
        or (new.plan = 'javascript-course' and placed.plan = 'javascript-course')
        or (new.plan = 'dsa450' and placed.plan = 'dsa450')
      )
      and (
        (coalesce(new.user_id, '') <> '' and placed.user_id = new.user_id)
        or (coalesce(new.buyer_email, '') <> '' and lower(placed.buyer_email) = lower(new.buyer_email))
      )
    limit 1;
    if found then
      raise exception 'This account already owns the %', v_name
        using errcode = '23505';
    end if;
  end if;

  return new;
end;
$fn$;

revoke all on function public.mentorship_orders_validate() from public;
grant execute on function public.mentorship_orders_validate() to anon, authenticated;

create or replace function public.mentorship_orders_auto_approve()
returns trigger
language plpgsql
as $fn$
begin
  if new.plan in ('codexsheet-pass', 'javascript-course', 'dsa450', 'vibe-coding-session') and new.status = 'awaiting' then
    new.status := 'confirmed';
  end if;
  return new;
end;
$fn$;

revoke all on function public.mentorship_orders_auto_approve() from public;
grant execute on function public.mentorship_orders_auto_approve() to anon, authenticated;

alter table public.mentees
  drop constraint if exists mentees_plan_check;

alter table public.mentees
  add constraint mentees_plan_check check (
    plan = any (array['family', 'one-to-one', 'ltm-3-months', 'ltm-6-months', 'session', 'vibe-coding-session'])
  );

create or replace function public.mentorship_orders_open_lane()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_mentor text;
begin
  if new.plan not in ('session', 'vibe-coding-session', 'family', 'one-to-one', 'ltm-3-months', 'ltm-6-months')
     or new.status <> 'confirmed' then
    return null;
  end if;

  select coalesce(
    (select mentor.user_id from public.workspace_mentors mentor
      where mentor.user_id = coalesce(auth.jwt() ->> 'sub', '')),
    (select mentor.user_id from public.workspace_mentors mentor order by mentor.added_at limit 1)
  ) into v_mentor;

  if v_mentor is null then
    return null;
  end if;

  insert into public.mentees (
    reference, user_id, email, mentor_user_id, plan, status, student_name, contact,
    weekly_slot, notes, started_at, ends_at
  )
  values (
    new.reference, coalesce(new.user_id, ''), coalesce(new.buyer_email, ''), v_mentor, new.plan, 'active',
    left(new.buyer_name, 120), coalesce(new.buyer_contact, ''), '', coalesce(new.note, ''), now(),
    case new.plan
      when 'ltm-3-months' then now() + interval '3 months'
      when 'ltm-6-months' then now() + interval '6 months'
    end
  )
  on conflict (reference) do update
    set user_id = coalesce(nullif(excluded.user_id, ''), public.mentees.user_id),
        email = coalesce(nullif(excluded.email, ''), public.mentees.email),
        student_name = excluded.student_name,
        contact = coalesce(nullif(excluded.contact, ''), public.mentees.contact),
        updated_at = now();

  return null;
end;
$fn$;

revoke all on function public.mentorship_orders_open_lane() from public;
grant execute on function public.mentorship_orders_open_lane() to anon, authenticated;

create or replace function public.codexsheet_unlock_status()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'dsa250', public.product_unlocked('dsa250'),
    'interview-research', public.product_unlocked('interview-research'),
    'roadmap', public.product_unlocked('roadmap'),
    'patterns', public.product_unlocked('patterns'),
    'battle', public.product_unlocked('battle'),
    'session', public.product_unlocked('session'),
    'vibe-coding-session', public.product_unlocked('vibe-coding-session'),
    'codexsheet-pass', public.product_unlocked('codexsheet-pass'),
    'javascript-course', public.product_unlocked('javascript-course'),
    'dsa450', public.product_unlocked('dsa450')
  );
$$;

revoke all on function public.codexsheet_unlock_status() from public;
grant execute on function public.codexsheet_unlock_status() to anon, authenticated;

do $migration$
declare
  v_definition text;
  v_old text := 'when ''javascript-course'' then ''JavaScript DSA Course'' when ''dsa450'' then ''DSA 450 Pattern Sheet'' else ''250-pattern DSA roadmap (full access unlock)'' end';
  v_new text := 'when ''javascript-course'' then ''JavaScript DSA Course'' when ''dsa450'' then ''DSA 450 Pattern Sheet'' when ''vibe-coding-session'' then ''Vibe Coding Session'' else ''250-pattern DSA roadmap (full access unlock)'' end';
begin
  select pg_get_functiondef('public.mentorship_pending_notifications(integer)'::regprocedure)
    into v_definition;
  if position(v_old in v_definition) = 0 then
    raise exception 'Could not find the expected payment notification label to update';
  end if;
  execute replace(v_definition, v_old, v_new);
end;
$migration$;

notify pgrst, 'reload schema';
