CREATE OR REPLACE FUNCTION public.marketplace_catalog()
  RETURNS TABLE (
    id                bigint,
    slug              text,
    kind              text,
    title             text,
    summary           text,
    details           text,
    includes          text[],
    format            text,
    price             numeric,
    file_url          text,
    unlocks_workspace boolean,
    starts_at         timestamp with time zone,
    room_url          text,
    mentor_user_id    text,
    mentor_name       text,
    mentor_headline   text,
    mentor_city       text,
    mentor_bio        text,
    mentor_expertise  text[],
    upi_id            text,
    payee_name        text
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select item.id, item.slug, item.kind, item.title, item.summary, item.details, item.includes,
    item.format, item.price, item.file_url, item.unlocks_workspace, item.starts_at, item.room_url,
    owner.user_id, owner.display_name, owner.headline, owner.city, owner.bio, owner.expertise,
    owner.upi_id, owner.payee_name
  from public.mentor_products item
  join public.mentors owner on owner.user_id = item.mentor_user_id
  where owner.status = 'approved'
    and item.active
    and (item.starts_at is null or item.starts_at > now())
  order by item.starts_at nulls last, item.created_at desc;
$function$;

GRANT EXECUTE ON FUNCTION "public"."marketplace_catalog"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."marketplace_catalog"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."marketplace_catalog"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."marketplace_catalog"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."marketplace_catalog"() TO "postgres";
