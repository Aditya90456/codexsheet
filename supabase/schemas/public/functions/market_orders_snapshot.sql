CREATE OR REPLACE FUNCTION public.market_orders_snapshot()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
declare
  v_product public.mentor_products;
  v_mentor public.mentors;
begin
  select * into v_product from public.mentor_products where id = new.product_id;
  if not found then
    raise exception 'That product no longer exists' using errcode = '23503';
  end if;
  select * into v_mentor from public.mentors where user_id = v_product.mentor_user_id;
  new.mentor_user_id := v_product.mentor_user_id;
  new.seller_name := coalesce(v_mentor.display_name, 'CodexSheet mentor');
  new.product_title := v_product.title;
  new.amount := v_product.price;
  new.updated_at := now();
  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."market_orders_snapshot"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."market_orders_snapshot"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."market_orders_snapshot"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."market_orders_snapshot"() TO "postgres";
