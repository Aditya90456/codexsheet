CREATE OR REPLACE FUNCTION public.dsa_rank_title (
  p_xp integer
)
  RETURNS text
  LANGUAGE sql
  IMMUTABLE
  AS $function$
  -- Mirrors sheetRanks in src/dsaSheet.ts.
  select title
  from (values
    (0, 'Warming up'),
    (100, 'Pattern spotter'),
    (300, 'Recursion runner'),
    (600, 'Dynamic programmer'),
    (1000, 'Complexity slayer'),
    (1600, 'Interview ready'),
    (2400, 'Sheet legend')
  ) tiers(at_xp, title)
  where coalesce(p_xp, 0) >= tiers.at_xp
  order by tiers.at_xp desc
  limit 1;
$function$;

GRANT EXECUTE ON FUNCTION "public"."dsa_rank_title"(integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."dsa_rank_title"(integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."dsa_rank_title"(integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."dsa_rank_title"(integer) FROM PUBLIC, "anon", "authenticated";
