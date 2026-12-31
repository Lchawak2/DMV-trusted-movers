-- Junk removal prices (len chose them 2026-12-31). The quote form prices junk right away:
-- Minimum pickup $169, 1/4 load $299, 1/2 load $449, 3/4 load $599, Full load $749 (2 people,
-- hauling and dump fees), plus mattress or box spring $30, fridge/freezer/AC $50, TV or monitor $25
-- each, and $50 on Saturday or Sunday. Add-ons arrive once each in the request's special_items.
-- Junk quotes aren't billed by the hour, so their note leaves out "Includes up to N hours".
-- Junk pickups can be booked for the next day (moves still need 48 hours).
-- Same functions as 20261226223000_prices_plus_100.sql, 20261104000000_deposit_quarter_price.sql and
-- 20261030000000_customer_language.sql apart from that. JUNK_LOADS/JUNK_ADDONS in src/lib/prices.ts match.

create or replace function private.instant_price(p_type text, p_size text, p_supplies jsonb, p_items text[])
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  move_rate constant numeric := 50;     -- each hour past the hours included
  -- [price, hours included] for 2 movers with our truck
  flat constant jsonb := '{
    "full_move": {"Studio": [645, 3], "1 bedroom": [645, 3], "2 bedrooms": [760, 4], "3 bedrooms": [875, 5]},
    "office_move": {"Small office (1 to 10 people)": [999, 5]}}';
  supply_prices constant jsonb := '[["Small boxes", 3, "each"], ["Medium boxes", 4, "each"], ["Large boxes", 5, "each"],
    ["Wardrobe boxes", 25, "each"], ["Moving blankets", 5, "each"], ["Plastic wrap", 35, "a roll"], ["Packing tape", 5, "a roll"]]';
  move jsonb := flat -> p_type -> coalesce(p_size, '');
  -- [price, crew hours] by load size; JUNK_LOADS in src/lib/prices.ts
  junk constant jsonb := '{"Minimum pickup": [169, 1], "1/4 load": [299, 1.5], "1/2 load": [449, 2],
    "3/4 load": [599, 2.5], "Full load": [749, 3]}';
  junk_addons constant jsonb := '[["Mattress or box spring", 30], ["Fridge, freezer or AC", 50], ["TV or monitor", 25]]';
  load jsonb;
  hours numeric;
  lines jsonb := '[]';
  item record;
  n int;
  thing text;
  price numeric;
begin
  -- Junk removal: a flat price by load size, plus things that cost extra to get rid of
  if p_type = 'junk_haul' then
    load := junk -> coalesce(p_size, '');
    if load is null then return null; end if;
    lines := jsonb_build_array(jsonb_build_object(
      'label', format('Junk removal, %s: 2 people, hauling and dump fees', lower(p_size)), 'amount', (load ->> 0)::numeric));
    for item in select value as x from jsonb_array_elements(junk_addons) loop
      n := (select count(*) from unnest(coalesce(p_items, '{}')) i where i = item.x ->> 0);
      if n > 0 then
        lines := lines || jsonb_build_array(jsonb_build_object(
          'label', format('%s (%s)', item.x ->> 0, n), 'amount', n * (item.x ->> 1)::numeric));
      end if;
    end loop;
    price := (select sum((l ->> 'amount')::numeric) from jsonb_array_elements(lines) l);
    return jsonb_build_object('lines', lines, 'hours', (load ->> 1)::numeric, 'price', price,
      'included_hours', null, 'extra_rate', null, 'likely', price, 'truck', null);
  end if;

  if p_items && array['Piano', 'Safe', 'Pool table', 'Gym equipment'] then return null; end if;
  if move is null then return null; end if;

  hours := (move ->> 1)::numeric;
  lines := lines || jsonb_build_array(jsonb_build_object('label', format('2 movers, truck and gas, up to %s hours', hours), 'amount', (move ->> 0)::numeric));

  -- the form no longer offers supplies; still priced if a request carries them
  for item in select value as x from jsonb_array_elements(supply_prices) loop
    n := least(greatest(coalesce((p_supplies ->> (item.x ->> 0))::int, 0), 0), 99);
    if n > 0 then
      thing := lower(item.x ->> 0);
      if n = 1 then thing := regexp_replace(regexp_replace(thing, 'boxes$', 'box'), 'blankets$', 'blanket'); end if;
      lines := lines || jsonb_build_array(jsonb_build_object(
        'label', format('%s %s at $%s %s', n, thing, item.x ->> 1, item.x ->> 2),
        'amount', n * (item.x ->> 1)::numeric));
    end if;
  end loop;

  price := (select sum((l ->> 'amount')::numeric) from jsonb_array_elements(lines) l);
  return jsonb_build_object('lines', lines, 'hours', hours, 'price', price,
    'included_hours', hours, 'extra_rate', move_rate, 'likely', price,
    'truck', case when p_size in ('2 bedrooms', '3 bedrooms') or hours >= 6 then '22 ft' else '16 ft' end);
end;
$$;

create or replace function public.instant_quote(p_request uuid, p_supplies jsonb, p_replaces uuid default null, p_distance text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.move_requests;
  est jsonb;
  deposit numeric;
  weekend_fee constant numeric := 100;
  junk_weekend_fee constant numeric := 50;
  junk boolean;
  q public.quotes;
begin
  select * into r from public.move_requests where id = p_request for update;
  if not found or r.status <> 'new' or r.created_at < now() - interval '30 minutes'
     or exists (select 1 from public.quotes where request_id = r.id) then
    return null;
  end if;

  if p_replaces is not null and p_replaces <> r.id then
    delete from public.move_requests old
    where old.id = p_replaces and old.customer_id = r.customer_id and old.status = 'quoted'
      and old.created_at > now() - interval '3 days'
      and not exists (select 1 from public.payments p join public.quotes oq on oq.id = p.quote_id where oq.request_id = old.id)
      and not exists (select 1 from public.jobs j where j.request_id = old.id);
  end if;

  if p_supplies is not null and jsonb_typeof(p_supplies) <> 'object' then return null; end if;
  est := private.instant_price(r.move_type, r.home_size, coalesce(p_supplies, '{}'), r.special_items);
  if est is null then return null; end if;

  junk := r.move_type = 'junk_haul';
  if junk and extract(isodow from r.preferred_date) in (6, 7) then
    est := est || jsonb_build_object(
      'lines', (est -> 'lines') || jsonb_build_array(jsonb_build_object('label', 'Weekend pickup', 'amount', junk_weekend_fee)),
      'price', (est ->> 'price')::numeric + junk_weekend_fee,
      'likely', (est ->> 'likely')::numeric + junk_weekend_fee);
  end if;

  if r.move_type in ('full_move', 'office_move') and extract(isodow from r.preferred_date) in (6, 7) then
    est := est || jsonb_build_object(
      'lines', (est -> 'lines') || jsonb_build_array(jsonb_build_object('label', 'Weekend move', 'amount', weekend_fee)),
      'price', (est ->> 'price')::numeric + weekend_fee,
      'likely', (est ->> 'likely')::numeric + weekend_fee);
  end if;

  deposit := round((est ->> 'price')::numeric * 0.25, 2);

  insert into public.quotes (request_id, price, deposit, crew_size, truck_size, est_hours, arrival_window, note, status, sent_at, expires_at)
  values (r.id, (est ->> 'price')::numeric, deposit, 2, est ->> 'truck', (est ->> 'hours')::numeric, r.arrival_window,
    'Price includes: ' || (select string_agg(format('%s $%s', l ->> 'label', l ->> 'amount'), '; ') from jsonb_array_elements(est -> 'lines') l)
      || case when junk then '. Priced by load size; the crew checks the size with you before loading.'
         else format('. Includes up to %s hours. Each extra hour adds $%s.', est ->> 'included_hours', est ->> 'extra_rate') end,
    'sent', now(), now() + interval '3 days')
  returning * into q;
  update public.move_requests set status = 'quoted' where id = r.id;

  return est || jsonb_build_object('token', q.token, 'deposit', deposit);
end;
$$;

create or replace function public.submit_move_request(p_full_name text, p_phone text, p_email text, p_move_type text, p_home_size text, p_special_items text[], p_from_address text, p_from_floor integer, p_from_elevator boolean, p_from_parking text, p_to_address text, p_to_floor integer, p_to_elevator boolean, p_to_parking text, p_preferred_date date, p_arrival_window text, p_notes text, p_lead_source text, p_language text default 'en')
 returns uuid
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_phone text := nullif(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'), '');
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  customer uuid;
  request uuid;
  v_lang text := case when p_language = 'es' then 'es' else 'en' end;
begin
  if length(trim(coalesce(p_full_name, ''))) = 0 or length(p_full_name) > 120 then
    raise exception 'Please enter your name';
  end if;
  if v_phone is null and v_email is null then
    raise exception 'Please enter a phone number or email';
  end if;
  if length(coalesce(p_from_address, '')) < 5 or length(p_from_address) > 300 or length(coalesce(p_to_address, '')) > 300
     or length(coalesce(p_notes, '')) > 2000 or coalesce(array_length(p_special_items, 1), 0) > 20 then
    raise exception 'Please check the addresses and notes';
  end if;
  -- Junk pickups can be the next day; moves need 48 hours
  if p_move_type = 'junk_haul' then
    if p_preferred_date is null or p_preferred_date < private.today() + 1 then
      raise exception 'Junk pickups need at least 1 day notice. Please call us for a sooner date.';
    end if;
  elsif p_preferred_date is null or p_preferred_date < private.today() + 2 then
    raise exception 'Moves need at least 48 hours notice. Please call us for a sooner date.';
  end if;

  if (select auth.uid()) is not null then
    select c.id into customer from public.customers c where c.account_id = (select auth.uid());
  end if;
  if customer is null then
    select c.id into customer from public.customers c
    where (v_phone is not null and regexp_replace(coalesce(c.phone, ''), '[^0-9]', '', 'g') = v_phone)
       or (v_email is not null and lower(c.email) = v_email)
    order by c.created_at limit 1;
  end if;
  if customer is null then
    insert into public.customers (full_name, phone, email, language) values (trim(p_full_name), p_phone, v_email, v_lang)
    returning id into customer;
  else
    update public.customers set language = v_lang where id = customer;
  end if;

  insert into public.move_requests (
    customer_id, move_type, home_size, special_items,
    from_address, from_floor, from_elevator, from_parking,
    to_address, to_floor, to_elevator, to_parking,
    preferred_date, arrival_window, notes, lead_source
  ) values (
    customer, coalesce(nullif(p_move_type, ''), 'full_move'), p_home_size, coalesce(p_special_items, '{}'),
    trim(p_from_address), p_from_floor, p_from_elevator, p_from_parking,
    nullif(trim(coalesce(p_to_address, '')), ''), p_to_floor, p_to_elevator, p_to_parking,
    p_preferred_date, p_arrival_window, nullif(trim(coalesce(p_notes, '')), ''),
    case when p_lead_source in ('google', 'social', 'friend', 'review_site', 'repeat', 'other') then p_lead_source end
  ) returning id into request;
  return request;
end;
$function$;
