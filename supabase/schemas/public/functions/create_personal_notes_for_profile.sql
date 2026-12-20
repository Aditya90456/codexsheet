CREATE OR REPLACE FUNCTION public.create_personal_notes_for_profile()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
begin
  insert into public.personal_notes (user_id)
  select new.user_id
  where not exists (
    select 1 from public.personal_notes where user_id = new.user_id
  );
  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."create_personal_notes_for_profile"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."create_personal_notes_for_profile"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."create_personal_notes_for_profile"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."create_personal_notes_for_profile"() TO "postgres";
