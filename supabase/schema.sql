-- Shinku database for Supabase.
-- Supabase dashboard, SQL Editor, paste this whole file, press Run. Running it again keeps your data.
--
-- Security model: the website cannot read or write any table directly. Every table has row level
-- security with no policies, and table privileges are removed. All access goes through the
-- functions below, which check who is calling and work out prices on the server.

-- Tables ---------------------------------------------------------------------

create table if not exists public.accounts (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- A suspended account cannot change anything, and its pages and cards go offline.
alter table public.accounts add column if not exists blocked boolean not null default false;

create table if not exists public.pages (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.accounts(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  data jsonb not null,
  published boolean not null default true
);

create table if not exists public.cards (
  id bigint generated always as identity primary key,
  code text not null unique,
  user_id uuid not null references public.accounts(id) on delete cascade,
  page_id bigint not null references public.pages(id) on delete cascade,
  design jsonb not null,
  active boolean not null default true
);

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  card_id bigint not null references public.cards(id) on delete cascade,
  user_id uuid not null references public.accounts(id) on delete cascade,
  recipient text not null,
  phone text not null,
  address text not null,
  province text not null,
  courier text not null,
  min_days int not null,
  max_days int not null,
  item_price int not null,
  shipping_fee int not null,
  amount int not null,
  payment_method text not null check (payment_method in ('cod','gcash','maya','card','bank')),
  pay_mode text not null check (pay_mode in ('cod','paymongo','manual','demo')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','review','paid')),
  payment_ref text not null default '',
  checkout_id text not null default '',
  status text not null default 'placed' check (status in ('placed','printing','encoded','shipped','delivered','cancelled')),
  tracking text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  at timestamptz not null default now(),
  note text not null
);

create table if not exists public.taps (
  id bigint generated always as identity primary key,
  card_id bigint not null references public.cards(id) on delete cascade,
  at timestamptz not null default now()
);

create table if not exists public.provinces (
  name text primary key,
  zone text not null
);

create table if not exists public.shipping_rates (
  zone text not null,
  courier text not null check (courier in ('standard','express')),
  fee int not null check (fee between 0 and 5000),
  min_days int not null check (min_days >= 1),
  max_days int not null check (max_days <= 60),
  enabled boolean not null default true,
  primary key (zone, courier),
  check (max_days >= min_days)
);

create table if not exists public.settings (
  key text primary key,
  value text not null
);

alter table public.accounts enable row level security;
alter table public.pages enable row level security;
alter table public.cards enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.taps enable row level security;
alter table public.provinces enable row level security;
alter table public.shipping_rates enable row level security;
alter table public.settings enable row level security;

revoke all on public.accounts, public.pages, public.cards, public.orders, public.order_events,
  public.taps, public.provinces, public.shipping_rates, public.settings from anon, authenticated;

-- Account rows follow Supabase sign-ups --------------------------------------

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.accounts (id, name, email)
  values (new.id,
          left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(coalesce(new.email, 'user'), '@', 1)), 60),
          coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.accounts (id, name, email)
select id,
       left(coalesce(nullif(trim(raw_user_meta_data->>'name'), ''), split_part(coalesce(email, 'user'), '@', 1)), 60),
       coalesce(email, '')
from auth.users
on conflict (id) do nothing;

-- Internal helpers (the website cannot call these) ---------------------------

create or replace function public.need_user() returns uuid
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists (select 1 from accounts where id = u) then
    raise exception 'Log in first.';
  end if;
  if exists (select 1 from accounts where id = u and blocked) then
    raise exception 'This account is suspended. Contact the shop.';
  end if;
  return u;
end $$;

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select coalesce((select is_admin and not blocked from accounts where id = auth.uid()), false)
$$;

create or replace function public.need_admin() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed.'; end if;
end $$;

create or replace function public.setting(p_key text, p_default text default '') returns text
language sql security definer set search_path = public stable as $$
  select coalesce((select value from settings where key = p_key), p_default)
$$;

create or replace function public.card_price() returns int
language sql security definer set search_path = public stable as $$
  select coalesce(nullif(setting('price'), '')::int, 599)
$$;

-- How money is collected for a method, or null when the method is not offered.
create or replace function public.pay_mode_for(p_method text) returns text
language sql security definer set search_path = public stable as $$
  select case
    when p_method = 'cod' then 'cod'
    when p_method not in ('gcash','maya','card','bank') then null
    when p_method <> 'bank' and setting('paymongo', 'off') = 'on' then 'paymongo'
    when p_method = 'gcash' and setting('gcash_number') <> '' then 'manual'
    when p_method = 'maya' and setting('maya_number') <> '' then 'manual'
    when p_method = 'bank' and setting('bank_account_number') <> '' then 'manual'
    when setting('demo_payments', 'on') <> 'off' then 'demo'
  end
$$;

create or replace function public.add_event(p_order bigint, p_note text) returns void
language sql security definer set search_path = public as $$
  insert into order_events (order_id, note) values (p_order, p_note)
$$;

create or replace function public.mark_paid(p_order bigint, p_ref text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  update orders set payment_status = 'paid', payment_ref = p_ref
  where id = p_order and payment_status <> 'paid' returning * into o;
  if not found then return; end if;
  perform add_event(p_order, p_note);
  if o.status = 'cancelled' then
    perform add_event(p_order, 'Payment arrived after cancellation. A refund is needed.');
  end if;
end $$;

create or replace function public.order_json(o public.orders) returns jsonb
language sql security definer set search_path = public stable as $$
  select to_jsonb(o) || jsonb_build_object('code', c.code, 'design', c.design, 'slug', p.slug, 'email', a.email)
  from cards c join pages p on p.id = c.page_id join accounts a on a.id = o.user_id
  where c.id = o.card_id
$$;

create or replace function public.own_order(p_id bigint) returns public.orders
language plpgsql security definer set search_path = public as $$
declare u uuid := need_user(); o orders;
begin
  select * into o from orders where id = p_id and user_id = u for update;
  if not found then raise exception 'Order not found.'; end if;
  return o;
end $$;

create or replace function public.check_page_data(p_data jsonb) returns void
language plpgsql immutable set search_path = public as $$
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Invalid page.'; end if;
  if octet_length(p_data::text) > 600000 then raise exception 'This page is too large. Use a smaller photo.'; end if;
end $$;

-- Anyone ---------------------------------------------------------------------

create or replace function public.shop_info() returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object(
    'price', card_price(),
    'rates', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from shipping_rates r),
    'methods', (select coalesce(jsonb_agg(jsonb_build_object('method', m, 'mode', pay_mode_for(m)) order by i), '[]'::jsonb)
                from unnest(array['cod','gcash','maya','card','bank']) with ordinality as t(m, i)
                where pay_mode_for(m) is not null))
$$;

create or replace function public.public_page(p_slug text) returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object('slug', p.slug, 'data', p.data) from pages p join accounts a on a.id = p.user_id
  where p.slug = p_slug and p.published and not a.blocked
$$;

-- A visit to the short page address (…/name). New cards hold this address on the NFC chip and QR code,
-- so a visit counts as a tap on the page's newest card that is on. When every card for the page has been
-- turned off (a lost card), the address opens nothing, so the finder cannot use it.
create or replace function public.open_page(p_slug text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pg record; v_card bigint;
begin
  select p.id, p.slug, p.data into pg from pages p join accounts a on a.id = p.user_id
  where p.slug = p_slug and p.published and not a.blocked;
  if not found then return null; end if;
  if exists (select 1 from cards where page_id = pg.id) then
    select id into v_card from cards where page_id = pg.id and active order by id desc limit 1;
    if v_card is null then return jsonb_build_object('off', true); end if;
    insert into taps (card_id) values (v_card);
  end if;
  return jsonb_build_object('slug', pg.slug, 'data', pg.data);
end $$;

-- Cards made before short addresses hold …/#/c/code on the chip, and still end here.
create or replace function public.tap_card(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  select cards.id, pages.slug into c from cards
    join pages on pages.id = cards.page_id join accounts on accounts.id = cards.user_id
  where cards.code = p_code and cards.active and not accounts.blocked;
  if not found then return null; end if;
  insert into taps (card_id) values (c.id);
  return c.slug;
end $$;

-- Logged-in customers --------------------------------------------------------

create or replace function public.me() returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object('id', id, 'name', name, 'email', email, 'admin', is_admin and not blocked, 'blocked', blocked)
  from accounts where id = auth.uid()
$$;

create or replace function public.my_pages() returns jsonb
language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'slug', slug, 'data', data,
    'locked', exists (select 1 from cards c where c.page_id = pages.id)) order by id), '[]'::jsonb)
  from pages where user_id = auth.uid()
$$;

create or replace function public.my_page(p_id bigint) returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object('id', id, 'slug', slug, 'data', data,
    'locked', exists (select 1 from cards c where c.page_id = pages.id)) from pages where id = p_id and user_id = auth.uid()
$$;

create or replace function public.create_page(p_data jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare u uuid := need_user(); root text; s text; i int := 2; new_id bigint;
begin
  perform check_page_data(p_data);
  if (select count(*) from pages where user_id = u) >= 20 then raise exception 'You have reached the limit of 20 pages.'; end if;
  select trim(both '-' from left(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), 30)) into root from accounts where id = u;
  if root = '' then root := 'me'; end if;
  s := root;
  while s = 'sample' or exists (select 1 from pages where slug = s) loop
    s := root || '-' || i; i := i + 1;
  end loop;
  insert into pages (user_id, slug, data) values (u, s, p_data) returning id into new_id;
  return new_id;
end $$;

create or replace function public.save_page(p_id bigint, p_slug text, p_data jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare u uuid := need_user(); s text := coalesce(p_slug, '');
begin
  if not exists (select 1 from pages where id = p_id and user_id = u) then raise exception 'Page not found.'; end if;
  -- The address is written on the card's chip and QR code, so it stays once a card is ordered.
  if s <> (select slug from pages where id = p_id) and exists (select 1 from cards where page_id = p_id) then
    raise exception 'This page address is on your card, so it cannot be changed. Make a new page for a new address.';
  end if;
  if s !~ '^[a-z0-9-]{2,30}(-[0-9]+)?$' then raise exception 'Your page address needs at least 2 letters or numbers.'; end if;
  if s = 'sample' or exists (select 1 from pages where slug = s and id <> p_id) then raise exception '"%" is already taken.', s; end if;
  perform check_page_data(p_data);
  update pages set slug = s, data = p_data where id = p_id;
  return s;
end $$;

create or replace function public.my_cards() returns jsonb
language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id, 'code', c.code, 'active', c.active, 'design', c.design, 'slug', p.slug,
    'taps', (select count(*) from taps t where t.card_id = c.id)) order by c.id desc), '[]'::jsonb)
  from cards c join pages p on p.id = c.page_id where c.user_id = auth.uid()
$$;

create or replace function public.toggle_card(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := need_user();
begin
  update cards set active = not active where id = p_id and user_id = u;
end $$;

create or replace function public.place_order(p_page_id bigint, p_design jsonb, p_delivery jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  u uuid := need_user();
  pg pages;
  rate shipping_rates;
  design jsonb;
  v_name text := left(trim(coalesce(p_design->>'name', '')), 32);
  v_art text := coalesce(p_design->>'artwork', '');
  v_logo text := coalesce(p_design->>'logo', '');
  v_recipient text := left(trim(coalesce(p_delivery->>'recipient', '')), 80);
  v_phone text := regexp_replace(left(trim(coalesce(p_delivery->>'phone', '')), 30), '[[:space:]()-]', '', 'g');
  v_province text := coalesce(p_delivery->>'province', '');
  v_city text := left(trim(coalesce(p_delivery->>'city', '')), 60);
  v_barangay text := left(trim(coalesce(p_delivery->>'barangay', '')), 60);
  v_street text := left(trim(coalesce(p_delivery->>'street', '')), 120);
  v_postal text := trim(coalesce(p_delivery->>'postal', ''));
  v_method text := coalesce(p_delivery->>'method', '');
  v_zone text;
  v_mode text;
  v_price int := card_price();
  v_card bigint;
  v_order bigint;
begin
  select * into pg from pages where id = p_page_id and user_id = u;
  if not found then raise exception 'Page not found.'; end if;
  if pg.data->>'category' = 'social' and coalesce(pg.data#>>'{social,url}', '') = '' then
    raise exception 'Add your account link to this page first.';
  end if;
  if v_name = '' then raise exception 'Enter the name to print on the card.'; end if;

  design := jsonb_build_object(
    'name', v_name,
    'title', left(trim(coalesce(p_design->>'title', '')), 40),
    'company', left(trim(coalesce(p_design->>'company', '')), 40),
    'style', case when p_design->>'style' in ('shinku','snow','aurora','obsidian','sunset','ivory','mint','cobalt') then p_design->>'style' else 'shinku' end,
    'layout', case when p_design->>'layout' in ('classic','centered','bold') then p_design->>'layout' else 'classic' end,
    'font', case when p_design->>'font' in ('sora','inter','playfair','space','poppins','mono') then p_design->>'font' else 'sora' end,
    -- A catalog design from js/designs ('' is the original layout). The website only draws ids it knows.
    'pattern', case when p_design->>'pattern' ~ '^[a-z0-9-]{1,30}$' then p_design->>'pattern' else '' end,
    'emblem', case when p_design->>'emblem' in ('mark','logo','initials','none') then p_design->>'emblem' else 'mark' end,
    'website', left(trim(coalesce(p_design->>'website', '')), 40));

  if v_art <> '' then
    if length(v_art) > 900000 or v_art !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' then
      raise exception 'That design file could not be accepted. Upload it again.';
    end if;
    if coalesce(p_delivery->>'rights', '') <> 'yes' then
      raise exception 'Confirm that you have the right to print this design.';
    end if;
    design := design || jsonb_build_object('artwork', v_art, 'overlay', coalesce(p_design->>'overlay', '') = 'true');
  end if;

  if v_logo <> '' then
    if length(v_logo) > 300000 or v_logo !~ '^data:image/png;base64,[A-Za-z0-9+/]+={0,2}$' then
      raise exception 'That logo file could not be accepted. Upload it again.';
    end if;
    if coalesce(p_delivery->>'rights', '') <> 'yes' then
      raise exception 'Confirm that you have the right to print this logo.';
    end if;
    design := design || jsonb_build_object('logo', v_logo, 'logoTint', coalesce(p_design->>'logoTint', '') = 'true');
  end if;

  if v_recipient = '' then raise exception 'Enter who will receive the card.'; end if;
  if v_phone !~ '^(09|[+]?639)[0-9]{9}$' then raise exception 'Enter a Philippine mobile number: 11 digits starting with 09.'; end if;
  select zone into v_zone from provinces where name = v_province;
  if v_zone is null then raise exception 'Choose your province.'; end if;
  if v_city = '' or v_barangay = '' or v_street = '' then raise exception 'Complete the city, barangay and street.'; end if;
  if v_postal !~ '^[0-9]{4}$' then raise exception 'Enter the 4-digit postal code.'; end if;

  -- The fee is always worked out here from the saved rates, never taken from the browser.
  select * into rate from shipping_rates where zone = v_zone and courier = p_delivery->>'courier' and enabled;
  if not found then raise exception 'Choose a delivery option.'; end if;
  v_mode := pay_mode_for(v_method);
  if v_mode is null then raise exception 'Choose a payment method.'; end if;

  insert into cards (code, user_id, page_id, design)
  values (substr(replace(gen_random_uuid()::text, '-', ''), 1, 10), u, p_page_id, design)
  returning id into v_card;

  insert into orders (card_id, user_id, recipient, phone, address, province, courier, min_days, max_days,
                      item_price, shipping_fee, amount, payment_method, pay_mode)
  values (v_card, u, v_recipient, v_phone,
          v_street || ', Brgy. ' || v_barangay || ', ' || v_city || ', ' || v_province || ' ' || v_postal,
          v_province, rate.courier, rate.min_days, rate.max_days,
          v_price, rate.fee, v_price + rate.fee, v_method, v_mode)
  returning id into v_order;

  perform add_event(v_order, 'Order placed with ' || case v_method
    when 'cod' then 'Cash on Delivery' when 'gcash' then 'GCash' when 'maya' then 'Maya'
    when 'card' then 'Credit or debit card' else 'Bank transfer' end || '.');
  return v_order;
end $$;

create or replace function public.my_orders() returns jsonb
language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(order_json(o) order by o.id desc), '[]'::jsonb) from orders o where o.user_id = auth.uid()
$$;

create or replace function public.order_detail(p_id bigint) returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare u uuid := need_user(); o orders; mine boolean; account jsonb;
begin
  select * into o from orders where id = p_id;
  if not found or (o.user_id <> u and not is_admin()) then return null; end if;
  mine := o.user_id = u;
  if mine and o.pay_mode = 'manual' and o.payment_status = 'unpaid' and o.status <> 'cancelled' then
    account := case o.payment_method
      when 'gcash' then jsonb_build_object('provider', 'GCash', 'name', setting('gcash_name'), 'number', setting('gcash_number'))
      when 'maya' then jsonb_build_object('provider', 'Maya', 'name', setting('maya_name'), 'number', setting('maya_number'))
      else jsonb_build_object('provider', coalesce(nullif(setting('bank_name'), ''), 'Bank'), 'name', setting('bank_account_name'), 'number', setting('bank_account_number'))
    end;
  end if;
  return order_json(o) || jsonb_build_object(
    'mine', mine,
    'account', account,
    'events', (select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'at', e.at, 'note', e.note) order by e.id desc), '[]'::jsonb)
               from order_events e where e.order_id = o.id));
end $$;

create or replace function public.simulate_payment(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare o orders := own_order(p_id);
begin
  if o.pay_mode <> 'demo' or o.status = 'cancelled' or setting('demo_payments', 'on') = 'off' then
    raise exception 'This order cannot be simulated.';
  end if;
  perform mark_paid(p_id, 'DEMO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
                    'Demo payment simulated. No money was received.');
end $$;

create or replace function public.submit_reference(p_id bigint, p_ref text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders := own_order(p_id); r text := upper(regexp_replace(left(trim(coalesce(p_ref, '')), 40), '[[:space:]]', '', 'g'));
begin
  if o.pay_mode <> 'manual' or o.payment_status = 'paid' or o.status = 'cancelled' then
    raise exception 'This order is not waiting for a transfer.';
  end if;
  if r !~ '^[A-Z0-9-]{6,40}$' then raise exception 'Enter the reference number from your receipt.'; end if;
  if exists (select 1 from orders where payment_ref = r and id <> p_id) then
    raise exception 'That reference number is already used on another order.';
  end if;
  update orders set payment_ref = r, payment_status = 'review' where id = p_id;
  perform add_event(p_id, 'Transfer reference ' || r || ' sent for verification.');
end $$;

create or replace function public.cancel_order(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare o orders := own_order(p_id);
begin
  if o.status <> 'placed' or o.payment_status <> 'unpaid' then raise exception 'This order can no longer be cancelled.'; end if;
  update orders set status = 'cancelled' where id = p_id;
  update cards set active = false where id = o.card_id;
  perform add_event(p_id, 'Order cancelled by customer.');
end $$;

-- Shop admin -----------------------------------------------------------------

create or replace function public.admin_orders() returns jsonb
language plpgsql security definer set search_path = public stable as $$
begin
  perform need_admin();
  return (select coalesce(jsonb_agg(order_json(o) order by o.id desc), '[]'::jsonb) from orders o);
end $$;

create or replace function public.review_payment(p_id bigint, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  perform need_admin();
  select * into o from orders where id = p_id for update;
  if not found or o.payment_status = 'paid' then return; end if;
  if p_accept then
    -- Online payments are confirmed by PayMongo, demo ones by the simulation.
    if o.pay_mode = 'manual' and o.payment_status = 'review' then
      perform mark_paid(p_id, o.payment_ref, 'Transfer verified by the shop.');
    elsif o.pay_mode = 'cod' and o.status = 'delivered' then
      perform mark_paid(p_id, o.payment_ref, 'Cash collected from customer.');
    end if;
  elsif o.payment_status = 'review' then
    update orders set payment_status = 'unpaid', payment_ref = '' where id = p_id;
    perform add_event(p_id, 'Transfer could not be verified. Please check the reference number.');
  end if;
end $$;

create or replace function public.update_order(p_id bigint, p_status text, p_tracking text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders; t text := left(trim(coalesce(p_tracking, '')), 60);
begin
  perform need_admin();
  select * into o from orders where id = p_id for update;
  if not found or o.status = 'cancelled' then raise exception 'This order cannot be changed.'; end if;
  if p_status not in ('placed','printing','encoded','shipped','delivered') then raise exception 'Choose a status.'; end if;
  if p_status <> 'placed' and o.pay_mode <> 'cod' and o.payment_status <> 'paid' then
    raise exception 'Wait for payment before producing this order.';
  end if;
  update orders set status = p_status, tracking = t where id = p_id;
  if p_status <> o.status then perform add_event(p_id, 'Order is now ' || p_status || '.'); end if;
  if t <> '' and t <> o.tracking then perform add_event(p_id, 'Tracking number added: ' || t); end if;
end $$;

create or replace function public.admin_settings() returns jsonb
language plpgsql security definer set search_path = public stable as $$
begin
  perform need_admin();
  return jsonb_build_object(
    'settings', jsonb_build_object('price', card_price()::text, 'demo_payments', setting('demo_payments', 'on'), 'paymongo', setting('paymongo', 'off'))
      || (select jsonb_object_agg(k, setting(k)) from unnest(array['gcash_name','gcash_number','maya_name','maya_number','bank_name','bank_account_name','bank_account_number']) k),
    'rates', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from shipping_rates r));
end $$;

create or replace function public.save_shop(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v text; price text := trim(coalesce(p->>'price', ''));
begin
  perform need_admin();
  if price !~ '^[0-9]{2,6}$' or price::int < 50 or price::int > 100000 then
    raise exception 'Enter a card price from 50 to 100000.';
  end if;
  foreach k in array array['price','gcash_name','gcash_number','maya_name','maya_number','bank_name','bank_account_name','bank_account_number','demo_payments','paymongo'] loop
    v := left(trim(coalesce(p->>k, '')), 60);
    if k = 'price' then v := price; end if;
    if k = 'demo_payments' then v := case when v = 'off' then 'off' else 'on' end; end if;
    if k = 'paymongo' then v := case when v = 'on' then 'on' else 'off' end; end if;
    insert into settings (key, value) values (k, v) on conflict (key) do update set value = excluded.value;
  end loop;
end $$;

create or replace function public.save_rates(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  perform need_admin();
  if p is null or jsonb_typeof(p) <> 'array' then raise exception 'Invalid rates.'; end if;
  for r in select * from jsonb_to_recordset(p) as x(zone text, courier text, fee numeric, min_days numeric, max_days numeric, enabled boolean) loop
    if r.fee is null or r.min_days is null or r.max_days is null
       or r.fee <> trunc(r.fee) or r.min_days <> trunc(r.min_days) or r.max_days <> trunc(r.max_days)
       or r.fee < 0 or r.fee > 5000 or r.min_days < 1 or r.max_days < r.min_days or r.max_days > 60 then
      raise exception 'Check the % values for the % zone.', r.courier, r.zone;
    end if;
    update shipping_rates set fee = r.fee, min_days = r.min_days, max_days = r.max_days, enabled = coalesce(r.enabled, false)
    where zone = r.zone and courier = r.courier;
  end loop;
  if exists (select zone from shipping_rates group by zone having not bool_or(enabled)) then
    raise exception 'Keep at least one delivery option on for every zone.';
  end if;
end $$;

-- Shop admin: user management -------------------------------------------------

-- Internal. "busy_orders" are orders already paid for or being made, which stop an account from being deleted.
create or replace function public.user_json(a public.accounts) returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object(
    'id', a.id, 'name', a.name, 'email', a.email, 'admin', a.is_admin, 'blocked', a.blocked,
    'created_at', a.created_at, 'me', a.id = auth.uid(),
    'pages', (select count(*) from pages where user_id = a.id),
    'cards', (select count(*) from cards where user_id = a.id),
    'orders', (select count(*) from orders where user_id = a.id),
    'busy_orders', (select count(*) from orders where user_id = a.id and status not in ('delivered','cancelled')
                    and (status <> 'placed' or payment_status <> 'unpaid')),
    'paid', (select coalesce(sum(amount), 0) from orders where user_id = a.id and payment_status = 'paid' and pay_mode <> 'demo'))
$$;

-- Internal. The account an admin is about to change: never their own, so the shop always keeps an admin.
create or replace function public.other_account(p_id uuid) returns public.accounts
language plpgsql security definer set search_path = public as $$
declare a accounts;
begin
  perform need_admin();
  select * into a from accounts where id = p_id for update;
  if not found then raise exception 'User not found.'; end if;
  if p_id = auth.uid() then raise exception 'You cannot do this to your own account.'; end if;
  return a;
end $$;

create or replace function public.admin_users() returns jsonb
language plpgsql security definer set search_path = public stable as $$
begin
  perform need_admin();
  return (select coalesce(jsonb_agg(user_json(a) order by a.created_at desc), '[]'::jsonb) from accounts a);
end $$;

create or replace function public.admin_user(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public stable as $$
declare a accounts;
begin
  perform need_admin();
  select * into a from accounts where id = p_id;
  if not found then return null; end if;
  return user_json(a) || jsonb_build_object(
    'page_list', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'slug', slug, 'name', data->>'name') order by id), '[]'::jsonb)
                  from pages where user_id = p_id),
    'card_list', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.design->>'name', 'active', c.active, 'slug', p.slug,
                    'taps', (select count(*) from taps t where t.card_id = c.id)) order by c.id desc), '[]'::jsonb)
                  from cards c join pages p on p.id = c.page_id where c.user_id = p_id),
    'order_list', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'amount', amount, 'status', status,
                    'payment_status', payment_status, 'created_at', created_at) order by id desc), '[]'::jsonb)
                   from orders where user_id = p_id));
end $$;

create or replace function public.admin_rename_user(p_id uuid, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare n text := left(trim(coalesce(p_name, '')), 60);
begin
  perform need_admin();
  if n = '' then raise exception 'Enter a name.'; end if;
  update accounts set name = n where id = p_id;
  if not found then raise exception 'User not found.'; end if;
end $$;

create or replace function public.admin_set_admin(p_id uuid, p_admin boolean) returns void
language plpgsql security definer set search_path = public as $$
declare a accounts := other_account(p_id);
begin
  if p_admin and a.blocked then raise exception 'Lift the suspension first.'; end if;
  update accounts set is_admin = coalesce(p_admin, false) where id = p_id;
end $$;

create or replace function public.admin_set_blocked(p_id uuid, p_blocked boolean) returns void
language plpgsql security definer set search_path = public as $$
declare a accounts := other_account(p_id);
begin
  if p_blocked and a.is_admin then raise exception 'Remove the admin role first.'; end if;
  update accounts set blocked = coalesce(p_blocked, false) where id = p_id;
end $$;

-- Sets a new password for a customer and logs them out everywhere. Not for admins (including yourself),
-- so one admin can never take over another admin's account. Passwords are stored hashed, as Supabase does.
create or replace function public.admin_set_password(p_id uuid, p_password text) returns void
language plpgsql security definer set search_path = public as $$
declare a accounts := other_account(p_id);
begin
  if a.is_admin then raise exception 'You cannot change another admin''s password.'; end if;
  if length(coalesce(p_password, '')) < 8 then raise exception 'Use a password of at least 8 characters.'; end if;
  if octet_length(p_password) > 72 then raise exception 'Use a password of at most 72 characters.'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
  where id = p_id;
  if not found then raise exception 'User not found.'; end if;
  delete from auth.sessions where user_id = p_id;
end $$;

-- Permanent: the login, pages, cards, taps and order records of the account all go.
create or replace function public.admin_delete_user(p_id uuid, p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare a accounts := other_account(p_id);
begin
  if a.is_admin then raise exception 'Remove the admin role first.'; end if;
  if lower(trim(coalesce(p_email, ''))) <> lower(a.email) then raise exception 'Type the account email to confirm.'; end if;
  if (user_json(a)->>'busy_orders')::int > 0 then
    raise exception 'This account has orders that are paid for or being made. Finish them first.';
  end if;
  delete from auth.users where id = p_id;
end $$;

-- Who may call what ----------------------------------------------------------

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any (array[
      'handle_new_user','need_user','is_admin','need_admin','setting','card_price','pay_mode_for','add_event','mark_paid','order_json',
      'own_order','check_page_data','shop_info','public_page','open_page','tap_card','me','my_pages','my_page','create_page','save_page','my_cards',
      'toggle_card','place_order','my_orders','order_detail','simulate_payment','submit_reference','cancel_order','admin_orders',
      'review_payment','update_order','admin_settings','save_shop','save_rates',
      'user_json','other_account','admin_users','admin_user','admin_rename_user','admin_set_admin','admin_set_blocked','admin_delete_user','admin_set_password'])
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.name in ('shop_info','public_page','open_page','tap_card') then
      execute format('grant execute on function %s to anon, authenticated', f.sig);
    elsif f.name in ('me','my_pages','my_page','create_page','save_page','my_cards','toggle_card','place_order','my_orders','order_detail',
                     'simulate_payment','submit_reference','cancel_order','admin_orders','review_payment','update_order','admin_settings','save_shop','save_rates',
                     'admin_users','admin_user','admin_rename_user','admin_set_admin','admin_set_blocked','admin_delete_user','admin_set_password') then
      execute format('grant execute on function %s to authenticated', f.sig);
    elsif f.name = 'mark_paid' then
      execute format('grant execute on function %s to service_role', f.sig);
    end if;
  end loop;
end $$;

grant select, update on public.orders to service_role;

-- Starting shipping data -----------------------------------------------------
insert into public.provinces (name, zone) values
  ('Metro Manila', 'ncr'),
  ('Abra', 'north'),
  ('Apayao', 'north'),
  ('Aurora', 'north'),
  ('Bataan', 'north'),
  ('Benguet', 'north'),
  ('Bulacan', 'north'),
  ('Cagayan', 'north'),
  ('Ifugao', 'north'),
  ('Ilocos Norte', 'north'),
  ('Ilocos Sur', 'north'),
  ('Isabela', 'north'),
  ('Kalinga', 'north'),
  ('La Union', 'north'),
  ('Mountain Province', 'north'),
  ('Nueva Ecija', 'north'),
  ('Nueva Vizcaya', 'north'),
  ('Pampanga', 'north'),
  ('Pangasinan', 'north'),
  ('Quirino', 'north'),
  ('Tarlac', 'north'),
  ('Zambales', 'north'),
  ('Albay', 'south'),
  ('Batangas', 'south'),
  ('Camarines Norte', 'south'),
  ('Camarines Sur', 'south'),
  ('Cavite', 'south'),
  ('Laguna', 'south'),
  ('Quezon', 'south'),
  ('Rizal', 'south'),
  ('Sorsogon', 'south'),
  ('Aklan', 'visayas'),
  ('Antique', 'visayas'),
  ('Biliran', 'visayas'),
  ('Bohol', 'visayas'),
  ('Capiz', 'visayas'),
  ('Cebu', 'visayas'),
  ('Eastern Samar', 'visayas'),
  ('Guimaras', 'visayas'),
  ('Iloilo', 'visayas'),
  ('Leyte', 'visayas'),
  ('Negros Occidental', 'visayas'),
  ('Negros Oriental', 'visayas'),
  ('Northern Samar', 'visayas'),
  ('Samar', 'visayas'),
  ('Southern Leyte', 'visayas'),
  ('Agusan del Norte', 'mindanao'),
  ('Agusan del Sur', 'mindanao'),
  ('Bukidnon', 'mindanao'),
  ('Cotabato', 'mindanao'),
  ('Davao Occidental', 'mindanao'),
  ('Davao Oriental', 'mindanao'),
  ('Davao de Oro', 'mindanao'),
  ('Davao del Norte', 'mindanao'),
  ('Davao del Sur', 'mindanao'),
  ('Lanao del Norte', 'mindanao'),
  ('Lanao del Sur', 'mindanao'),
  ('Maguindanao del Norte', 'mindanao'),
  ('Maguindanao del Sur', 'mindanao'),
  ('Misamis Occidental', 'mindanao'),
  ('Misamis Oriental', 'mindanao'),
  ('Sarangani', 'mindanao'),
  ('South Cotabato', 'mindanao'),
  ('Sultan Kudarat', 'mindanao'),
  ('Surigao del Norte', 'mindanao'),
  ('Surigao del Sur', 'mindanao'),
  ('Zamboanga Sibugay', 'mindanao'),
  ('Zamboanga del Norte', 'mindanao'),
  ('Zamboanga del Sur', 'mindanao'),
  ('Basilan', 'island'),
  ('Batanes', 'island'),
  ('Camiguin', 'island'),
  ('Catanduanes', 'island'),
  ('Dinagat Islands', 'island'),
  ('Marinduque', 'island'),
  ('Masbate', 'island'),
  ('Occidental Mindoro', 'island'),
  ('Oriental Mindoro', 'island'),
  ('Palawan', 'island'),
  ('Romblon', 'island'),
  ('Siquijor', 'island'),
  ('Sulu', 'island'),
  ('Tawi-Tawi', 'island')
on conflict (name) do update set zone = excluded.zone;

-- Example rates, assuming you ship from Metro Manila. Change them on the Pricing page.
insert into public.shipping_rates (zone, courier, fee, min_days, max_days, enabled) values
  ('ncr', 'standard', 60, 1, 3, true),
  ('ncr', 'express', 100, 1, 1, true),
  ('north', 'standard', 90, 3, 5, true),
  ('north', 'express', 150, 2, 3, true),
  ('south', 'standard', 90, 3, 5, true),
  ('south', 'express', 150, 2, 3, true),
  ('visayas', 'standard', 110, 5, 7, true),
  ('visayas', 'express', 190, 2, 4, true),
  ('mindanao', 'standard', 120, 5, 9, true),
  ('mindanao', 'express', 210, 3, 5, true),
  ('island', 'standard', 150, 7, 12, true),
  ('island', 'express', 260, 4, 7, false)
on conflict (zone, courier) do nothing;
