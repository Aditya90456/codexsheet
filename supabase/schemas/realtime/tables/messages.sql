CREATE POLICY "Peer room members can receive call signaling" ON "realtime"."messages"
  FOR SELECT
  TO "authenticated"
  USING ((EXISTS ( SELECT 1
   FROM public.call_room_members member
  WHERE (((member.room_id)::text = split_part(realtime.topic(), 'video-call-'::text, 2)) AND (member.user_id = (auth.jwt() ->> 'sub'::text))))));

CREATE POLICY "Peer room members can send call signaling" ON "realtime"."messages"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((EXISTS ( SELECT 1
   FROM public.call_room_members member
  WHERE (((member.room_id)::text = split_part(realtime.topic(), 'video-call-'::text, 2)) AND (member.user_id = (auth.jwt() ->> 'sub'::text))))));
