-- 2026-12-07
-- 1) rest_claim(): يربط حساب المطعم بمطعمه الموجود لو الحساب مالوش صف في members.
--    بيحل مشكلة: صاحب مطعم قديم بيدخل بالرقم وكلمة السر وبيطلع له شاشة «سجّل مطعمك» بدل لوحته.
--    بيتنادى من restaurant.html قبل شاشة التسجيل.
-- 2) orders_tg_notify(): إضافة العنوان والموبايل واسم العميل ووقت الاستلام لرسالة تيليجرام.
--    التعديل اتنفذ على الدالة الموجودة (استبدال مقطع الرسالة بس)، والباقي زي ما هو.

create or replace function public.rest_claim() returns uuid
language plpgsql security definer set search_path=public as $f$
declare em text; rid uuid;
begin
  em = lower(coalesce(auth.jwt()->>'email',''));
  if em = '' then return null; end if;
  if exists(select 1 from members where lower(email)=em) then return null; end if;
  select id into rid from restaurants where split_part(em,'@',1) = any(phones) limit 1;
  if rid is null then return null; end if;
  insert into members(email,role,restaurant_id) values(em,'restaurant',rid);
  return rid;
end $f$;

-- orders_tg_notify: المقطع اللي اتغير جوه فرع «أوردر جديد»
--   قبل:
--     ... || E'\nالإجمالي: ' || new.total || ' ج' || E'\n' || case when hasm ...
--   بعد:
--     ... || E'\nالإجمالي: ' || new.total || ' ج'
--         || E'\nالعنوان: ' || coalesce(new.address,'') || coalesce(' - ' || nullif(new.area,''),'')
--         || E'\nالموبايل: ' || coalesce(new.customer_phone,'')
--         || E'\nالاسم: ' || coalesce(new.customer_name,'')
--         || E'\nوقت الاستلام: ' || coalesce(to_char(new.scheduled_for,'DD/MM HH24:MI'),'أقرب وقت')
--         || E'\n' || case when hasm ...
