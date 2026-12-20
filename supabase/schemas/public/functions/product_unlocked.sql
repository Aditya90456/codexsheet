CREATE OR REPLACE FUNCTION public.product_unlocked (
  p_product text
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select public.is_workspace_mentor()
    or exists (
      select 1
      from public.mentorship_orders placed
      where placed.status in ('confirmed', 'delivered')
        and (
          placed.unlocks_all
          or placed.plan = p_product
          or (placed.plan = 'dsa250' and p_product in ('roadmap', 'patterns'))
        )
        and (
          (coalesce(auth.jwt() ->> 'sub', '') <> '' and placed.user_id = coalesce(auth.jwt() ->> 'sub', ''))
          or (coalesce(auth.jwt() ->> 'email', '') <> ''
              and placed.buyer_email <> ''
              and lower(placed.buyer_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
        )
    )
    or (
      p_product <> 'session'
      and exists (
        select 1
        from public.market_orders bought
        join public.mentor_products item on item.id = bought.product_id
        where bought.status in ('confirmed', 'delivered')
          and item.unlocks_workspace
          and (
            (coalesce(auth.jwt() ->> 'sub', '') <> '' and bought.buyer_user_id = coalesce(auth.jwt() ->> 'sub', ''))
            or (coalesce(auth.jwt() ->> 'email', '') <> ''
                and bought.buyer_email <> ''
                and lower(bought.buyer_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
          )
      )
    );
$function$;

GRANT EXECUTE ON FUNCTION "public"."product_unlocked"(text) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."product_unlocked"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."product_unlocked"(text) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."product_unlocked"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."product_unlocked"(text) TO "postgres";
