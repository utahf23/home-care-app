-- Run once in Supabase: SQL Editor
create table services(name text primary key, category int not null, price int not null check(price>0), active boolean not null default true);
insert into services(name,category,price) values
('Full home deep clean',0,25000),('Kitchen cleaning',0,12000),('Switch and socket repair',1,5000),('Ceiling fan installation',1,10000),
('Tap and leak repair',2,7000),('Furniture repair',2,15000),('Haircut at home',3,8000),('Relaxing massage',3,20000),
('AC deep service',4,15000),('AC gas refill',4,35000),('3-seat sofa shampoo',5,18000),('5-seat sofa shampoo',5,28000),
('One bathroom clean',6,10000),('Two bathroom clean',6,18000),('2 visit pest-control pack',7,30000);
create table bookings(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users on delete cascade,
 service text not null references services(name),
 category int not null, total int not null,
 day date not null, hour int not null check(hour between 8 and 18),
 address text not null check(length(address) between 3 and 300),
 status text not null default 'pending' check(status in('pending','accepted','on_the_way','in_progress','completed','cancelled','rejected','disputed')),
 created_at timestamptz not null default now());
create unique index one_slot on bookings(category,day,hour) where status not in('cancelled','rejected');
create index bookings_user on bookings(user_id,created_at desc);
alter table services enable row level security;
alter table bookings enable row level security;
create policy read_services on services for select using(active);
create policy read_own on bookings for select using(auth.uid()=user_id);
-- No insert/update policies: writes go through these functions, so price and status cannot be forged.
create function create_booking(p_service text,p_day date,p_hour int,p_address text) returns uuid
language plpgsql security definer set search_path=public as $$
declare s services; new_id uuid;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 select * into s from services where name=p_service and active;
 if not found then raise exception 'Service unavailable'; end if;
 if p_day<=(now() at time zone 'Africa/Lagos')::date or p_day>current_date+100 then raise exception 'Invalid date'; end if;
 insert into bookings(user_id,service,category,total,day,hour,address)
 values(auth.uid(),s.name,s.category,s.price+1000,p_day,p_hour,p_address) returning id into new_id;
 return new_id;
exception when unique_violation then raise exception 'That time is taken';
end $$;
create function cancel_booking(p_id uuid) returns void
language plpgsql security definer set search_path=public as $$
begin
 update bookings set status='cancelled' where id=p_id and user_id=auth.uid() and status in('pending','accepted');
 if not found then raise exception 'This booking cannot be cancelled'; end if;
end $$;
