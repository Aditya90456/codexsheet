CREATE TABLE "public"."student_dm_reads" (
  "chat_id"      bigint                   NOT NULL,
  "user_id"      text                     NOT NULL,
  "last_read_id" bigint                   NOT NULL DEFAULT 0,
  "updated_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "student_dm_reads_chat_id_fkey" FOREIGN KEY (chat_id) REFERENCES public.student_chats(id) ON DELETE CASCADE,
  CONSTRAINT "student_dm_reads_pkey" PRIMARY KEY (chat_id, user_id)
);

ALTER TABLE "public"."student_dm_reads"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_dm_reads" TO "service_role";

REVOKE ALL ON TABLE "public"."student_dm_reads" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."student_dm_reads" TO "postgres";

REVOKE ALL ON TABLE "public"."student_dm_reads" FROM "anon", "authenticated";
