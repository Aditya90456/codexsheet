-- Standalone ₹1,000 HLD course in the existing UPI claim ledger.
alter table public.mentorship_orders
  drop constraint if exists mentorship_orders_plan_check,
  drop constraint if exists mentorship_orders_amount_matches_plan;

alter table public.mentorship_orders
  add constraint mentorship_orders_plan_check check (plan = any (array[
    'dsa250', 'interview-research', 'roadmap', 'patterns', 'battle', 'session',
    'codexsheet-pass', 'javascript-course', 'dsa450', 'family', 'one-to-one',
    'ltm-3-months', 'ltm-6-months', 'vibe-coding-session',
    'web-development-roadmap', 'hld-course'
  ])),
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
    or (plan = 'family' and amount between 10 and 800)
    or (plan = 'one-to-one' and amount = 19)
    or (plan = 'ltm-3-months' and amount = 100)
    or (plan = 'ltm-6-months' and amount = 499)
    or (plan = 'vibe-coding-session' and amount = 199)
    or (plan = 'web-development-roadmap' and amount = 10)
    or (plan = 'hld-course' and amount = 1000)
  );

create or replace function public.mentorship_orders_auto_approve()
returns trigger language plpgsql as $function$
begin
  if new.plan in ('codexsheet-pass', 'javascript-course', 'dsa450', 'vibe-coding-session', 'web-development-roadmap', 'hld-course')
     and new.status = 'awaiting' then
    new.status := 'confirmed';
  end if;
  return new;
end;
$function$;

create or replace function public.codexsheet_unlock_status()
returns jsonb language sql stable security definer set search_path to 'public'
as $function$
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
    'web-development-roadmap', public.product_unlocked('web-development-roadmap'),
    'hld-course', public.product_unlocked('hld-course')
  );
$function$;

notify pgrst, 'reload schema';
