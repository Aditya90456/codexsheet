create table if not exists public.live_code_workspaces (
  user_id text primary key,
  files jsonb not null default '{}'::jsonb,
  folders jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint live_code_workspaces_user_id_check check (char_length(user_id) between 1 and 120),
  constraint live_code_workspaces_files_check check (jsonb_typeof(files) = 'object'),
  constraint live_code_workspaces_folders_check check (jsonb_typeof(folders) = 'array')
);

alter table public.live_code_workspaces enable row level security;
grant select, insert, update, delete on public.live_code_workspaces to authenticated;

create policy "Users can manage their live code workspace"
  on public.live_code_workspaces
  for all
  to authenticated
  using (user_id = coalesce(auth.jwt() ->> 'sub', ''))
  with check (user_id = coalesce(auth.jwt() ->> 'sub', ''));
