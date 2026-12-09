-- whole-pound shares: restaurant rounds up, driver rounds down, app takes the remainder
create or replace function calc_ledger(p_items jsonb, p_fee numeric default 0, p_c numeric default 0, p_r numeric default 0, p_d numeric default 0, p_round text default 'exact')
returns jsonb language sql immutable as $fn$
with it as (
  select coalesce(nullif(i->>'name',''),'') as nm,
         greatest(coalesce(nullif(i->>'qty','')::numeric,1),1) as qty,
         case when nullif(i->>'base','') is not null then (i->>'base')::numeric
              when coalesce(p_c,0) > 0 and nullif(i->>'price','') is not null then round((i->>'price')::numeric / (1 + p_c/100.0), 2)
              else coalesce(nullif(i->>'price','')::numeric,0) end as base
  from jsonb_array_elements(coalesce(p_items,'[]'::jsonb)) i
), l as (
  select nm, qty, base,
    case when coalesce(p_round,'exact')='pound_up' then ceil(base*(1+p_c/100.0)) else round(base*(1+p_c/100.0),2) end as cust
  from it
), t as (
  select coalesce(sum(base*qty),0) base_food, coalesce(sum(cust*qty),0) cust_food, coalesce(p_fee,0) fee from l
), u as (
  select t.base_food, t.cust_food, t.fee,
    case when coalesce(p_round,'exact')='pound_up' then ceil(t.cust_food + t.fee) else round(t.cust_food + t.fee,2) end as cust_total,
    case when coalesce(p_round,'exact')='pound_up' then ceil(t.base_food*(1-p_r/100.0)) else round(t.base_food*(1-p_r/100.0),2) end as rest_share,
    case when coalesce(p_round,'exact')='pound_up' then floor(t.fee*(1-p_d/100.0)) else round(t.fee*(1-p_d/100.0),2) end as driver_share
  from t
), v as (
  select u.*, u.cust_total - u.rest_share - u.driver_share as app_cut from u
)
select jsonb_build_object(
  'c',p_c,'r',p_r,'d',p_d,'round',coalesce(p_round,'exact'),
  'base_food', round(v.base_food,2),
  'cust_food', round(v.cust_food,2),
  'cust_cut', round(v.cust_food - v.base_food,2),
  'fee', round(v.fee,2),
  'cust_total', round(v.cust_total,2),
  'rest_cut', round(v.base_food - v.rest_share,2),
  'rest_share', round(v.rest_share,2),
  'driver_cut', round(v.fee - v.driver_share,2),
  'driver_share', round(v.driver_share,2),
  'app_cut', round(v.app_cut,2),
  'balance', round(v.cust_total - v.rest_share - v.driver_share - v.app_cut,2),
  'lines', coalesce((select jsonb_agg(jsonb_build_object('name',nm,'qty',qty,'base',round(base,2),'cust',round(cust,2),'line_base',round(base*qty,2),'line_cust',round(cust*qty,2)) order by nm) from l),'[]'::jsonb)
)
from v;
$fn$;

create or replace function orders_ledger() returns trigger language plpgsql security definer set search_path=public as $fn$
declare k jsonb; lg jsonb; bal numeric;
begin
  k := get_cuts(new.restaurant_id);
  lg := calc_ledger(new.items, coalesce(new.delivery_fee,0), (k->>'customer')::numeric,(k->>'restaurant')::numeric,(k->>'driver')::numeric, coalesce(k->>'round','exact'));
  if lg ? 'error' then raise exception 'ledger calc failed: %', lg->>'error'; end if;
  bal := round(coalesce((lg->>'cust_total')::numeric,0) - coalesce((lg->>'rest_share')::numeric,0) - coalesce((lg->>'driver_share')::numeric,0) - coalesce((lg->>'app_cut')::numeric,0), 2);
  if bal <> 0 then
    raise exception 'ledger does not balance: total % vs rest % + driver % + app % (diff %)',
      lg->>'cust_total', lg->>'rest_share', lg->>'driver_share', lg->>'app_cut', bal;
  end if;
  if coalesce(k->>'round','exact')='pound_up' and (
       (lg->>'cust_total')::numeric <> floor((lg->>'cust_total')::numeric)
    or (lg->>'rest_share')::numeric <> floor((lg->>'rest_share')::numeric)
    or (lg->>'driver_share')::numeric <> floor((lg->>'driver_share')::numeric)
    or (lg->>'app_cut')::numeric <> floor((lg->>'app_cut')::numeric)) then
    raise exception 'shares are not whole pounds: %', lg::text;
  end if;
  new.base_food := (lg->>'base_food')::numeric;
  new.cust_food := (lg->>'cust_food')::numeric;
  new.rest_share := (lg->>'rest_share')::numeric;
  new.rest_cut := (lg->>'rest_cut')::numeric;
  new.driver_share := (lg->>'driver_share')::numeric;
  new.driver_cut := (lg->>'driver_cut')::numeric;
  new.app_cut := (lg->>'app_cut')::numeric;
  new.ledger := lg;
  return new;
end $fn$;

create or replace function driver_set_fee(p_id bigint, p_fee numeric) returns jsonb language plpgsql security definer set search_path=public as $fn$
declare em text; b jsonb; o record;
begin
  em = lower(coalesce(auth.jwt()->>'email',''));
  if em='' then raise exception 'لازم تدخل بحسابك'; end if;
  select * into o from orders where id=p_id for update;
  if o.id is null then raise exception 'الأوردر مش موجود'; end if;
  if o.fee_locked then raise exception 'العميل أكد السعر، مينفعش يتغير'; end if;
  if o.status not in ('new','accepted','preparing','ready') then raise exception 'الأوردر مش مفتوح للتسعير دلوقتي'; end if;
  b := get_fee_cfg();
  if p_fee is null then raise exception 'اكتب السعر'; end if;
  if p_fee < (b->>'min')::numeric or p_fee > (b->>'max')::numeric then raise exception 'السعر لازم يكون بين % و% ج',(b->>'min'),(b->>'max'); end if;
  update orders set delivery_fee=p_fee, fee_quoted=true, fee_quoted_at=now(), fee_quoted_by=em, total=round(coalesce(cust_food,0)+p_fee,2) where id=p_id;
  update orders set total = coalesce((select (ledger->>'cust_total')::numeric from orders where id=p_id), total) where id=p_id;
  return jsonb_build_object('ok',true,'fee',p_fee,'total',(select total from orders where id=p_id));
end $fn$;

create or replace function statement_core(p_rest uuid, p_from date, p_to date) returns jsonb language sql security definer set search_path=public as $fn$
with o as (
  select id, (coalesce(delivered_at,created_at) at time zone 'Africa/Cairo') as at,
         coalesce(base_food,0) base_food, coalesce(cust_food,0) cust_food,
         coalesce(rest_share,0) rest_share, coalesce(commission,0) rest_cut,
         (commission_collection_id is not null) collected
  from orders
  where restaurant_id=p_rest and status='delivered'
    and coalesce(delivered_at,created_at) >= (p_from::timestamp at time zone 'Africa/Cairo')
    and coalesce(delivered_at,created_at) < ((p_to + 1)::timestamp at time zone 'Africa/Cairo')
)
select jsonb_build_object(
  'from',p_from,'to',p_to,
  'pct',coalesce((select nullif(value,'')::numeric from app_settings where key='cut_restaurant_pct'),0),
  'orders',coalesce((select jsonb_agg(jsonb_build_object('id',id,'at',at,'base',base_food,'cust',cust_food,'rest',rest_share,'cut',rest_cut,'collected',collected) order by at) from o),'[]'::jsonb),
  'count',(select count(*) from o),
  'base_total',(select round(coalesce(sum(base_food),0)) from o),
  'cust_total',(select round(coalesce(sum(cust_food),0)) from o),
  'rest_total',(select round(coalesce(sum(rest_share),0)) from o),
  'cut_total',(select round(coalesce(sum(rest_cut),0)) from o),
  'collected_total',(select round(coalesce(sum(rest_cut) filter (where collected),0)) from o),
  'outstanding',(select round(coalesce(sum(rest_cut) filter (where not collected),0)) from o)
);
$fn$;

create or replace function commission_summary(p_rest uuid) returns jsonb language sql security definer set search_path=public as $fn$
select jsonb_build_object(
  'amount',round(coalesce(sum(commission),0)),
  'orders',count(*),
  'cycle_start',min(commission_at),
  'due_at',min(commission_at)+make_interval(days=>(select cycle_days from commission_cfg where id=1)),
  'per_order',case when count(*)>0 then round(coalesce(sum(commission),0)/count(*)) else 0 end,
  'pct',coalesce((select nullif(value,'')::numeric from app_settings where key='cut_restaurant_pct'),0),
  'sales',round(coalesce(sum(rest_share),0)),
  'base',round(coalesce(sum(base_food),0)),
  'due',coalesce(now()>=min(commission_at)+make_interval(days=>(select cycle_days from commission_cfg where id=1)),false)
) from orders where restaurant_id=p_rest and commission>0 and commission_collection_id is null;
$fn$;
