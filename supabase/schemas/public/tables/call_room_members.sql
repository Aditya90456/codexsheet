CREATE TABLE "public"."call_room_members" (
  "room_id"   uuid                     NOT NULL,
  "user_id"   text                     NOT NULL,
  "joined_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "call_room_members_pkey" PRIMARY KEY (room_id, user_id),
  CONSTRAINT "call_room_members_room_id_fkey" FOREIGN KEY (room_id) REFERENCES public.call_rooms(id) ON DELETE CASCADE
);

ALTER TABLE "public"."call_room_members"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Peers can leave their own rooms" ON "public"."call_room_members"
  FOR DELETE
  TO "authenticated"
  USING ((user_id = (auth.jwt() ->> 'sub'::text)));

CREATE POLICY "Peers can read their own room membership" ON "public"."call_room_members"
  FOR SELECT
  TO "authenticated"
  USING ((user_id = (auth.jwt() ->> 'sub'::text)));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_room_members" TO "service_role";

REVOKE ALL ON TABLE "public"."call_room_members" FROM "authenticated";

GRANT DELETE, SELECT ON TABLE "public"."call_room_members" TO "authenticated";

REVOKE ALL ON TABLE "public"."call_room_members" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_room_members" TO "postgres";

REVOKE ALL ON TABLE "public"."call_room_members" FROM "anon";
