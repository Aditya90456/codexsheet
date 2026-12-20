CREATE TABLE "public"."mentor_session_bookings" (
  "id"                  uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "attendee_name"       text                     NOT NULL,
  "attendee_email"      text                     NOT NULL,
  "session_date"        date                     NOT NULL,
  "session_time"        text                     NOT NULL,
  "amount_paise"        integer                  NOT NULL DEFAULT 1200,
  "currency"            text                     NOT NULL DEFAULT 'INR'::text,
  "status"              text                     NOT NULL DEFAULT 'pending'::text,
  "razorpay_order_id"   text,
  "razorpay_payment_id" text,
  "created_at"          timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "mentor_session_bookings_amount_paise_check" CHECK ((amount_paise = 1200)),
  CONSTRAINT "mentor_session_bookings_attendee_email_check" CHECK (((char_length(attendee_email) >= 3) AND (char_length(attendee_email) <= 254))),
  CONSTRAINT "mentor_session_bookings_attendee_name_check" CHECK (((char_length(attendee_name) >= 1) AND (char_length(attendee_name) <= 120))),
  CONSTRAINT "mentor_session_bookings_currency_check" CHECK ((currency = 'INR'::text)),
  CONSTRAINT "mentor_session_bookings_pkey" PRIMARY KEY (id),
  CONSTRAINT "mentor_session_bookings_razorpay_order_id_key" UNIQUE (razorpay_order_id),
  CONSTRAINT "mentor_session_bookings_razorpay_payment_id_key" UNIQUE (razorpay_payment_id),
  CONSTRAINT "mentor_session_bookings_session_time_check" CHECK ((session_time = ANY (ARRAY['10:00 AM'::text, '2:00 PM'::text, '4:30 PM'::text]))),
  CONSTRAINT "mentor_session_bookings_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text])))
);

ALTER TABLE "public"."mentor_session_bookings"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."mentor_session_bookings" TO "service_role";

REVOKE ALL ON TABLE "public"."mentor_session_bookings" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."mentor_session_bookings" TO "postgres";

REVOKE ALL ON TABLE "public"."mentor_session_bookings" FROM "anon", "authenticated";
