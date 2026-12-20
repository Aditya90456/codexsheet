CREATE TABLE "public"."profiles" (
  "id"           uuid,
  "username"     text,
  "display_name" text,
  "avatar_url"   text,
  "created_at"   timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"   timestamp with time zone NOT NULL DEFAULT now(),
  "email"        text,
  "user_id"      text                     NOT NULL,
  "bio"          text                     NOT NULL DEFAULT ''::text,
  CONSTRAINT "profiles_username_key" UNIQUE (username)
);

ALTER TABLE "public"."profiles"
  ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX profiles_user_id_uidx ON public.profiles USING btree (user_id);

CREATE UNIQUE INDEX profiles_username_uidx ON public.profiles USING btree (lower(username))
  WHERE (COALESCE(btrim(username), ''::text) <> ''::text);

CREATE TRIGGER create_personal_notes_for_profile
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.create_personal_notes_for_profile();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE POLICY "Profiles are publicly readable" ON "public"."profiles"
  FOR SELECT
  TO PUBLIC
  USING (true);

CREATE POLICY "Signed-in users can read public profile metadata" ON "public"."profiles"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE POLICY "Users can create their own profile" ON "public"."profiles"
  FOR INSERT
  TO PUBLIC
  WITH CHECK (((auth.jwt() ->> 'sub'::text) = user_id));

CREATE POLICY "Users can update own profile" ON "public"."profiles"
  FOR UPDATE
  TO PUBLIC
  USING ((auth.uid() = id));

CREATE POLICY "Users can update their own profile" ON "public"."profiles"
  FOR UPDATE
  TO PUBLIC
  USING (((auth.jwt() ->> 'sub'::text) = user_id))
  WITH CHECK (((auth.jwt() ->> 'sub'::text) = user_id));

CREATE POLICY "Users can view their own profile" ON "public"."profiles"
  FOR SELECT
  TO PUBLIC
  USING (((auth.jwt() ->> 'sub'::text) = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "service_role";

REVOKE ALL ON TABLE "public"."profiles" FROM "authenticated";

REVOKE ALL ("display_name") ON TABLE "public"."profiles" FROM "authenticated";

GRANT SELECT ("display_name"), UPDATE ("display_name") ON TABLE "public"."profiles" TO "authenticated";

REVOKE ALL ("user_id") ON TABLE "public"."profiles" FROM "authenticated";

GRANT SELECT ("user_id"), UPDATE ("user_id") ON TABLE "public"."profiles" TO "authenticated";

GRANT INSERT ON TABLE "public"."profiles" TO "authenticated";

REVOKE ALL ON TABLE "public"."profiles" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "postgres";
