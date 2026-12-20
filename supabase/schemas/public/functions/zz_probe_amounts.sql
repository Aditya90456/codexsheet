CREATE OR REPLACE FUNCTION public.zz_probe_amounts()
  RETURNS TABLE (
    trial   text,
    outcome text
  )
  LANGUAGE plpgsql
  AS $function$
begin
  begin
    insert into public.mentorship_orders (reference, plan, amount, buyer_name, buyer_contact, buyer_email, paytm_reference, status, note)
      values ('CS-FAM-ZZP1', 'family', 500, 'ZZ Probe', 'zz', 'zzprobe@example.com', 'ZZ', 'awaiting', 'probe');
    return query select 'family Rs 500 (should pass)'::text, 'inserted'::text;
  exception when others then
    return query select 'family Rs 500 (should pass)'::text, sqlerrm;
  end;

  begin
    insert into public.mentorship_orders (reference, plan, amount, buyer_name, buyer_contact, buyer_email, paytm_reference, status, note)
      values ('CS-FAM-ZZP2', 'family', 10, 'ZZ Probe', 'zz', 'zzprobe@example.com', 'ZZ', 'awaiting', 'probe');
    return query select 'family Rs 10 floor (should pass)'::text, 'inserted'::text;
  exception when others then
    return query select 'family Rs 10 floor (should pass)'::text, sqlerrm;
  end;

  begin
    insert into public.mentorship_orders (reference, plan, amount, buyer_name, buyer_contact, buyer_email, paytm_reference, status, note)
      values ('CS-FAM-ZZP3', 'family', 800, 'ZZ Probe', 'zz', 'zzprobe@example.com', 'ZZ', 'awaiting', 'probe');
    return query select 'family Rs 800 ceiling (should pass)'::text, 'inserted'::text;
  exception when others then
    return query select 'family Rs 800 ceiling (should pass)'::text, sqlerrm;
  end;

  begin
    insert into public.mentorship_orders (reference, plan, amount, buyer_name, buyer_contact, buyer_email, paytm_reference, status, note)
      values ('CS-FAM-ZZP4', 'family', 9, 'ZZ Probe', 'zz', 'zzprobe@example.com', 'ZZ', 'awaiting', 'probe');
    return query select 'family Rs 9 (must be rejected)'::text, 'INSERTED - BAND IS BROKEN'::text;
  exception when others then
    return query select 'family Rs 9 (must be rejected)'::text, sqlerrm;
  end;

  begin
    insert into public.mentorship_orders (reference, plan, amount, buyer_name, buyer_contact, buyer_email, paytm_reference, status, note)
      values ('CS-FAM-ZZP5', 'family', 1000, 'ZZ Probe', 'zz', 'zzprobe@example.com', 'ZZ', 'awaiting', 'probe');
    return query select 'family Rs 1000 (must be rejected)'::text, 'INSERTED - OLD PRICE STILL ALIVE'::text;
  exception when others then
    return query select 'family Rs 1000 (must be rejected)'::text, sqlerrm;
  end;

  delete from public.mentorship_orders where reference like 'CS-FAM-ZZP%';
  return query select 'cleanup'::text, 'probe rows deleted: ' || (select count(*)::text from public.mentorship_orders where reference like 'CS-FAM-ZZP%') || ' left'::text;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."zz_probe_amounts"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."zz_probe_amounts"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."zz_probe_amounts"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."zz_probe_amounts"() TO "postgres";
