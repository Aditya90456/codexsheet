CREATE OR REPLACE FUNCTION public.mentor_review_application (
  p_user_id text,
  p_status  text,
  p_note    text DEFAULT ''::text
)
  RETURNS boolean
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_mentor public.mentors;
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

  update public.mentors
    set status = p_status, review_note = coalesce(nullif(trim(p_note), ''), review_note), updated_at = now()
  where user_id = p_user_id;

  -- A mentor who leaves also takes their shop window down.
  update public.mentor_products set active = false
  where mentor_user_id = p_user_id and p_status <> 'approved';

  if p_status = 'approved' and v_mentor.status <> 'approved' and v_mentor.email <> '' then
    v_body_html := format(
      '<div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;">'
      || '<p style="margin:0 0 14px;font-size:15px;">Dear %s,</p>'
      || '<p style="margin:0 0 14px;font-size:15px;">You have been <strong>selected as a CodexSheet mentor</strong>. Your storefront is open, and you decide everything on it: what you teach, what you sell and what it costs.</p>'
      || '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%%;border-collapse:collapse;border:1px solid #e3e8f0;border-radius:10px;margin:0 0 16px;">'
      || '<tr><td style="padding:10px 12px;border-bottom:1px solid #eef1f6;font-size:14px;"><strong>Mentor account</strong><br/>%s</td></tr>'
      || '<tr><td style="padding:10px 12px;border-bottom:1px solid #eef1f6;font-size:14px;"><strong>Collection handle</strong><br/>%s (%s)</td></tr>'
      || '<tr><td style="padding:10px 12px;border-bottom:1px solid #eef1f6;font-size:14px;"><strong>What you may sell</strong><br/>Services (your time), webinars (a scheduled session) and digital products (a file), priced by you between &#8377;10 and &#8377;25,000.</td></tr>'
      || '<tr><td style="padding:10px 12px;font-size:14px;"><strong>Open your studio</strong><br/><a href="https://www.codexsheet.in/mentor-studio">codexsheet.in/mentor-studio</a></td></tr>'
      || '</table>'
      || '<p style="margin:0 0 14px;font-size:14px;color:#4b5563;"><strong>Payment terms.</strong> CodexSheet never pays you and never holds your money. Students pay your UPI id directly, you tick their reference against your own statement, and the app keeps only the record. There is no payout, no invoice and no share to wait for.</p>'
      || '<p style="margin:0;font-size:14px;color:#4b5563;">Your storefront stays live while it follows the rules: real delivery, honest pricing, and no contact details sold on.</p>'
      || '<p style="margin:18px 0 0;font-size:14px;">Aditya Bakshi<br/>CodexSheet</p>'
      || '</div>',
      v_mentor.display_name,
      v_mentor.display_name,
      v_mentor.upi_id,
      v_mentor.payee_name);
    v_body_text := format(
      'Dear %s,' || E'\n\n'
      || 'You have been selected as a CodexSheet mentor. Your storefront is open and you decide what is on it: services, webinars and digital products, priced by you between Rs 10 and Rs 25,000.' || E'\n\n'
      || 'Mentor account: %s' || E'\n'
      || 'Collection handle: %s (%s)' || E'\n'
      || 'Open your studio: https://www.codexsheet.in/mentor-studio' || E'\n\n'
      || 'Payment terms: CodexSheet never pays you and never holds your money. Students pay your UPI id directly, you tick their reference against your own statement, and this app keeps only the record. There is no payout, no invoice and no share to wait for.' || E'\n\n'
      || 'Aditya Bakshi' || E'\n'
      || 'CodexSheet',
      v_mentor.display_name, v_mentor.display_name, v_mentor.upi_id, v_mentor.payee_name);

    insert into public.email_outbox (to_address, recipient_name, subject, body_html, body_text, kind, ref)
    values (
      v_mentor.email,
      v_mentor.display_name,
      format('CodexSheet mentor offer - %s, your storefront is open', v_mentor.display_name),
      v_body_html,
      v_body_text,
      'offer_letter',
      p_user_id);
  end if;

  return true;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_review_application"(text, text, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_review_application"(text, text, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_review_application"(text, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_review_application"(text, text, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_review_application"(text, text, text) FROM PUBLIC, "anon";
