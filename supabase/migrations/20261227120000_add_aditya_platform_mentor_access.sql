-- Grant platform mentor permissions to the existing CodexSheet admin account.
-- The app's review RPCs and protected Mentor Studio panels use this allowlist.
insert into public.workspace_mentors (user_id)
select mentor.user_id
from public.mentors mentor
where lower(mentor.email) = lower('adityabakshi1011@gmail.com')
  and coalesce(mentor.user_id, '') <> ''
on conflict (user_id) do nothing;
