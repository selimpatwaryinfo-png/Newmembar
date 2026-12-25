-- ৮) এডমিন প্যানেল থেকে সব ভোটারের স্লিপ PDF: এটা একবার SQL Editor-এ চালান।
-- শুধু admins তালিকার ইমেইল দিয়ে লগইন করলেই পুরো তালিকা পাওয়া যাবে; সাধারণ ভিজিটর পাবে না।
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
