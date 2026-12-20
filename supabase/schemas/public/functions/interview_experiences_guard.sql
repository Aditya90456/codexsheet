CREATE OR REPLACE FUNCTION public.interview_experiences_guard()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
declare
  entry jsonb;
  cleaned jsonb := '[]'::jsonb;
begin
  new.company := btrim(new.company);
  new.role := btrim(new.role);
  new.location := btrim(new.location);
  new.handle := btrim(new.handle);
  new.narrative := btrim(new.narrative);

  if jsonb_typeof(new.rounds) <> 'array' then
    raise exception 'the rounds have to be a list';
  end if;

  if new.rounds <> '[]'::jsonb then
    for entry in select * from jsonb_array_elements(new.rounds) limit 12 loop
      if jsonb_typeof(entry) <> 'object'
         or coalesce(jsonb_typeof(entry -> 'name'), '') <> 'string'
         or char_length(btrim(entry ->> 'name')) = 0
         or char_length(btrim(entry ->> 'name')) > 60 then
        raise exception 'a round needs a name of 1 to 60 characters';
      end if;

      cleaned := cleaned || jsonb_build_object(
        'name', btrim(entry ->> 'name'),
        'questions', case jsonb_typeof(entry -> 'questions')
          when 'array' then (
            select coalesce(jsonb_agg(btrim(q)), '[]'::jsonb)
            from jsonb_array_elements_text(entry -> 'questions') as q
            where char_length(btrim(q)) between 4 and 400
            limit 25
          )
          else '[]'::jsonb
        end
      );
    end loop;
    new.rounds := cleaned;
  end if;

  if tg_op = 'UPDATE' and not public.is_workspace_mentor() then
    raise exception 'only a platform mentor reviews an experience';
  end if;

  if tg_op = 'UPDATE' then
    new.company := old.company;
    new.role := old.role;
    new.location := old.location;
    new.interview_year := old.interview_year;
    new.outcome := old.outcome;
    new.rounds := old.rounds;
    new.narrative := old.narrative;
    new.consent := old.consent;
    new.handle := old.handle;
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    new.reviewed_at := now();
  end if;

  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."interview_experiences_guard"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."interview_experiences_guard"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."interview_experiences_guard"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."interview_experiences_guard"() TO "postgres";
