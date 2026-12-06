create table public.pilot_shake_options (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  price integer not null check (price between 1 and 999999)
);
create unique index pilot_shake_options_unique_name on public.pilot_shake_options (lower(name));
alter table public.pilot_shake_options enable row level security;
revoke all on public.pilot_shake_options from public, anon, authenticated;
grant select on public.pilot_shake_options to anon, authenticated;
create policy pilot_shake_options_read on public.pilot_shake_options for select to anon, authenticated using (true);

alter table public.pilot_orders add column shake_name text;

create function public.save_pilot_shake_option(option_id uuid, option_name text, option_price integer)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if public.has_role(auth.uid(), 'admin') is distinct from true then
    raise exception 'Admin access required';
  end if;
  if option_id is null then
    insert into public.pilot_shake_options (name, price) values (btrim(option_name), option_price);
  else
    update public.pilot_shake_options set name = btrim(option_name), price = option_price where id = option_id;
    if not found then raise exception 'Shake option no longer exists'; end if;
  end if;
end;
$$;

create function public.place_pilot_shake_order(
  option_id uuid, shown_name text, shown_price integer, client_request_id uuid
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  buyer uuid := auth.uid();
  ordering_open boolean;
  offer public.pilot_shake_options;
  order_id uuid;
begin
  if buyer is null then raise exception 'Sign in to order'; end if;
  select accepting_orders into strict ordering_open from public.pilot_catalog where id for update;
  select id into order_id from public.pilot_orders
    where customer_id = buyer and request_id = client_request_id;
  if found then return order_id; end if;
  if not ordering_open then raise exception 'Pilot orders are paused'; end if;
  select * into offer from public.pilot_shake_options where id = option_id for share;
  if not found or shown_price is distinct from offer.price or shown_name is distinct from offer.name then
    raise exception 'The shake option changed. Review the current selection.';
  end if;
  insert into public.pilot_orders (customer_id, request_id, plan, price, shake_name)
    values (buyer, client_request_id, 'one-time', offer.price, offer.name)
    returning id into order_id;
  return order_id;
end;
$$;

revoke all on function public.save_pilot_shake_option(uuid, text, integer),
  public.place_pilot_shake_order(uuid, text, integer, uuid) from public, anon, authenticated;
grant execute on function public.save_pilot_shake_option(uuid, text, integer),
  public.place_pilot_shake_order(uuid, text, integer, uuid) to authenticated;
