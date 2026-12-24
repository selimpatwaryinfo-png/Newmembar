-- ৬) "সমস্যা/দাবি জানান" ফর্মে ছবি পাঠানোর জন্য। 05_forms.sql চালানোর পরে এটা চালান।

alter table public.requests add column if not exists photos text[];
alter table public.requests drop constraint if exists requests_photos_max;
alter table public.requests add constraint requests_photos_max check (photos is null or array_length(photos, 1) <= 3);

-- প্রাইভেট বাকেট: সবাই ছবি আপলোড করতে পারবে, কিন্তু শুধু অ্যাডমিন দেখতে পারবে
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('requests', 'requests', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "request photos upload" on storage.objects;
create policy "request photos upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'requests');
drop policy if exists "request photos admin read" on storage.objects;
create policy "request photos admin read" on storage.objects for select to authenticated
  using (bucket_id = 'requests' and public.is_admin());
drop policy if exists "request photos admin delete" on storage.objects;
create policy "request photos admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'requests' and public.is_admin());
