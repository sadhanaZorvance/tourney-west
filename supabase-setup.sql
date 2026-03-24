-- Run in Supabase → SQL Editor → New query

create table if not exists tournament_state (
  id          text primary key,
  state       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz default now()
);

insert into tournament_state (id, state)
values ('westend_main', '{}'::jsonb)
on conflict (id) do nothing;

alter table tournament_state enable row level security;

create policy "Public read"  on tournament_state for select using (true);
create policy "Public write" on tournament_state for all    using (true) with check (true);

alter publication supabase_realtime add table tournament_state;
