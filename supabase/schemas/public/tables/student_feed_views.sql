CREATE TABLE "public"."student_feed_views" (
  "user_id"      text                     NOT NULL,
  "last_post_id" bigint                   NOT NULL DEFAULT 0,
  "updated_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "student_feed_views_pkey" PRIMARY KEY (user_id)
);

ALTER TABLE "public"."student_feed_views"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_feed_views" TO "service_role";

REVOKE ALL ON TABLE "public"."student_feed_views" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_feed_views" TO "postgres";

REVOKE ALL ON TABLE "public"."student_feed_views" FROM "anon", "authenticated";
