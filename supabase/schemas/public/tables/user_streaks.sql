CREATE TABLE "public"."user_streaks" (
  "user_id"          uuid                     NOT NULL,
  "current_streak"   integer                  NOT NULL DEFAULT 0,
  "longest_streak"   integer                  NOT NULL DEFAULT 0,
  "last_solved_date" date,
  "total_solved"     integer                  NOT NULL DEFAULT 0,
  "updated_at"       timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "user_streaks_pkey" PRIMARY KEY (user_id),
  CONSTRAINT "user_streaks_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

ALTER TABLE "public"."user_streaks"
  ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_user_streaks_updated_at
  BEFORE UPDATE ON public.user_streaks
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE POLICY "Users can update own streak" ON "public"."user_streaks"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can view own streak" ON "public"."user_streaks"
  FOR SELECT
  TO PUBLIC
  USING ((auth.uid() = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_streaks" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_streaks" TO "service_role";

REVOKE ALL ON TABLE "public"."user_streaks" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_streaks" TO "postgres";
