CREATE TABLE "public"."call_availability" (
  "id"               uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "host_id"          text                     NOT NULL,
  "starts_at"        timestamp with time zone NOT NULL,
  "duration_minutes" smallint                 NOT NULL DEFAULT 30,
  "is_open"          boolean                  NOT NULL DEFAULT true,
  "created_at"       timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "call_availability_duration_minutes_check" CHECK (((duration_minutes >= 15) AND (duration_minutes <= 120))),
  CONSTRAINT "call_availability_host_id_starts_at_key" UNIQUE (host_id, starts_at),
  CONSTRAINT "call_availability_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."call_availability"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_availability" TO "service_role";

REVOKE ALL ON TABLE "public"."call_availability" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_availability" TO "postgres";

REVOKE ALL ON TABLE "public"."call_availability" FROM "anon", "authenticated";
