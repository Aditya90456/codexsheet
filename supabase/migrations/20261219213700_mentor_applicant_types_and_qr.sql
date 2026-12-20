alter table public.mentors
  add column if not exists applicant_type text not null default 'professional'
    check (applicant_type in ('professional', 'fresher')),
  add column if not exists qr_image_url text not null default ''
    check (char_length(qr_image_url) <= 500);

alter table public.email_outbox
  add column if not exists claimed_at timestamptz;

alter table public.email_outbox
  drop constraint if exists email_outbox_status_check,
  add constraint email_outbox_status_check
    check (status in ('queued', 'sending', 'sent', 'failed'));

create or replace function public.email_outbox_claim(p_limit integer default 6)
returns table (
  id bigint,
  to_address text,
  recipient_name text,
  subject text,
  body_html text,
  body_text text,
  kind text,
  ref text
)
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 6), 1), 20);
begin
  perform pg_advisory_xact_lock(hashtext('codexsheet-email-outbox'));

  return query
  with picked as (
    select pending.id
    from public.email_outbox pending
    where pending.status = 'queued'
      or (
        pending.status = 'sending'
        and (pending.claimed_at is null or pending.claimed_at < now() - interval '10 minutes')
      )
    order by pending.queued_at
    limit v_limit
    for update of pending skip locked
  ),
  stamped as (
    update public.email_outbox
      set status = 'sending',
          attempts = attempts + 1,
          claimed_at = now()
    from picked
    where email_outbox.id = picked.id
    returning email_outbox.id, email_outbox.to_address, email_outbox.recipient_name,
      email_outbox.subject, email_outbox.body_html, email_outbox.body_text,
      email_outbox.kind, email_outbox.ref
  )
  select stamped.id, stamped.to_address, stamped.recipient_name, stamped.subject,
    stamped.body_html, stamped.body_text, stamped.kind, stamped.ref
  from stamped;
end;
$fn$;

revoke all on function public.email_outbox_claim(integer) from public, anon, authenticated;
grant execute on function public.email_outbox_claim(integer) to service_role;

create or replace function public.email_outbox_result(p_id bigint, p_sent boolean, p_error text default '')
returns void
language plpgsql
security definer
set search_path = public
as $fn$
begin
  update public.email_outbox
    set status = case when p_sent then 'sent' else 'failed' end,
        sent_at = case when p_sent then now() else sent_at end,
        claimed_at = null,
        error = case when p_sent then '' else left(coalesce(p_error, 'unknown error'), 400) end
  where id = p_id;
end;
$fn$;

revoke all on function public.email_outbox_result(bigint, boolean, text) from public, anon, authenticated;
grant execute on function public.email_outbox_result(bigint, boolean, text) to service_role;

create or replace function public.email_outbox_retry(p_ids bigint[])
returns integer
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_count integer;
begin
  update public.email_outbox
    set status = 'queued',
        claimed_at = null
  where id = any (coalesce(p_ids, array[]::bigint[]));
  get diagnostics v_count = row_count;
  return v_count;
end;
$fn$;

revoke all on function public.email_outbox_retry(bigint[]) from public, anon, authenticated;
grant execute on function public.email_outbox_retry(bigint[]) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mentor-qr-codes',
  'mentor-qr-codes',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view mentor QR codes" on storage.objects;
create policy "Anyone can view mentor QR codes"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'mentor-qr-codes');

drop policy if exists "Mentors upload their own QR codes" on storage.objects;
create policy "Mentors upload their own QR codes"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'mentor-qr-codes'
    and (storage.foldername(name))[1] = coalesce(auth.jwt() ->> 'sub', '')
  );

drop policy if exists "Mentors update their own QR codes" on storage.objects;
create policy "Mentors update their own QR codes"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'mentor-qr-codes'
    and (storage.foldername(name))[1] = coalesce(auth.jwt() ->> 'sub', '')
  )
  with check (
    bucket_id = 'mentor-qr-codes'
    and (storage.foldername(name))[1] = coalesce(auth.jwt() ->> 'sub', '')
  );

drop policy if exists "Mentors delete their own QR codes" on storage.objects;
create policy "Mentors delete their own QR codes"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'mentor-qr-codes'
    and (storage.foldername(name))[1] = coalesce(auth.jwt() ->> 'sub', '')
  );

drop function if exists public.marketplace_catalog();
create function public.marketplace_catalog()
returns table (
  id bigint,
  slug text,
  kind text,
  title text,
  summary text,
  details text,
  includes text[],
  format text,
  price numeric,
  file_url text,
  unlocks_workspace boolean,
  starts_at timestamptz,
  room_url text,
  mentor_user_id text,
  mentor_name text,
  mentor_headline text,
  mentor_city text,
  mentor_bio text,
  mentor_expertise text[],
  applicant_type text,
  qr_image_url text,
  upi_id text,
  payee_name text
)
language sql
stable
security definer
set search_path = public
as $$
  select item.id, item.slug, item.kind, item.title, item.summary, item.details, item.includes,
    item.format, item.price, item.file_url, item.unlocks_workspace, item.starts_at, item.room_url,
    owner.user_id, owner.display_name, owner.headline, owner.city, owner.bio, owner.expertise,
    owner.applicant_type, owner.qr_image_url, owner.upi_id, owner.payee_name
  from public.mentor_products item
  join public.mentors owner on owner.user_id = item.mentor_user_id
  where owner.status = 'approved'
    and item.active
    and (item.starts_at is null or item.starts_at > now())
  order by item.starts_at nulls last, item.created_at desc;
$$;

revoke all on function public.marketplace_catalog() from public;
grant execute on function public.marketplace_catalog() to anon, authenticated;

create or replace function public.mentor_application_mail()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_admin_email text := 'adityabakshi1011@gmail.com';
  v_safe_name text := replace(replace(replace(coalesce(new.display_name, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  v_type text := case when new.applicant_type = 'fresher' then 'Fresher' else 'Professional' end;
begin
  insert into public.email_outbox (to_address, recipient_name, subject, body_html, body_text, kind, ref)
  values (
    v_admin_email,
    'CodexSheet team',
    format('New %s mentor application: %s', lower(v_type), new.display_name),
    format(
      '<div style="font-family:ui-sans-serif,system-ui;color:#130c0c;"><p>A new %s mentor application is ready for review.</p><p><strong>%s</strong></p><p><a href="https://www.codexsheet.in/mentor-studio">Open Mentor Studio to review</a></p></div>',
      v_type,
      v_safe_name
    ),
    format('New %s mentor application: %s. Review it at https://www.codexsheet.in/mentor-studio', lower(v_type), new.display_name),
    'note',
    new.user_id
  );

  if new.email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    insert into public.email_outbox (to_address, recipient_name, subject, body_html, body_text, kind, ref)
    values (
      lower(trim(new.email)),
      new.display_name,
      'We received your CodexSheet mentor application',
      format(
        '<div style="font-family:ui-sans-serif,system-ui;color:#130c0c;"><p>Hi %s,</p><p>We received your %s mentor application. Your storefront stays private while the CodexSheet team reviews it.</p><p>We will email you when there is an update.</p></div>',
        v_safe_name,
        lower(v_type)
      ),
      format(
        'Hi %s, we received your %s mentor application. Your storefront stays private while the CodexSheet team reviews it. We will email you when there is an update.',
        new.display_name,
        lower(v_type)
      ),
      'note',
      new.user_id
    );
  end if;
  return new;
end;
$fn$;

drop trigger if exists mentor_application_mail on public.mentors;
create trigger mentor_application_mail
  after insert on public.mentors
  for each row execute function public.mentor_application_mail();

create or replace function public.mentor_review_application(p_user_id text, p_status text, p_note text default '')
returns boolean
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_mentor public.mentors;
  v_safe_name text;
  v_safe_upi text;
  v_safe_payee text;
  v_body_html text;
  v_body_text text;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only CodexSheet platform mentors review applications' using errcode = '42501';
  end if;
  if p_status not in ('pending', 'approved', 'suspended') then
    raise exception 'Unknown mentor status' using errcode = '22023';
  end if;

  select * into v_mentor from public.mentors where user_id = p_user_id;
  if not found then
    raise exception 'No mentor application for that user' using errcode = 'P0002';
  end if;
  if p_status = 'approved' and v_mentor.status <> 'approved' and coalesce(v_mentor.qr_image_url, '') = '' then
    raise exception 'The applicant must upload a UPI QR code before approval' using errcode = '22023';
  end if;

  update public.mentors
    set status = p_status,
        review_note = coalesce(nullif(trim(p_note), ''), review_note),
        updated_at = now()
  where user_id = p_user_id;

  update public.mentor_products set active = false
  where mentor_user_id = p_user_id and p_status <> 'approved';

  if p_status = 'approved' and v_mentor.status <> 'approved'
    and v_mentor.email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    v_safe_name := replace(replace(replace(v_mentor.display_name, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
    v_safe_upi := replace(replace(replace(v_mentor.upi_id, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
    v_safe_payee := replace(replace(replace(v_mentor.payee_name, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
    v_body_html := format(
      '<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#130c0c;">'
      || '<p style="margin:0 0 14px;font-size:15px;">Dear %s,</p>'
      || '<p style="margin:0 0 14px;font-size:15px;">You have been <strong>selected as a CodexSheet mentor</strong>. Your storefront is open, and you decide what you teach, sell and charge.</p>'
      || '<p><strong>Collection handle:</strong> %s (%s)</p>'
      || '<p>Open your studio: <a href="https://www.codexsheet.in/mentor-studio">codexsheet.in/mentor-studio</a></p>'
      || '<p>Students pay your UPI id directly. CodexSheet does not hold your money or take a share.</p>'
      || '<p>Aditya Bakshi<br/>CodexSheet</p></div>',
      v_safe_name,
      v_safe_upi,
      v_safe_payee
    );
    v_body_text := format(
      'Dear %s,' || E'\n\n'
      || 'You have been selected as a CodexSheet mentor. Your storefront is open.' || E'\n\n'
      || 'Collection handle: %s (%s)' || E'\n'
      || 'Open your studio: https://www.codexsheet.in/mentor-studio' || E'\n\n'
      || 'Students pay your UPI id directly. CodexSheet does not hold your money or take a share.' || E'\n\n'
      || 'Aditya Bakshi' || E'\nCodexSheet',
      v_mentor.display_name,
      v_mentor.upi_id,
      v_mentor.payee_name
    );
    insert into public.email_outbox (to_address, recipient_name, subject, body_html, body_text, kind, ref)
    values (
      lower(trim(v_mentor.email)),
      v_mentor.display_name,
      format('CodexSheet mentor offer - %s, your storefront is open', v_mentor.display_name),
      v_body_html,
      v_body_text,
      'offer_letter',
      p_user_id
    );
  end if;
  return true;
end;
$fn$;

notify pgrst, 'reload schema';
