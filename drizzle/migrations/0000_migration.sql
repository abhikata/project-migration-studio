create table public.consents (
  user_id uuid primary key,
  terms_version text not null,
  accepted_at timestamptz not null default now()
);
grant select, insert on public.consents to authenticated;
grant all on public.consents to service_role;
alter table public.consents enable row level security;
create policy "own consent read" on public.consents for select to authenticated using (auth.uid() = user_id);
create policy "own consent insert" on public.consents for insert to authenticated with check (auth.uid() = user_id);

create table public.user_data (
  user_id uuid not null,
  kind text not null,
  data jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);
grant select, insert, update, delete on public.user_data to authenticated;
grant all on public.user_data to service_role;
alter table public.user_data enable row level security;
create policy "own data" on public.user_data for all to authenticated
  using (auth.uid() = user_id and exists (select 1 from public.consents c where c.user_id = auth.uid()))
  with check (auth.uid() = user_id and exists (select 1 from public.consents c where c.user_id = auth.uid()));