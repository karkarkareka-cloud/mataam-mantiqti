-- 2026-12-21: التوصيل الذاتي
-- المشكلة: المطعم اللي بيوصّل بنفسه لو دوس "جاهز للاستلام" بعدين، مفيش طريقة يعلّم إنه خرج للتوصيل
-- (rest_set_status كانت بتسمح بـ on_way من حالة accepted بس)، فالطلب يفضل "جاهز" للأبد.
-- الحل: on_way مسموح كمان من preparing و ready لما يكون self_delivery.
CREATE OR REPLACE FUNCTION public.rest_set_status(p_id bigint, p_status text, p_prep integer DEFAULT NULL::integer, p_reason text DEFAULT NULL::text, p_self boolean DEFAULT NULL::boolean)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare o orders; begin
  select * into o from orders where id=p_id;
  if not found or o.restaurant_id not in (select member_rests()) then raise exception 'not allowed'; end if;
  if not (
    (o.status='new' and p_status in ('accepted','rejected'))
    or (o.status='accepted' and p_status in ('preparing','ready'))
    or (o.status='accepted' and p_status='accepted' and p_self is not null)
    or (o.status='preparing' and p_status='ready')
    or (o.status in ('accepted','preparing','ready') and p_status='on_way' and coalesce(o.self_delivery,false))
    or (o.status='on_way' and p_status='delivered' and coalesce(o.self_delivery,false) and o.driver_email is null)
    or (o.source='restaurant' and o.status='ready' and o.driver_email is null and p_status='cancelled')
  ) then raise exception 'bad transition'; end if;
  update orders set status=p_status,
    prep_minutes=coalesce(p_prep,prep_minutes),
    reject_reason=case when p_status='rejected' then p_reason else reject_reason end,
    accepted_at=case when p_status='accepted' then now() else accepted_at end,
    on_way_at=case when p_status='on_way' then now() else on_way_at end,
    delivered_at=case when p_status='delivered' then now() else delivered_at end,
    cash_received=case when p_status='delivered' and coalesce(o.self_delivery,false) then coalesce(o.cash_received,o.total) else cash_received end,
    self_delivery=coalesce(p_self,self_delivery)
   where id=p_id;
end$function$;
