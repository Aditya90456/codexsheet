CREATE TABLE "public"."student_feedback" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name"        text                     NOT NULL DEFAULT ''::text,
  "email"       text                     NOT NULL,
  "message"     text                     NOT NULL,
  "notified_at" timestamp with time zone,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "student_feedback_email_shape" CHECK ((email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'::text)),
  CONSTRAINT "student_feedback_message_length" CHECK (((char_length(message) >= 5) AND (char_length(message) <= 2000))),
  CONSTRAINT "student_feedback_name_length" CHECK ((char_length(name) <= 80)),
  CONSTRAINT "student_feedback_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."student_feedback"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX student_feedback_notify_idx ON public.student_feedback USING btree (created_at)
  WHERE (notified_at IS NULL);

CREATE POLICY "students can send feedback" ON "public"."student_feedback"
  FOR INSERT
  TO "anon", "authenticated"
  WITH CHECK ((((char_length(message) >= 5) AND (char_length(message) <= 2000)) AND (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$'::text) AND (char_length(name) <= 80)));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_feedback" TO "service_role";

REVOKE ALL ON TABLE "public"."student_feedback" FROM "anon";

GRANT INSERT ON TABLE "public"."student_feedback" TO "anon";

REVOKE ALL ON TABLE "public"."student_feedback" FROM "authenticated";

GRANT INSERT ON TABLE "public"."student_feedback" TO "authenticated";

REVOKE ALL ON TABLE "public"."student_feedback" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_feedback" TO "postgres";
