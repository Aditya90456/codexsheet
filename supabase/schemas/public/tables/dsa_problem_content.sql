CREATE TABLE "public"."dsa_problem_content" (
  "problem_number" integer                  NOT NULL,
  "description"    text                     NOT NULL,
  "constraints"    text[]                   NOT NULL DEFAULT '{}'::text[],
  "examples"       jsonb                    NOT NULL DEFAULT '[]'::jsonb,
  "updated_at"     timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "dsa_problem_content_description_check" CHECK (((char_length(description) >= 1) AND (char_length(description) <= 10000))),
  CONSTRAINT "dsa_problem_content_examples_check" CHECK ((jsonb_typeof(examples) = 'array'::text)),
  CONSTRAINT "dsa_problem_content_pkey" PRIMARY KEY (problem_number),
  CONSTRAINT "dsa_problem_content_problem_number_check" CHECK (((problem_number >= 1) AND (problem_number <= 250)))
);

ALTER TABLE "public"."dsa_problem_content"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read DSA problem content" ON "public"."dsa_problem_content"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_problem_content" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_problem_content" TO "service_role";

REVOKE ALL ON TABLE "public"."dsa_problem_content" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_problem_content" TO "postgres";
