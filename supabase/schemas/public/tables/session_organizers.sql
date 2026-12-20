CREATE TABLE "public"."session_organizers" (
  "user_id" text NOT NULL,
  CONSTRAINT "session_organizers_pkey" PRIMARY KEY (user_id)
);

ALTER TABLE "public"."session_organizers"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Organizers can verify their own membership" ON "public"."session_organizers"
  FOR SELECT
  TO PUBLIC
  USING (((auth.jwt() ->> 'sub'::text) = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_organizers" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_organizers" TO "service_role";

REVOKE ALL ON TABLE "public"."session_organizers" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_organizers" TO "postgres";
