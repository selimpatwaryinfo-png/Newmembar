-- ৯) আগে থেকে চালু সাইটে একাধিক ভোটার এলাকা রাখার জন্য: একবার SQL Editor-এ চালান।
-- নতুন সাইটে 01 আর 08 চালালে এটা লাগবে না।
begin;
alter table public.voters add column if not exists area text not null default '';
alter table public.voters add column if not exists area_no text not null default '';
alter table public.voters drop constraint if exists voters_gender_sl_num_key;
alter table public.voters drop constraint if exists voters_area_gender_sl_key;
alter table public.voters add constraint voters_area_gender_sl_key unique (area_no, gender, sl_num);

drop function if exists public.search_voters(text, date, text);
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

drop function if exists public.admin_slip_voters(text);
create or replace function public.admin_slip_voters(p_gender text)
returns table (sl text, sl_num int, name text, voter_no text, father text, mother text, dob date, address text, area text, area_no text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select v.sl, v.sl_num, v.name, v.voter_no, v.father, v.mother, v.dob, v.address, v.area, v.area_no
    from public.voters v
    where v.gender = p_gender and v.status = 'active'
    order by v.area_no, v.sl_num;
end $$;
revoke all on function public.admin_slip_voters(text) from public, anon;
grant execute on function public.admin_slip_voters(text) to authenticated;
commit;
