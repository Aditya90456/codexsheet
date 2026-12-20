CREATE TABLE "public"."student_follows" (
  "follower_id"  text                     NOT NULL,
  "following_id" text                     NOT NULL,
  "created_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "student_follows_check1" CHECK (((COALESCE(btrim(follower_id), ''::text) <> ''::text) AND (COALESCE(btrim(following_id), ''::text) <> ''::text))),
  CONSTRAINT "student_follows_check" CHECK ((follower_id <> following_id)),
  CONSTRAINT "student_follows_pkey" PRIMARY KEY (follower_id, following_id),
  CONSTRAINT "student_follows_follower_fkey" FOREIGN KEY (follower_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  CONSTRAINT "student_follows_following_fkey" FOREIGN KEY (following_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE
);

ALTER TABLE "public"."student_follows"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX student_follows_target_idx ON public.student_follows USING btree (following_id, created_at DESC);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_follows" TO "service_role";

REVOKE ALL ON TABLE "public"."student_follows" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_follows" TO "postgres";

REVOKE ALL ON TABLE "public"."student_follows" FROM "anon", "authenticated";
