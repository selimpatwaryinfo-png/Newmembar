-- ৫) স্বেচ্ছাসেবক আর সমস্যা/দাবি জানানোর ফর্ম। 03_admin.sql চালানোর পরে এটা চালান।

create table if not exists public.volunteers (
  id bigserial primary key,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  phone text not null check (char_length(phone) between 6 and 20),
  area text check (char_length(area) <= 120),
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create table if not exists public.requests (
  id bigserial primary key,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  phone text check (char_length(phone) <= 20),
  area text check (char_length(area) <= 120),
  message text not null check (char_length(btrim(message)) between 5 and 1000),
  created_at timestamptz not null default now()
);

alter table public.volunteers enable row level security;
alter table public.requests enable row level security;

-- সবাই ফর্ম জমা দিতে পারবে, কিন্তু শুধু অ্যাডমিন দেখতে/মুছতে পারবে
drop policy if exists "volunteers insert" on public.volunteers;
create policy "volunteers insert" on public.volunteers for insert to anon, authenticated with check (true);
drop policy if exists "volunteers admin read" on public.volunteers;
create policy "volunteers admin read" on public.volunteers for select to authenticated using (public.is_admin());
drop policy if exists "volunteers admin delete" on public.volunteers;
create policy "volunteers admin delete" on public.volunteers for delete to authenticated using (public.is_admin());

drop policy if exists "requests insert" on public.requests;
create policy "requests insert" on public.requests for insert to anon, authenticated with check (true);
drop policy if exists "requests admin read" on public.requests;
create policy "requests admin read" on public.requests for select to authenticated using (public.is_admin());
drop policy if exists "requests admin delete" on public.requests;
create policy "requests admin delete" on public.requests for delete to authenticated using (public.is_admin());

grant insert on public.volunteers, public.requests to anon, authenticated;
grant select, delete on public.volunteers, public.requests to authenticated;
grant usage on sequence public.volunteers_id_seq, public.requests_id_seq to anon, authenticated;
