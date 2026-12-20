CREATE TABLE "public"."session_requests" (
  "id"                             uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "user_id"                        text                     NOT NULL,
  "title"                          text                     NOT NULL,
  "starts_at"                      timestamp with time zone NOT NULL,
  "status"                         text                     NOT NULL DEFAULT 'pending'::text,
  "created_at"                     timestamp with time zone NOT NULL DEFAULT now(),
  "request_email_sent_at"          timestamp with time zone,
  "decision_email_sent_status"     text,
  "requester_confirmation_sent_at" timestamp with time zone,
  "contact_email"                  text,
  CONSTRAINT "session_requests_pkey" PRIMARY KEY (id),
  CONSTRAINT "session_requests_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'declined'::text]))),
  CONSTRAINT "session_requests_title_check" CHECK (((char_length(title) >= 1) AND (char_length(title) <= 80)))
);

ALTER TABLE "public"."session_requests"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX session_requests_user_starts_at_idx ON public.session_requests USING btree (user_id, starts_at);

CREATE POLICY "Organizers can decide session requests" ON "public"."session_requests"
  FOR UPDATE
  TO PUBLIC
  USING ((EXISTS ( SELECT 1
   FROM public.session_organizers
  WHERE (session_organizers.user_id = (auth.jwt() ->> 'sub'::text)))))
  WITH CHECK (((status = ANY (ARRAY['approved'::text, 'declined'::text])) AND (EXISTS ( SELECT 1
   FROM public.session_organizers
  WHERE (session_organizers.user_id = (auth.jwt() ->> 'sub'::text))))));

CREATE POLICY "Organizers can view all session requests" ON "public"."session_requests"
  FOR SELECT
  TO PUBLIC
  USING ((EXISTS ( SELECT 1
   FROM public.session_organizers
  WHERE (session_organizers.user_id = (auth.jwt() ->> 'sub'::text)))));

CREATE POLICY "Users can cancel their pending session requests" ON "public"."session_requests"
  FOR DELETE
  TO PUBLIC
  USING ((((auth.jwt() ->> 'sub'::text) = user_id) AND (status = 'pending'::text)));

CREATE POLICY "Users can request their own sessions" ON "public"."session_requests"
  FOR INSERT
  TO PUBLIC
  WITH CHECK ((((auth.jwt() ->> 'sub'::text) = user_id) AND (status = 'pending'::text)));

CREATE POLICY "Users can view their own session requests" ON "public"."session_requests"
  FOR SELECT
  TO PUBLIC
  USING (((auth.jwt() ->> 'sub'::text) = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_requests" TO "anon";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_requests" TO "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_requests" TO "service_role";

REVOKE ALL ("status") ON TABLE "public"."session_requests" FROM "authenticated";

GRANT UPDATE ("status") ON TABLE "public"."session_requests" TO "authenticated";

REVOKE ALL ON TABLE "public"."session_requests" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."session_requests" TO "postgres";
