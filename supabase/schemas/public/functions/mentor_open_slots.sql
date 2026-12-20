CREATE OR REPLACE FUNCTION public.mentor_open_slots (
  p_mentee_id bigint
)
  RETURNS TABLE (
    starts_at timestamp with time zone,
    ends_at   timestamp with time zone
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  with own_lane as (
    select lane.mentor_user_id
    from public.mentees lane
    where lane.id = p_mentee_id
      and public.can_access_mentee_lane(lane.id)
  ),
  daylist as (
    select generate_series(
      (now() at time zone 'Asia/Kolkata')::date,
      (now() at time zone 'Asia/Kolkata')::date + 6,
      interval '1 day'
    )::date as day
  ),
  windows as (
    select daylist.day, hours.start_time, hours.end_time
    from daylist
    join public.mentor_availability hours
      on hours.mentor_user_id = (select own_lane.mentor_user_id from own_lane)
     and hours.weekday = extract(isodow from daylist.day)::smallint
  ),
  grid as (
    select
      ((w.day + w.start_time + make_interval(hours => step.n)) at time zone 'Asia/Kolkata') as starts_at,
      ((w.day + w.start_time + make_interval(hours => step.n + 1)) at time zone 'Asia/Kolkata') as ends_at
    from windows w
    cross join generate_series(0, floor(extract(epoch from (w.end_time - w.start_time)) / 3600)::int - 1) as step(n)
  )
  select grid.starts_at, grid.ends_at
  from grid
  where grid.starts_at > now() + interval '30 minutes'
    and not exists (
      select 1
      from public.mentees busy
      where busy.mentor_user_id = (select own_lane.mentor_user_id from own_lane)
        and busy.id <> p_mentee_id
        and busy.scheduled_at is not null
        and busy.scheduled_at < grid.ends_at
        and busy.scheduled_at + interval '60 minutes' > grid.starts_at
    )
  order by grid.starts_at
  limit 60;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_open_slots"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_open_slots"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_open_slots"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_open_slots"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_open_slots"(bigint) FROM PUBLIC, "anon";
