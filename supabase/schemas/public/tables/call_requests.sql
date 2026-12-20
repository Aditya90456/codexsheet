CREATE TABLE "public"."call_requests" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "availability_id" uuid,
  "host_id"         text                     NOT NULL,
  "student_id"      text                     NOT NULL,
  "message"         text                     NOT NULL DEFAULT ''::text,
  "status"          text                     NOT NULL DEFAULT 'pending'::text,
  "room_id"         text,
  "created_at"      timestamp with time zone NOT NULL DEFAULT now(),
  "notified_at"     timestamp with time zone,
  CONSTRAINT "call_requests_availability_id_fkey" FOREIGN KEY (availability_id) REFERENCES public.call_availability(id) ON DELETE CASCADE,
  CONSTRAINT "call_requests_availability_id_student_id_key" UNIQUE (availability_id, student_id),
  CONSTRAINT "call_requests_message_check" CHECK ((char_length(message) <= 500)),
  CONSTRAINT "call_requests_pkey" PRIMARY KEY (id),
  CONSTRAINT "call_requests_room_id_key" UNIQUE (room_id),
  CONSTRAINT "call_requests_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'declined'::text])))
);

ALTER TABLE "public"."call_requests"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX call_requests_notify_idx ON public.call_requests USING btree (created_at)
  WHERE (notified_at IS NULL);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_requests" TO "service_role";

REVOKE ALL ON TABLE "public"."call_requests" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."call_requests" TO "postgres";

REVOKE ALL ON TABLE "public"."call_requests" FROM "anon", "authenticated";
