CREATE OR REPLACE FUNCTION public.student_update_profile (
  p_display_name text DEFAULT NULL::text,
  p_username     text DEFAULT NULL::text,
  p_bio          text DEFAULT NULL::text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_name text := btrim(coalesce(p_display_name, ''));
  v_handle text := lower(btrim(coalesce(p_username, '')));
  v_bio text := btrim(coalesce(p_bio, ''));
begin
  if v_self = '' then
    raise exception 'Sign in to edit your profile' using errcode = '42501';
  end if;

  if p_display_name is not null then
    if v_name = '' or char_length(v_name) > 40 then
      raise exception 'A name between 1 and 40 characters' using errcode = '22023';
    end if;
  end if;

  if p_username is not null and v_handle <> '' and v_handle !~* '^[a-z0-9_]{3,20}$' then
    raise exception 'A handle is 3-20 characters: a-z, 0-9 and underscore' using errcode = '22023', hint = v_handle;
  end if;

  if p_username is not null and v_handle <> '' and exists (
    select 1 from public.profiles pr
    where lower(pr.username) = v_handle and pr.user_id <> v_self and coalesce(btrim(pr.username), '') <> ''
  ) then
    raise exception 'That handle already belongs to another student' using errcode = '23505', hint = v_handle;
  end if;

  if char_length(v_bio) > 200 then
    raise exception 'Keep the line about you under 200 characters' using errcode = '22023';
  end if;

  update public.profiles pr
    set display_name = case when p_display_name is not null then v_name else pr.display_name end,
        username = case when p_username is not null then nullif(v_handle, '') else pr.username end,
        bio = case when p_bio is not null then v_bio else coalesce(pr.bio, '') end,
        updated_at = now()
    where pr.user_id = v_self;

  if not found then
    insert into public.profiles (user_id, display_name, username, bio)
    values (v_self, coalesce(nullif(v_name, ''), 'CodexSheet student'), nullif(v_handle, ''), v_bio)
    on conflict (user_id) do nothing;
  end if;

  return public.student_profile(v_self);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_update_profile"(text, text, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_update_profile"(text, text, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_update_profile"(text, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_update_profile"(text, text, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_update_profile"(text, text, text) FROM PUBLIC, "anon";
