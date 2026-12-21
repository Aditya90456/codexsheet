create or replace function public.mentor_queue_feedback_broadcast()
returns integer
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_count integer;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only CodexSheet platform mentors send feedback broadcasts'
      using errcode = '42501';
  end if;

  insert into public.email_outbox (
    to_address,
    recipient_name,
    subject,
    body_html,
    body_text,
    kind,
    ref
  )
  with recipients as (
    select
      lower(trim(profile.email)) as address,
      coalesce(nullif(trim(profile.display_name), ''), 'CodexSheet learner') as name,
      row_number() over (
        partition by lower(trim(profile.email))
        order by profile.created_at nulls last, profile.user_id
      ) as recipient_row
    from public.profiles profile
    where profile.email is not null
      and btrim(profile.email) <> ''
  )
  select
    recipients.address,
    recipients.name,
    'How can we improve CodexSheet?',
    format(
      '<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#130c0c;">'
      || '<p>Hi %s,</p>'
      || '<p>We would love to hear what worked for you on CodexSheet, what felt confusing, and what you want us to teach next.</p>'
      || '<p><a href="https://www.codexsheet.in/#feedback" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#e7ff5e;color:#130c0c;text-decoration:none;font-weight:700;">Share your feedback</a></p>'
      || '<p>Thank you for helping us improve.<br/>Aditya Bakshi<br/>CodexSheet</p>'
      || '</div>',
      replace(replace(replace(recipients.name, '&', '&amp;'), '<', '&lt;'), '>', '&gt;')
    ),
    format(
      'Hi %s,' || E'\n\n'
      || 'We would love to hear what worked for you on CodexSheet, what felt confusing, and what you want us to teach next.' || E'\n\n'
      || 'Share your feedback: https://www.codexsheet.in/#feedback' || E'\n\n'
      || 'Thank you for helping us improve.' || E'\n'
      || 'Aditya Bakshi' || E'\nCodexSheet',
      recipients.name
    ),
    'note',
    'feedback-request-' || md5(recipients.address)
  from recipients
  where recipients.recipient_row = 1
    and recipients.address ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'
    and not exists (
      select 1
      from public.email_outbox sent
      where sent.ref = 'feedback-request-' || md5(recipients.address)
    );

  get diagnostics v_count = row_count;
  return v_count;
end;
$fn$;

revoke all on function public.mentor_queue_feedback_broadcast() from public, anon;
grant execute on function public.mentor_queue_feedback_broadcast() to authenticated, service_role;

notify pgrst, 'reload schema';
