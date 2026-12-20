CREATE TABLE "public"."call_rooms" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "created_by" text                     NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "call_rooms_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."call_rooms"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Room creators and members can read a room" ON "public"."call_rooms"
  FOR SELECT
  TO "authenticated"
  USING (((created_by = (auth.jwt() ->> 'sub'::text)) OR (EXISTS ( SELECT 1
   FROM public.call_room_members member
  WHERE ((member.room_id = call_rooms.id) AND (member.user_id = (auth.jwt() ->> 'sub'::text)))))));

CREATE POLICY "Users can create their own peer rooms" ON "public"."call_rooms"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((created_by = (auth.jwt() ->> 'sub'::text)));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_rooms" TO "service_role";

REVOKE ALL ON TABLE "public"."call_rooms" FROM "authenticated";

GRANT INSERT, SELECT ON TABLE "public"."call_rooms" TO "authenticated";

REVOKE ALL ON TABLE "public"."call_rooms" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_rooms" TO "postgres";

REVOKE ALL ON TABLE "public"."call_rooms" FROM "anon";
