-- no provisional delivery fee: the fee is null until a driver quotes it, and the money ledger is only built then
create or replace function orders_fee_guard() returns trigger language plpgsql security definer set search_path=public as $fn$
declare b jsonb;
begin
  if new.fee_quoted is distinct from true then
    new.delivery_fee := null;
    return new;
  end if;
  b := get_fee_cfg();
  if new.delivery_fee is null or new.delivery_fee < (b->>'min')::numeric or new.delivery_fee > (b->>'max')::numeric then
    raise exception 'سعر التوصيل لازم يكون بين % و% ج',(b->>'min'),(b->>'max');
  end if;
  return new;
end $fn$;

create or replace function orders_ledger() returns trigger language plpgsql security definer set search_path=public as $fn$
declare k jsonb; lg jsonb; bal numeric;
begin
  k := get_cuts(new.restaurant_id);
  if coalesce(new.fee_quoted,false) is not true then
    lg := calc_ledger(new.items, 0, (k->>'customer')::numeric,(k->>'restaurant')::numeric,(k->>'driver')::numeric, coalesce(k->>'round','exact'));
    new.base_food := (lg->>'base_food')::numeric;
    new.cust_food := (lg->>'cust_food')::numeric;
    new.rest_share := (lg->>'rest_share')::numeric;
    new.rest_cut := (lg->>'rest_cut')::numeric;
    new.driver_share := null;
    new.driver_cut := null;
    new.app_cut := null;
    new.ledger := lg || jsonb_build_object('pending',true,'fee',null,'cust_total',null,'driver_share',null,'driver_cut',null,'app_cut',null,'balance',null);
    return new;
  end if;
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
  new.ledger := lg || jsonb_build_object('pending',false);
  return new;
end $fn$;
