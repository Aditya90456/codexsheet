CREATE OR REPLACE FUNCTION public.student_create_post (
  p_code           text,
  p_caption        text    DEFAULT ''::text,
  p_language       text    DEFAULT 'python'::text,
  p_problem_number integer DEFAULT NULL::integer
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_code text := btrim(coalesce(p_code, ''));
  v_caption text := btrim(coalesce(p_caption, ''));
  v_language text := lower(btrim(coalesce(p_language, 'python')));
  v_problem integer := p_problem_number;
  v_id bigint;
begin
  if v_self = '' then
    raise exception 'Sign in to share your code' using errcode = '42501';
  end if;

  if v_code = '' then
    raise exception 'The code is the post - paste the solution you want feedback on.'
      using errcode = '22023';
  end if;

  if char_length(v_code) > 20000 then
    raise exception 'Keep a share under 20000 characters - post the function, not the whole file.'
      using errcode = '22023';
  end if;

  if char_length(v_caption) > 600 then
    raise exception 'Keep the line above the code under 600 characters' using errcode = '22023';
  end if;

  if v_language not in ('python', 'javascript', 'java', 'cpp') then
    raise exception 'Python, JavaScript, Java or C++' using errcode = '22023', hint = v_language;
  end if;

  if v_problem is not null and not exists (
    select 1 from public.dsa_sheet_problems sheet where sheet.number = v_problem
  ) then
    raise exception 'There is no problem number that high on the sheet' using errcode = '22023';
  end if;

  if (select count(*) from public.student_posts p
      where p.author_id = v_self and p.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Ten shares an hour is a lot of code - give the batch time to read it.'
      using errcode = '42901';
  end if;

  insert into public.student_posts (author_id, caption, code, language, problem_number)
  values (v_self, v_caption, v_code, v_language, v_problem)
  returning student_posts.id into v_id;

  return public.student_post_row(v_id);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_create_post"(text, text, text, integer) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_create_post"(text, text, text, integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_create_post"(text, text, text, integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_create_post"(text, text, text, integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_create_post"(text, text, text, integer) FROM PUBLIC, "anon";
