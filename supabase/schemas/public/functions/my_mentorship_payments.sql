CREATE OR REPLACE FUNCTION public.my_mentorship_payments()
  RETURNS TABLE (
    reference       text,
    plan            text,
    amount          numeric,
    status          text,
    filed_at        timestamp with time zone,
    paytm_reference text,
    due             boolean,
    paid            boolean
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select placed.reference,
         placed.plan,
         placed.amount,
         placed.status,
         placed.created_at,
         placed.paytm_reference,
         -- due: Aditya has not matched the money against his statement yet.
         placed.status = 'awaiting',
         placed.status in ('confirmed', 'delivered')
  from public.mentorship_orders placed
  where (
    (coalesce(auth.jwt() ->> 'sub', '') <> '' and placed.user_id = coalesce(auth.jwt() ->> 'sub', ''))
    or (coalesce(auth.jwt() ->> 'email', '') <> ''
        and placed.buyer_email <> ''
        and lower(placed.buyer_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  )
  order by placed.created_at desc
  limit 50;
$function$;

GRANT EXECUTE ON FUNCTION "public"."my_mentorship_payments"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."my_mentorship_payments"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."my_mentorship_payments"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."my_mentorship_payments"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."my_mentorship_payments"() FROM PUBLIC, "anon";
