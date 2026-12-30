create table addresses(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references profiles on delete cascade,
 name text not null, phone text not null check(phone ~ '^[6-9][0-9]{9}$'), line text not null, city text not null, state text not null,
 pin text not null check(pin ~ '^[1-9][0-9]{5}$'), created_at timestamptz default now());
create index on addresses(user_id);
create table wishlists(user_id uuid not null default auth.uid() references profiles on delete cascade,
 product_id uuid not null references products on delete cascade, primary key(user_id,product_id));
alter table addresses enable row level security;
alter table wishlists enable row level security;
create policy a_own on addresses for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy w_own on wishlists for all using(user_id=auth.uid()) with check(user_id=auth.uid());
revoke update on profiles from anon, authenticated;
grant update(full_name,email) on profiles to authenticated;
create policy p_update on profiles for update using(id=auth.uid()) with check(id=auth.uid());
