-- 2027-01-02: سقف التوصيل برّه المنطقة ٤٥ جنيه، والمندوب بيسعّر بسقف المنطقة
-- كريم: المندوب هو اللي بيحدد سعر التوصيل، جوّه المنطقة لحد ٢٥ وبرّاها لحد ٤٥.
-- كان: cap_cross = 40، وdriver_set_fee بيستخدم سقف ثابت واحد (max = 25) لكل الأوردرات.
-- الملف ده بيستبدل 2027-01-01-driver-fee-locks-on-quote.sql (بيحتوي نفس قفل السعر الأوتوماتيك).

select set_fee_caps(25, 45);

create or replace function driver_set_fee(p_id bigint, p_fee numeric) returns jsonb
language plpgsql security definer set search_path=public as $fn$
declare em text; b jsonb; o record; cap numeric; mn numeric; tier text;
begin
  em := lower(coalesce(auth.jwt()->>'email',''));
  if em='' then raise exception 'لازم تدخل بحسابك'; end if;

  select o2.*, coalesce(r.area,'') as rest_area
    into o
    from orders o2
    left join restaurants r on r.id = o2.restaurant_id
   where o2.id = p_id
     for update of o2;
  if o.id is null then raise exception 'الأوردر مش موجود'; end if;
  if o.fee_locked then raise exception 'سعر التوصيل مقفول، مينفعش يتغير'; end if;
  if o.status not in ('new','accepted','preparing','ready','assigned') then
    raise exception 'الأوردر مش مفتوح للتسعير دلوقتي';
  end if;
  if o.driver_email is not null and lower(o.driver_email) <> em then
    raise exception 'الأوردر ده مع مندوب تاني';
  end if;

  b  := get_fee_cfg();
  mn := (b->>'min')::numeric;
  tier := case when coalesce(o.area,'') = coalesce(o.rest_area,'') then 'same' else 'cross' end;
  cap  := case when tier = 'same'
               then coalesce((b->>'cap_same')::numeric, 25)
               else coalesce((b->>'cap_cross')::numeric, 45) end;

  if p_fee is null then raise exception 'اكتب السعر'; end if;
  if p_fee < mn or p_fee > cap then
    raise exception 'السعر لازم يكون بين % و% ج %', mn, cap,
      case when tier = 'same' then '(جوّه المنطقة)' else '(برّا المنطقة)' end;
  end if;

  update orders
     set delivery_fee = p_fee,
         fee_quoted   = true,
         fee_quoted_at = now(),
         fee_quoted_by = em,
         fee_locked   = true,
         total        = round(coalesce(cust_food,0) + p_fee, 2)
   where id = p_id;
  update orders set total = coalesce((select (ledger->>'cust_total')::numeric from orders where id=p_id), total) where id=p_id;

  return jsonb_build_object('ok',true,'fee',p_fee,'locked',true,'tier',tier,'cap',cap,
                            'total',(select total from orders where id=p_id));
end $fn$;
