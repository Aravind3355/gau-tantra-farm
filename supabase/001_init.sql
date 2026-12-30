create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, phone text, email text,
 role text not null default 'customer' check(role in('customer','admin')), created_at timestamptz default now());
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,phone) values(new.id,new.phone); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;

create table products(id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null,
 description text, weight text, price numeric(10,2) check(price>0), sale_price numeric(10,2) check(sale_price>0),
 stock_quantity int not null default 0 check(stock_quantity>=0), image_url text, is_active boolean not null default true,
 check(sale_price is null or sale_price<=price));
create table settings(id boolean primary key default true check(id), shipping_charge numeric(10,2) check(shipping_charge>=0),
 cod_enabled boolean not null default false);
create table orders(id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles,
 order_number bigint generated always as identity unique, request_id uuid not null, subtotal numeric(10,2) not null,
 shipping_charge numeric(10,2) not null, total_amount numeric(10,2) not null, payment_method text not null default 'cod',
 payment_status text not null default 'pending' check(payment_status in('pending','paid','refunded')),
 order_status text not null default 'placed' check(order_status in('placed','processing','dispatched','delivered','cancelled')),
 shipping_address jsonb not null, created_at timestamptz default now(), unique(user_id,request_id));
create table order_items(id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade,
 product_id uuid not null references products, product_name text not null, quantity int not null check(quantity>0), unit_price numeric(10,2) not null);
create index on order_items(order_id);

alter table profiles enable row level security;
alter table products enable row level security;
alter table settings enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
create policy p_read on profiles for select using(id=auth.uid() or is_admin());
create policy pr_read on products for select using(is_active or is_admin());
create policy pr_admin on products for all using(is_admin()) with check(is_admin());
create policy s_read on settings for select using(true);
create policy s_admin on settings for all using(is_admin()) with check(is_admin());
create policy o_read on orders for select using(user_id=auth.uid() or is_admin());
create policy o_admin on orders for update using(is_admin()) with check(is_admin());
create policy i_read on order_items for select using(exists(select 1 from orders o where o.id=order_id));

create function place_cod_order(p_request uuid, p_items jsonb, p_address jsonb) returns bigint
language plpgsql security definer set search_path=public as $$
declare s settings; p products; r record; oid uuid; num bigint; sub numeric:=0;
begin
 if auth.uid() is null then raise exception 'Please log in'; end if;
 select order_number into num from orders where user_id=auth.uid() and request_id=p_request;
 if found then return num; end if;
 select * into s from settings;
 if not coalesce(s.cod_enabled,false) or s.shipping_charge is null then raise exception 'Checkout is not open yet'; end if;
 if coalesce(trim(p_address->>'name'),'')='' or coalesce(trim(p_address->>'line'),'')='' or coalesce(trim(p_address->>'city'),'')=''
  or coalesce(trim(p_address->>'state'),'')='' or coalesce(p_address->>'pin','') !~ '^[1-9][0-9]{5}$'
  or coalesce(p_address->>'phone','') !~ '^[6-9][0-9]{9}$' then raise exception 'Check your address, mobile number and PIN code'; end if;
 if coalesce(jsonb_array_length(p_items),0)=0 then raise exception 'Your cart is empty'; end if;
 insert into orders(user_id,request_id,subtotal,shipping_charge,total_amount,shipping_address)
  values(auth.uid(),p_request,0,s.shipping_charge,0,p_address) returning id,order_number into oid,num;
 for r in select (e->>'id')::uuid id, sum((e->>'qty')::int)::int qty, min((e->>'qty')::int) low
   from jsonb_array_elements(p_items) e group by 1 order by 1 loop
  select * into p from products where id=r.id and is_active for update;
  if not found or p.price is null or r.low is null or r.low<1 then raise exception 'A product is unavailable'; end if;
  if p.stock_quantity<r.qty then raise exception 'Not enough stock of %',p.name; end if;
  update products set stock_quantity=stock_quantity-r.qty where id=p.id;
  insert into order_items(order_id,product_id,product_name,quantity,unit_price) values(oid,p.id,p.name,r.qty,coalesce(p.sale_price,p.price));
  sub:=sub+r.qty*coalesce(p.sale_price,p.price);
 end loop;
 update orders set subtotal=sub,total_amount=sub+s.shipping_charge where id=oid;
 return num;
end $$;
revoke execute on function place_cod_order from public, anon;
grant execute on function place_cod_order to authenticated;

create function restock() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if old.order_status='cancelled' then raise exception 'A cancelled order cannot be reopened'; end if;
 if new.order_status='cancelled' then update products p set stock_quantity=p.stock_quantity+i.quantity from order_items i where i.order_id=old.id and p.id=i.product_id; end if;
 return new;
end $$;
create trigger on_status before update of order_status on orders for each row execute function restock();

insert into settings default values;
insert into products(name,slug) values('Vermicompost','vermicompost'),('Cow dung cakes','cow-dung-cakes');
