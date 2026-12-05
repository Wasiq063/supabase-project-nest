create table public.pilot_catalog (
  id boolean primary key default true check (id),
  shake_price integer not null check (shake_price between 1 and 999999),
  weekly_price integer check (weekly_price between 1 and 999999),
  weekly_terms text check (char_length(btrim(weekly_terms)) between 1 and 300),
  accepting_orders boolean not null default false,
  check ((weekly_price is null) = (weekly_terms is null))
);
insert into public.pilot_catalog (shake_price) values (300);

create table public.pilot_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  plan text not null check (plan in ('one-time', 'weekly')),
  price integer not null check (price between 1 and 999999),
  weekly_terms text,
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (customer_id, request_id)
);
create index pilot_orders_customer_date on public.pilot_orders (customer_id, created_at desc);

alter table public.pilot_catalog enable row level security;
alter table public.pilot_orders enable row level security;
revoke all on public.pilot_catalog, public.pilot_orders from public, anon, authenticated;
grant select on public.pilot_catalog to anon, authenticated;
grant select on public.pilot_orders to authenticated;
create policy pilot_catalog_read on public.pilot_catalog for select to anon, authenticated using (true);
create policy pilot_orders_read on public.pilot_orders for select to authenticated using (
  customer_id = (select auth.uid()) or (select public.has_role(auth.uid(), 'admin'))
);

create function public.save_pilot_catalog(
  single_price integer, plan_price integer, plan_terms text, is_open boolean
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.has_role(auth.uid(), 'admin') is distinct from true then
    raise exception 'Admin access required';
  end if;
  update public.pilot_catalog set shake_price = single_price, weekly_price = plan_price,
    weekly_terms = nullif(btrim(plan_terms), ''), accepting_orders = is_open
  where id;
end;
$$;

create function public.place_pilot_order(
  selected_plan text, shown_price integer, shown_terms text, client_request_id uuid
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  buyer uuid := auth.uid();
  offer public.pilot_catalog;
  current_price integer;
  current_terms text;
  order_id uuid;
begin
  if buyer is null then raise exception 'Sign in to order'; end if;
  if selected_plan is null or selected_plan not in ('one-time', 'weekly') then
    raise exception 'Choose a valid plan';
  end if;
  -- Serialize with price changes and other submissions before checking retry identity.
  select * into strict offer from public.pilot_catalog where id for update;
  select id into order_id from public.pilot_orders
    where customer_id = buyer and request_id = client_request_id;
  if found then return order_id; end if;
  if not offer.accepting_orders then raise exception 'Pilot orders are paused'; end if;
  if selected_plan = 'one-time' then
    current_price := offer.shake_price;
  else
    current_price := offer.weekly_price;
    current_terms := offer.weekly_terms;
  end if;
  if current_price is null then raise exception 'This plan is unavailable'; end if;
  if shown_price is distinct from current_price or shown_terms is distinct from current_terms then
    raise exception 'The offer changed. Review the latest price and terms.';
  end if;
  insert into public.pilot_orders (customer_id, request_id, plan, price, weekly_terms)
    values (buyer, client_request_id, selected_plan, current_price, current_terms)
    returning id into order_id;
  return order_id;
end;
$$;

create function public.update_pilot_order_status(order_id uuid, old_status text, new_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.has_role(auth.uid(), 'admin') is distinct from true then
    raise exception 'Admin access required';
  end if;
  if not coalesce(
    (old_status = 'placed' and new_status in ('confirmed', 'cancelled')) or
    (old_status = 'confirmed' and new_status in ('completed', 'cancelled')),
    false
  ) then raise exception 'Invalid status change'; end if;
  update public.pilot_orders set status = new_status where id = order_id and status = old_status;
  if not found then raise exception 'The order changed. Refresh and try again.'; end if;
end;
$$;

revoke all on function public.save_pilot_catalog(integer, integer, text, boolean),
  public.place_pilot_order(text, integer, text, uuid),
  public.update_pilot_order_status(uuid, text, text) from public, anon, authenticated;
grant execute on function public.save_pilot_catalog(integer, integer, text, boolean),
  public.place_pilot_order(text, integer, text, uuid),
  public.update_pilot_order_status(uuid, text, text) to authenticated;
