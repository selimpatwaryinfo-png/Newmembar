-- ১) এই ফাইলটা Supabase > SQL Editor-এ চালান (একবারই)
create extension if not exists pg_trgm;

create table if not exists public.voters (
  id          bigserial primary key,
  gender      text not null check (gender in ('male','female')),
  sl          text not null,              -- সিরিয়াল (বাংলা অংক)
  sl_num      int  not null,              -- সিরিয়াল (সংখ্যা)
  status      text not null default 'active' check (status in ('active','migrated')),
  name        text not null default '',
  voter_no    text,                       -- বাংলা অংক
  voter_no_en text,                       -- ইংরেজি অংক (সার্চের জন্য)
  father      text,
  mother      text,
  occupation  text,
  dob         date,
  address     text,
  page        int,
  area        text not null default '',    -- ভোটার এলাকার নাম
  area_no     text not null default '',    -- ভোটার এলাকার নম্বর (বাংলা অংক)
  constraint voters_area_gender_sl_key unique (area_no, gender, sl_num)
);

create index if not exists voters_name_trgm on public.voters using gin (name gin_trgm_ops);
create index if not exists voters_dob_idx on public.voters (dob);
create index if not exists voters_voter_no_idx on public.voters (voter_no_en);

-- RLS চালু, কোনো policy নেই: anon key দিয়ে কেউ সরাসরি টেবিল পড়তে পারবে না।
alter table public.voters enable row level security;
revoke all on public.voters from anon, authenticated;

-- বাংলা অংক -> ইংরেজি অংক
create or replace function public.bn_digits_to_en(t text) returns text
language sql immutable as $$
  select translate(coalesce(t,''), '০১২৩৪৫৬৭৮৯', '0123456789')
$$;

-- সার্চ ফাংশন: শুধু এটাই পাবলিক। সর্বোচ্চ ১০টা ফল দেয়, পুরো তালিকা ব্রাউজ করা যায় না।
-- নাম কমপক্ষে ২ অক্ষর, অথবা জন্মতারিখ, অথবা পুরো ভোটার নম্বর লাগবে।
create or replace function public.search_voters(
  p_name text default null,
  p_dob date default null,
  p_voter_no text default null
)
returns table (
  gender text, sl text, status text, name text, voter_no text,
  father text, mother text, dob date, address text, area text, area_no text
)
language plpgsql stable security definer set search_path = public as $$
declare
  v_name text := nullif(btrim(coalesce(p_name,'')), '');
  v_no   text := nullif(regexp_replace(public.bn_digits_to_en(p_voter_no), '\D', '', 'g'), '');
begin
  if v_name is not null and char_length(v_name) < 2 then v_name := null; end if;
  if v_no is not null and char_length(v_no) < 10 then v_no := null; end if;
  if v_name is null and p_dob is null and v_no is null then
    return;
  end if;
  -- শুধু জন্মতারিখ দিলে অনেকে চলে আসতে পারে, তাই তখনো ১০টার বেশি দেয় না
  return query
    select v.gender, v.sl, v.status, v.name, v.voter_no, v.father, v.mother, v.dob, v.address, v.area, v.area_no
    from public.voters v
    where v.status = 'active'
      and (v_name is null or v.name ilike '%' || v_name || '%')
      and (p_dob is null or v.dob = p_dob)
      and (v_no is null or v.voter_no_en = v_no)
    order by v.gender, v.area_no, v.sl_num
    limit 10;
end $$;

revoke all on function public.search_voters(text, date, text) from public;
grant execute on function public.search_voters(text, date, text) to anon, authenticated;

-- পরিসংখ্যান (শুধু সংখ্যা, কারো তথ্য না)
create or replace function public.voter_stats()
returns table (gender text, total bigint)
language sql stable security definer set search_path = public as $$
  select gender, count(*) from public.voters where status = 'active' group by gender
$$;
grant execute on function public.voter_stats() to anon, authenticated;
