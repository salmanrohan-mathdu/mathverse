-- Run after supabase-setup.sql.
create table public.items (id uuid primary key default gen_random_uuid(), kind text not null, data jsonb not null, created_at timestamptz not null default now());
alter table public.items enable row level security;
grant select on public.items to anon, authenticated;
grant insert, update, delete on public.items to authenticated;
create policy "public read" on public.items for select using (true);
create policy "owner write" on public.items for all to authenticated
  using ((auth.jwt()->>'email') = 'rohansalman298@gmail.com')
  with check ((auth.jwt()->>'email') = 'rohansalman298@gmail.com');
