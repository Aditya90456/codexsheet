CREATE TABLE "public"."student_post_reactions" (
  "post_id"    bigint                   NOT NULL,
  "user_id"    text                     NOT NULL,
  "kind"       text                     NOT NULL,
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "student_post_reactions_kind_check" CHECK ((kind = ANY (ARRAY['like'::text, 'dislike'::text]))),
  CONSTRAINT "student_post_reactions_pkey" PRIMARY KEY (post_id, user_id),
  CONSTRAINT "student_post_reactions_post_id_fkey" FOREIGN KEY (post_id) REFERENCES public.student_posts(id) ON DELETE CASCADE,
  CONSTRAINT "student_post_reactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE
);

ALTER TABLE "public"."student_post_reactions"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX student_post_reactions_post_idx ON public.student_post_reactions USING btree (post_id, kind);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_post_reactions" TO "service_role";

REVOKE ALL ON TABLE "public"."student_post_reactions" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_post_reactions" TO "postgres";

REVOKE ALL ON TABLE "public"."student_post_reactions" FROM "anon", "authenticated";
