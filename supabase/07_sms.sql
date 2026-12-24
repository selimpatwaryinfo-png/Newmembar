-- ভোটার স্লিপ SMS: অপব্যবহার ঠেকাতে লগ আর সীমা
-- Supabase > SQL Editor-এ একবার চালান। শেষে যে secret দেখাবে, সেটা Vercel-এ SMS_LOG_SECRET হিসেবে দিন।

create table if not exists public.sms_config (
  id int primary key default 1 check (id = 1),
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into public.sms_config (id) values (1) on conflict do nothing;
alter table public.sms_config enable row level security;
revoke all on public.sms_config from anon, authenticated;

create table if not exists public.sms_log (
  id bigserial primary key,
  phone text not null,
  ip text,
  voter_no text,
  created_at timestamptz not null default now()
);
create index if not exists sms_log_phone_idx on public.sms_log (phone, created_at);
create index if not exists sms_log_ip_idx on public.sms_log (ip, created_at);
alter table public.sms_log enable row level security;
revoke all on public.sms_log from anon, authenticated;
-- অ্যাডমিন লগ দেখতে পারবে
drop policy if exists "sms log admin read" on public.sms_log;
create policy "sms log admin read" on public.sms_log for select to authenticated using (public.is_admin());
grant select on public.sms_log to authenticated;

-- সার্ভার (Vercel) থেকে ডাকা হয়: secret মিললে আর সীমার মধ্যে থাকলে লগ করে 'ok' দেয়
create or replace function public.sms_reserve(p_secret text, p_phone text, p_ip text, p_voter_no text, p_daily int)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka';
begin
  if p_secret is null or p_secret <> (select secret from public.sms_config where id = 1) then
    return 'forbidden';
  end if;
  if (select count(*) from public.sms_log where phone = p_phone and created_at >= v_today) >= 2 then
    return 'phone_limit';
  end if;
  if (select count(*) from public.sms_log where ip = p_ip and created_at >= v_today) >= 10 then
    return 'ip_limit';
  end if;
  if (select count(*) from public.sms_log where created_at >= v_today) >= greatest(coalesce(p_daily, 300), 0) then
    return 'daily_limit';
  end if;
  insert into public.sms_log (phone, ip, voter_no) values (p_phone, p_ip, p_voter_no);
  return 'ok';
end $$;
revoke all on function public.sms_reserve(text, text, text, text, int) from public;
grant execute on function public.sms_reserve(text, text, text, text, int) to anon, authenticated;

-- এই লাইনের ফলাফলের secret কপি করে Vercel-এ SMS_LOG_SECRET নামে দিন
select secret as "SMS_LOG_SECRET (Vercel-এ দিন)" from public.sms_config where id = 1;
