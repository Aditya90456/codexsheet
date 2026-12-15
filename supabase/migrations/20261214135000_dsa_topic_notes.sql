create table if not exists public.dsa_topic_notes (
  user_id text not null,
  topic_slug text not null check (char_length(topic_slug) between 1 and 100),
  content text not null default '' check (char_length(content) <= 100000),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_slug)
);

alter table public.dsa_topic_notes enable row level security;

drop policy if exists "Users manage their own DSA topic notes" on public.dsa_topic_notes;
create policy "Users manage their own DSA topic notes"
  on public.dsa_topic_notes for all
  to authenticated
  using (
    (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and (select auth.jwt() ->> 'sub') = user_id
  )
  with check (
    (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and (select auth.jwt() ->> 'sub') = user_id
  );

grant select, insert, update, delete on public.dsa_topic_notes to authenticated;
