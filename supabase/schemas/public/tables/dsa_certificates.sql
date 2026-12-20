CREATE TABLE "public"."dsa_certificates" (
  "id"             uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"        text                     NOT NULL,
  "code"           text                     NOT NULL,
  "recipient_name" text                     NOT NULL,
  "milestone"      integer                  NOT NULL,
  "solved"         integer                  NOT NULL,
  "xp"             integer                  NOT NULL,
  "rank_title"     text                     NOT NULL,
  "issued_at"      timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "dsa_certificates_code_check" CHECK (((char_length(code) = 11) AND (code ~ '^CS-[0-9A-F]{8}$'::text))),
  CONSTRAINT "dsa_certificates_code_key" UNIQUE (code),
  CONSTRAINT "dsa_certificates_milestone_check" CHECK ((milestone = ANY (ARRAY[25, 50, 100, 150, 200, 250]))),
  CONSTRAINT "dsa_certificates_one_per_milestone" UNIQUE (user_id, milestone),
  CONSTRAINT "dsa_certificates_pkey" PRIMARY KEY (id),
  CONSTRAINT "dsa_certificates_recipient_name_check" CHECK (((char_length(btrim(recipient_name)) >= 1) AND (char_length(btrim(recipient_name)) <= 80))),
  CONSTRAINT "dsa_certificates_solved_check" CHECK (((solved >= 0) AND (solved <= 250))),
  CONSTRAINT "dsa_certificates_user_id_check" CHECK (((char_length(user_id) >= 1) AND (char_length(user_id) <= 120))),
  CONSTRAINT "dsa_certificates_xp_check" CHECK (((xp >= 0) AND (xp <= 4825)))
);

ALTER TABLE "public"."dsa_certificates"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students read their own certificates" ON "public"."dsa_certificates"
  FOR SELECT
  TO "authenticated"
  USING ((COALESCE((auth.jwt() ->> 'sub'::text), ''::text) = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_certificates" TO "service_role";

REVOKE ALL ON TABLE "public"."dsa_certificates" FROM "authenticated";

GRANT SELECT ON TABLE "public"."dsa_certificates" TO "authenticated";

REVOKE ALL ON TABLE "public"."dsa_certificates" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."dsa_certificates" TO "postgres";

REVOKE ALL ON TABLE "public"."dsa_certificates" FROM "anon";
