-- Keep the historical dsa450 order rows for existing owners, but prevent new
-- payment claims now that the complete 450-question sheet is free.
create or replace function public.block_paid_dsa450_orders()
returns trigger
language plpgsql
set search_path = public
as $function$
begin
  if new.plan = 'dsa450' then
    raise exception 'The complete DSA 450 sheet is free. No payment is required.'
      using errcode = '22023';
  end if;
  return new;
end;
$function$;

revoke all on function public.block_paid_dsa450_orders() from public;
drop trigger if exists a_block_paid_dsa450_orders on public.mentorship_orders;
create trigger a_block_paid_dsa450_orders
  before insert on public.mentorship_orders
  for each row execute function public.block_paid_dsa450_orders();
