create or replace function orders_pricing_sweep() returns int language plpgsql security definer set search_path=public as $fn$
declare n int;
begin
  with u as (
    update orders set fee_locked=true, pricing_until=null
    where coalesce(fee_locked,false)=false and coalesce(fee_quoted,false)=true
      and pricing_until is not null and pricing_until < now()
      and status in ('new','pricing','accepted','preparing','ready')
    returning 1
  ) select count(*) into n from u;
  return n;
end $fn$;
select 1 as ok;
