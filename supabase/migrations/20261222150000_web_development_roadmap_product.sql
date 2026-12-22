alter table public.mentorship_orders
  drop constraint if exists mentorship_orders_plan_check;

alter table public.mentorship_orders
  add constraint mentorship_orders_plan_check check (
    plan in (
      'dsa250', 'interview-research', 'roadmap', 'patterns', 'battle', 'session',
      'codexsheet-pass', 'javascript-course', 'dsa450', 'family', 'one-to-one',
      'ltm-3-months', 'ltm-6-months', 'vibe-coding-session', 'web-development-roadmap'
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
    or (plan = 'web-development-roadmap' and amount = 10)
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
  elsif new.plan = 'web-development-roadmap' then
    v_price := 10;
    v_name := 'Web Development Roadmap';
    new.unlocks_all := false;
  else
    raise exception 'This CodexSheet product is not currently sold.' using errcode = '22023';
  end if;

  if new.amount is distinct from v_price then
    raise exception 'The CodexSheet % costs exactly ₹% (got ₹%)', v_name, v_price, new.amount
      using errcode = '22023';
  end if;

  if new.plan = 'web-development-roadmap'
     and (coalesce(new.user_id, '') <> '' or coalesce(new.buyer_email, '') <> '') then
    perform 1
    from public.mentorship_orders placed
    where placed.status in ('confirmed', 'delivered')
      and (coalesce(placed.unlocks_all, false) or placed.plan = 'web-development-roadmap')
      and (
        (coalesce(new.user_id, '') <> '' and placed.user_id = new.user_id)
        or (coalesce(new.buyer_email, '') <> '' and lower(placed.buyer_email) = lower(new.buyer_email))
      )
    limit 1;
    if found then
      raise exception 'This account already owns the Web Development Roadmap' using errcode = '23505';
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
  if new.plan in ('codexsheet-pass', 'javascript-course', 'dsa450', 'vibe-coding-session', 'web-development-roadmap')
     and new.status = 'awaiting' then
    new.status := 'confirmed';
  end if;
  return new;
end;
$fn$;

revoke all on function public.mentorship_orders_auto_approve() from public;
grant execute on function public.mentorship_orders_auto_approve() to anon, authenticated;

create or replace function public.web_development_roadmap_purchase_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_name text := replace(replace(replace(coalesce(new.buyer_name, 'there'), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  v_url text := 'https://www.codexsheet.in/web-development-roadmap';
begin
  if new.plan <> 'web-development-roadmap'
     or new.status not in ('confirmed', 'delivered')
     or coalesce(new.buyer_email, '') !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    return new;
  end if;

  insert into public.email_outbox (to_address, recipient_name, subject, body_html, body_text, kind, ref)
  values (
    lower(trim(new.buyer_email)),
    left(coalesce(new.buyer_name, 'there'), 120),
    'Your Web Development Roadmap is ready',
    format(
      '<div style="font-family:Arial,sans-serif;color:#172033;line-height:1.65;max-width:620px;margin:auto"><p>Hi %s,</p><h1 style="font-size:25px">Your roadmap is ready.</h1><p>Your ₹10 Web Development Roadmap purchase has been recorded. The free preview and your complete eight-phase plan are available on your CodexSheet account.</p><p><a href="%s" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#416cf1;color:#fff;text-decoration:none;font-weight:bold">Open my roadmap</a></p><p>Sign in or create your account with this same email address to unlock phases 03–08. Your purchase reference is <strong>%s</strong>.</p><p style="color:#69748a;font-size:12px">If you were not expecting this email, reply to let CodexSheet know.</p></div>',
      v_name, v_url, new.reference
    ),
    format(
      'Hi %s, your Web Development Roadmap is ready. Open %s and sign in or create your account with this same email address to unlock phases 03–08. Purchase reference: %s.',
      coalesce(new.buyer_name, 'there'), v_url, new.reference
    ),
    'note',
    new.reference
  );
  return new;
end;
$fn$;

revoke all on function public.web_development_roadmap_purchase_email() from public;
drop trigger if exists web_development_roadmap_purchase_email on public.mentorship_orders;
create trigger web_development_roadmap_purchase_email
  after insert on public.mentorship_orders
  for each row execute function public.web_development_roadmap_purchase_email();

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
    'dsa450', public.product_unlocked('dsa450'),
    'web-development-roadmap', public.product_unlocked('web-development-roadmap')
  );
$$;

revoke all on function public.codexsheet_unlock_status() from public;
grant execute on function public.codexsheet_unlock_status() to anon, authenticated;
