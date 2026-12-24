-- ৩) অ্যাডমিন প্যানেলের জন্য: 01 আর 02 চালানোর পরে এটা চালান।
-- !!! নিচের শেষ লাইনে YOUR_EMAIL@gmail.com মুছে নিজের এডমিন ইমেইল বসিয়ে দিন (ছোট হাতের অক্ষরে) !!!

-- সাইটের সেটিংস (একটাই সারি)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- কারা অ্যাডমিন (ইমেইল দিয়ে)
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.site_settings enable row level security;
drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "settings admin update" on public.site_settings;
create policy "settings admin update" on public.site_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

-- ছবি রাখার পাবলিক বাকেট
insert into storage.buckets (id, name, public) values ('site', 'site', true)
  on conflict (id) do update set public = true;

drop policy if exists "site images admin insert" on storage.objects;
create policy "site images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'site' and public.is_admin());
drop policy if exists "site images admin update" on storage.objects;
create policy "site images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'site' and public.is_admin());
drop policy if exists "site images admin delete" on storage.objects;
create policy "site images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site' and public.is_admin());

-- অ্যাডমিন হিসেবে নিজের ইমেইল যোগ করুন (Authentication > Users-এ এই ইমেইলেই ইউজার বানাবেন)
insert into public.admins (email) values ('YOUR_EMAIL@gmail.com') on conflict do nothing;
