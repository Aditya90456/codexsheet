CREATE TABLE "public"."dsa_sheet_problems" (
  "number"     integer NOT NULL,
  "title"      text    NOT NULL,
  "pattern"    text    NOT NULL,
  "difficulty" text    NOT NULL,
  CONSTRAINT "dsa_sheet_problems_difficulty_check" CHECK ((difficulty = ANY (ARRAY['Easy'::text, 'Medium'::text, 'Hard'::text]))),
  CONSTRAINT "dsa_sheet_problems_number_check" CHECK (((number >= 1) AND (number <= 250))),
  CONSTRAINT "dsa_sheet_problems_pattern_check" CHECK (((char_length(btrim(pattern)) >= 1) AND (char_length(btrim(pattern)) <= 60))),
  CONSTRAINT "dsa_sheet_problems_pkey" PRIMARY KEY (number),
  CONSTRAINT "dsa_sheet_problems_title_check" CHECK (((char_length(btrim(title)) >= 1) AND (char_length(btrim(title)) <= 120)))
);

ALTER TABLE "public"."dsa_sheet_problems"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "The sheet is public reference data" ON "public"."dsa_sheet_problems"
  FOR SELECT
  TO "anon", "authenticated"
  USING (true);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_sheet_problems" TO "service_role";

COMMENT ON TABLE "public"."dsa_sheet_problems" IS 'Server copy of the 250-problem sheet. Load supabase/seed/dsa_sheet_problems.sql, regenerated from src/dsaSheet.ts.';

REVOKE ALL ON TABLE "public"."dsa_sheet_problems" FROM "anon";

GRANT SELECT ON TABLE "public"."dsa_sheet_problems" TO "anon";

REVOKE ALL ON TABLE "public"."dsa_sheet_problems" FROM "authenticated";

GRANT SELECT ON TABLE "public"."dsa_sheet_problems" TO "authenticated";

REVOKE ALL ON TABLE "public"."dsa_sheet_problems" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_sheet_problems" TO "postgres";
