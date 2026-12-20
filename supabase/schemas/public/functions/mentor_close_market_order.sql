CREATE OR REPLACE FUNCTION public.mentor_close_market_order (
  p_reference text,
  p_status    text,
  p_note      text DEFAULT ''::text
)
  RETURNS boolean
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
begin
  if p_status not in ('confirmed', 'delivered', 'cancelled', 'refunded') then
    raise exception 'A sale moves to confirmed, delivered, cancelled or refunded' using errcode = '22023';
  end if;
  update public.market_orders placed
    set status = p_status,
        delivery_note = coalesce(nullif(trim(p_note), ''), placed.delivery_note),
        updated_at = now()
  where trim(lower(placed.reference)) = trim(lower(coalesce(p_reference, '')))
    and placed.mentor_user_id = coalesce(auth.jwt() ->> 'sub', '');
  if not found then
    raise exception 'That reference is not in your sales queue' using errcode = 'P0002';
  end if;
  return true;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_close_market_order"(text, text, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_close_market_order"(text, text, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_close_market_order"(text, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_close_market_order"(text, text, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_close_market_order"(text, text, text) FROM PUBLIC, "anon";
