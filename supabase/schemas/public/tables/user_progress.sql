CREATE TABLE "public"."user_progress" (
  "id"           uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"      uuid                     NOT NULL,
  "problem_slug" text                     NOT NULL,
  "status"       text                     NOT NULL DEFAULT 'unsolved'::text,
  "language"     text,
  "code"         text,
  "notes"        text,
  "starred"      boolean                  NOT NULL DEFAULT false,
  "solved_at"    timestamp with time zone,
  "created_at"   timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "user_progress_language_check" CHECK ((language = ANY (ARRAY['cpp'::text, 'javascript'::text, 'python'::text, 'java'::text]))),
  CONSTRAINT "user_progress_pkey" PRIMARY KEY (id),
  CONSTRAINT "user_progress_status_check" CHECK ((status = ANY (ARRAY['unsolved'::text, 'attempted'::text, 'solved'::text]))),
  CONSTRAINT "user_progress_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT "user_progress_user_id_problem_slug_key" UNIQUE (user_id, problem_slug)
);

ALTER TABLE "public"."user_progress"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_user_progress_solved_at ON public.user_progress USING btree (user_id, solved_at)
  WHERE (solved_at IS NOT NULL);

CREATE INDEX idx_user_progress_starred ON public.user_progress USING btree (user_id, starred)
  WHERE (starred = true);

CREATE INDEX idx_user_progress_status ON public.user_progress USING btree (user_id, status);

CREATE INDEX idx_user_progress_user_id ON public.user_progress USING btree (user_id);

CREATE TRIGGER trg_user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE POLICY "Users can delete own progress" ON "public"."user_progress"
  FOR DELETE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can insert own progress" ON "public"."user_progress"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can update own progress" ON "public"."user_progress"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can view own progress" ON "public"."user_progress"
  FOR SELECT
  TO PUBLIC
  USING ((auth.uid() = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_progress" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_progress" TO "service_role";

REVOKE ALL ON TABLE "public"."user_progress" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_progress" TO "postgres";
