-- driver can quote the delivery fee after he accepts the order from the alert.
-- before this, driver_accept moves the order to 'assigned' and driver_set_fee
-- only allowed new/accepted/preparing/ready, so the alert's "موافق" button left
-- the order unpriced forever (order #368 was delivered with a 0 fee).
-- only the driver holding the order may quote it, and the customer still locks it.

create or replace function driver_set_fee(p_id bigint, p_fee numeric) returns jsonb language plpgsql security definer set search_path=public as $fn$
declare em text; b jsonb; o record;
begin
  em = lower(coalesce(auth.jwt()->>'email',''));
  if em='' then raise exception 'لازم تدخل بحسابك'; end if;
  select * into o from orders where id=p_id for update;
  if o.id is null then raise exception 'الأوردر مش موجود'; end if;
  if o.fee_locked then raise exception 'العميل أكد السعر، مينفعش يتغير'; end if;
  if o.status not in ('new','accepted','preparing','ready','assigned') then raise exception 'الأوردر مش مفتوح للتسعير دلوقتي'; end if;
  if o.driver_email is not null and lower(o.driver_email) <> em then raise exception 'الأوردر ده مع مندوب تاني'; end if;
  b := get_fee_cfg();
  if p_fee is null then raise exception 'اكتب السعر'; end if;
  if p_fee < (b->>'min')::numeric or p_fee > (b->>'max')::numeric then raise exception 'السعر لازم يكون بين % و% ج',(b->>'min'),(b->>'max'); end if;
  update orders set delivery_fee=p_fee, fee_quoted=true, fee_quoted_at=now(), fee_quoted_by=em, total=round(coalesce(cust_food,0)+p_fee,2) where id=p_id;
  update orders set total = coalesce((select (ledger->>'cust_total')::numeric from orders where id=p_id), total) where id=p_id;
  return jsonb_build_object('ok',true,'fee',p_fee,'total',(select total from orders where id=p_id));
end $fn$;
