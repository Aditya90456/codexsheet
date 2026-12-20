CREATE TABLE "public"."mentor_availability" (
  "mentor_user_id" text                     NOT NULL,
  "weekday"        smallint                 NOT NULL,
  "start_time"     time without time zone   NOT NULL,
  "end_time"       time without time zone   NOT NULL,
  "updated_at"     timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "mentor_availability_check" CHECK ((end_time > start_time)),
  CONSTRAINT "mentor_availability_pkey" PRIMARY KEY (mentor_user_id, weekday),
  CONSTRAINT "mentor_availability_weekday_check" CHECK (((weekday >= 1) AND (weekday <= 5)))
);

ALTER TABLE "public"."mentor_availability"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mentor adds their own hours" ON "public"."mentor_availability"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((mentor_user_id = COALESCE((auth.jwt() ->> 'sub'::text), ''::text)) AND public.is_workspace_mentor()));

CREATE POLICY "Mentor drops their own hours" ON "public"."mentor_availability"
  FOR DELETE
  TO "authenticated"
  USING (((mentor_user_id = COALESCE((auth.jwt() ->> 'sub'::text), ''::text)) AND public.is_workspace_mentor()));

CREATE POLICY "Mentor edits their own hours" ON "public"."mentor_availability"
  FOR UPDATE
  TO "authenticated"
  USING (((mentor_user_id = COALESCE((auth.jwt() ->> 'sub'::text), ''::text)) AND public.is_workspace_mentor()))
  WITH CHECK (((mentor_user_id = COALESCE((auth.jwt() ->> 'sub'::text), ''::text)) AND public.is_workspace_mentor()));

CREATE POLICY "Mentor reads their own hours" ON "public"."mentor_availability"
  FOR SELECT
  TO "authenticated"
  USING (((mentor_user_id = COALESCE((auth.jwt() ->> 'sub'::text), ''::text)) AND public.is_workspace_mentor()));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."mentor_availability" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."mentor_availability" TO "service_role";

REVOKE ALL ON TABLE "public"."mentor_availability" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."mentor_availability" TO "postgres";

REVOKE ALL ON TABLE "public"."mentor_availability" FROM "anon";
