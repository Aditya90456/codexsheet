CREATE TABLE "public"."workspace_mentors" (
  "user_id"  text                     NOT NULL,
  "added_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "workspace_mentors_pkey" PRIMARY KEY (user_id)
);

ALTER TABLE "public"."workspace_mentors"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can see the mentor list" ON "public"."workspace_mentors"
  FOR SELECT
  TO "authenticated"
  USING (true);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workspace_mentors" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workspace_mentors" TO "service_role";

REVOKE ALL ON TABLE "public"."workspace_mentors" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."workspace_mentors" TO "postgres";
