CREATE OR REPLACE FUNCTION public.dsa_xp_for (
  p_difficulty text
)
  RETURNS integer
  LANGUAGE sql
  IMMUTABLE
  AS $function$
  -- Mirrors sheetXp in src/dsaSheet.ts.
  select case trim(coalesce(p_difficulty, ''))
    when 'Easy' then 10
    when 'Medium' then 20
    when 'Hard' then 35
    else 0
  end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."dsa_xp_for"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."dsa_xp_for"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."dsa_xp_for"(text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."dsa_xp_for"(text) FROM PUBLIC, "anon", "authenticated";
