CREATE OR REPLACE FUNCTION public.marketplace_sellers()
  RETURNS TABLE (
    mentor_user_id   text,
    mentor_name      text,
    mentor_headline  text,
    mentor_city      text,
    mentor_bio       text,
    mentor_expertise text[],
    listings         bigint,
    from_price       numeric
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select owner.user_id, owner.display_name, owner.headline, owner.city, owner.bio, owner.expertise,
    count(item.id) filter (where item.active)::bigint,
    min(item.price) filter (where item.active)
  from public.mentors owner
  left join public.mentor_products item on item.mentor_user_id = owner.user_id
  where owner.status = 'approved'
  group by owner.user_id, owner.display_name, owner.headline, owner.city, owner.bio, owner.expertise
  order by count(item.id) filter (where item.active) desc, owner.display_name;
$function$;

GRANT EXECUTE ON FUNCTION "public"."marketplace_sellers"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."marketplace_sellers"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."marketplace_sellers"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."marketplace_sellers"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."marketplace_sellers"() TO "postgres";
