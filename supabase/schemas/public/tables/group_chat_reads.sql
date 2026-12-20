CREATE TABLE "public"."group_chat_reads" (
  "message_id" bigint                   NOT NULL,
  "user_id"    text                     NOT NULL,
  "read_at"    timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "group_chat_reads_message_id_fkey" FOREIGN KEY (message_id) REFERENCES public.group_chat_messages(id) ON DELETE CASCADE,
  CONSTRAINT "group_chat_reads_pkey" PRIMARY KEY (message_id, user_id)
);

ALTER TABLE "public"."group_chat_reads"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can read group chat receipts" ON "public"."group_chat_reads"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE POLICY "Users can create their own group chat receipts" ON "public"."group_chat_reads"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((auth.jwt() ->> 'sub'::text) = user_id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."group_chat_reads" TO "anon", "authenticated";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."group_chat_reads" TO "service_role";

REVOKE ALL ON TABLE "public"."group_chat_reads" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."group_chat_reads" TO "postgres";
