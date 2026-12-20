CREATE TABLE "public"."dsa_code_drafts" (
  "user_id"        text                     NOT NULL,
  "problem_number" integer                  NOT NULL,
  "language"       text                     NOT NULL,
  "source_code"    text                     NOT NULL,
  "updated_at"     timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "dsa_code_drafts_language_check" CHECK ((language = ANY (ARRAY['C++'::text, 'Python'::text, 'Java'::text, 'JavaScript'::text]))),
  CONSTRAINT "dsa_code_drafts_pkey" PRIMARY KEY (user_id, problem_number, LANGUAGE),
  CONSTRAINT "dsa_code_drafts_source_code_check" CHECK ((char_length(source_code) <= 30000)),
  CONSTRAINT "dsa_code_drafts_problem_number_fkey" FOREIGN KEY (problem_number) REFERENCES public.dsa_problem_content(problem_number) ON DELETE CASCADE
);

ALTER TABLE "public"."dsa_code_drafts"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX dsa_code_drafts_problem_number_idx ON public.dsa_code_drafts USING btree (problem_number);

CREATE POLICY "Users create their own code drafts" ON "public"."dsa_code_drafts"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((( SELECT (auth.jwt() ->> 'is_anonymous'::text)) IS DISTINCT FROM 'true'::text) AND ((( SELECT auth.jwt() AS jwt) ->> 'sub'::text) = user_id)));

CREATE POLICY "Users delete their own code drafts" ON "public"."dsa_code_drafts"
  FOR DELETE
  TO "authenticated"
  USING (((( SELECT (auth.jwt() ->> 'is_anonymous'::text)) IS DISTINCT FROM 'true'::text) AND ((( SELECT auth.jwt() AS jwt) ->> 'sub'::text) = user_id)));

CREATE POLICY "Users read their own code drafts" ON "public"."dsa_code_drafts"
  FOR SELECT
  TO "authenticated"
  USING (((( SELECT (auth.jwt() ->> 'is_anonymous'::text)) IS DISTINCT FROM 'true'::text) AND ((( SELECT auth.jwt() AS jwt) ->> 'sub'::text) = user_id)));

CREATE POLICY "Users update their own code drafts" ON "public"."dsa_code_drafts"
  FOR UPDATE
  TO "authenticated"
  USING (((( SELECT (auth.jwt() ->> 'is_anonymous'::text)) IS DISTINCT FROM 'true'::text) AND ((( SELECT auth.jwt() AS jwt) ->> 'sub'::text) = user_id)))
  WITH CHECK (((( SELECT (auth.jwt() ->> 'is_anonymous'::text)) IS DISTINCT FROM 'true'::text) AND ((( SELECT auth.jwt() AS jwt) ->> 'sub'::text) = user_id)));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_code_drafts" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_code_drafts" TO "service_role";

REVOKE ALL ON TABLE "public"."dsa_code_drafts" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_code_drafts" TO "postgres";
