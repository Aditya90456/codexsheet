CREATE OR REPLACE FUNCTION public.mentorship_orders_validate()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare v_price numeric; v_name text;
begin
 if new.plan='codexsheet-pass' then v_price:=101; v_name:='CodexSheet Pass'; new.unlocks_all:=true;
 elsif new.plan='javascript-course' then v_price:=100; v_name:='JavaScript DSA Course'; new.unlocks_all:=false;
 elsif new.plan='dsa450' then v_price:=20; v_name:='DSA 450 Pattern Sheet'; new.unlocks_all:=false;
 else raise exception 'Only the CodexSheet Pass, JavaScript DSA Course, and DSA 450 Pattern Sheet are currently sold.' using errcode='22023'; end if;
 if new.amount is distinct from v_price then raise exception 'The CodexSheet % costs exactly ₹% (got ₹%)',v_name,v_price,new.amount using errcode='22023'; end if;
 if coalesce(new.user_id,'')<>'' or coalesce(new.buyer_email,'')<>'' then
  perform 1 from public.mentorship_orders placed where placed.status in ('confirmed','delivered') and (
   coalesce(placed.unlocks_all,false)
   or (new.plan='codexsheet-pass' and placed.plan='codexsheet-pass')
   or (new.plan='javascript-course' and placed.plan='javascript-course')
   or (new.plan='dsa450' and placed.plan='dsa450')
  ) and ((coalesce(new.user_id,'')<>'' and placed.user_id=new.user_id) or (coalesce(new.buyer_email,'')<>'' and lower(placed.buyer_email)=lower(new.buyer_email))) limit 1;
  if found then raise exception 'This account already owns the %',v_name using errcode='23505'; end if;
 end if;
 return new;
end; $function$;

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_validate"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_validate"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentorship_orders_validate"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentorship_orders_validate"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_validate"() TO "postgres";
