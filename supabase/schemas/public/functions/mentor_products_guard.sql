CREATE OR REPLACE FUNCTION public.mentor_products_guard()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
declare
  v_mentor public.mentors;
begin
  select * into v_mentor from public.mentors where user_id = new.mentor_user_id;
  if not found then
    raise exception 'Apply for a mentor account before publishing a product' using errcode = '42501';
  end if;
  if array_length(new.includes, 1) > 12 then
    raise exception 'Keep a product to 12 bullet points' using errcode = '22023';
  end if;
  if new.kind = 'webinar' and new.starts_at is null then
    raise exception 'A webinar needs a start time' using errcode = '22023';
  end if;
  if new.kind <> 'webinar' then
    new.starts_at := null;
    new.room_url := '';
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_products_guard"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_products_guard"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_products_guard"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_products_guard"() TO "postgres";
