-- Run once in Supabase > SQL Editor.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text not null, category text not null,
  tech text[] not null default '{}',
  image_url text default '', image_path text default '',
  file_url text default '', file_path text default '', file_name text default '',
  github_url text default '' check (github_url = '' or github_url like 'https://%'),
  live_url text default '' check (live_url = '' or live_url like 'https://%'),
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
create policy "public read" on public.projects for select using (true);
create policy "owner write" on public.projects for all to authenticated
  using ((auth.jwt()->>'email') = 'rohansalman298@gmail.com')
  with check ((auth.jwt()->>'email') = 'rohansalman298@gmail.com');

insert into storage.buckets (id, name, public, file_size_limit) values ('projects','projects',true,52428800);
create policy "owner files" on storage.objects for all to authenticated
  using (bucket_id = 'projects' and (auth.jwt()->>'email') = 'rohansalman298@gmail.com')
  with check (bucket_id = 'projects' and (auth.jwt()->>'email') = 'rohansalman298@gmail.com');

insert into public.projects (title, description, category, tech, image_url, github_url, live_url) values
('MATHVERSE','An interactive website for exploring mathematics, with topic pages, a lab and quizzes.','Programming',
 '{React,JavaScript,Plotly.js,MathJax}','images/mathverse.svg',
 'https://github.com/salmanrohan-mathdu/mathverse','https://salmanrohan-mathdu.github.io/mathverse/');
