-- Set the new SQL + MySQL course price to ₹150 while preserving historical ₹100 orders.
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
    or (plan = 'javascript-oop' and amount = 199)
    or (plan = 'dbms-course' and amount in (100, 150))
    or (plan = 'dsa450' and amount = 20)
    or (plan = 'family' and amount between 10 and 800)
    or (plan = 'one-to-one' and amount = 19)
    or (plan = 'ltm-3-months' and amount = 100)
    or (plan = 'ltm-6-months' and amount = 499)
    or (plan = 'vibe-coding-session' and amount = 199)
    or (plan = 'web-development-roadmap' and amount = 10)
    or (plan = 'hld-course' and amount = 1000)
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
  elsif new.plan = 'javascript-oop' then
    v_price := 199;
    v_name := 'JavaScript OOP Course';
    new.unlocks_all := false;
  elsif new.plan = 'dbms-course' then
    v_price := 150;
    v_name := 'SQL + MySQL Course and Practice Workbook';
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
    raise exception 'Only the CodexSheet Pass, JavaScript DSA Course, JavaScript OOP Course, DBMS Course, DSA 450 Pattern Sheet, and Vibe Coding Session are currently sold.'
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
        or (new.plan = 'javascript-oop' and placed.plan = 'javascript-oop')
        or (new.plan = 'dbms-course' and placed.plan = 'dbms-course')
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

notify pgrst, 'reload schema';
