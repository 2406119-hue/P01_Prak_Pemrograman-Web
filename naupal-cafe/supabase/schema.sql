create table products(id bigint generated always as identity primary key,name text not null,description text not null,price int not null check(price>=0),category text not null,image text not null,rating numeric not null default 5,bestseller boolean not null default false,active boolean not null default true);
create table orders(id uuid primary key default gen_random_uuid(),code text not null,name text not null,phone text not null,type text not null check(type in('Dine In','Take Away')),table_no int,note text,payment text not null,items jsonb not null,total int not null,status text not null default 'Diterima',created_at timestamptz not null default now());
create table reservations(id bigint generated always as identity primary key,name text not null check(length(name) between 2 and 80),phone text not null check(length(phone)<=20),date date not null,time time not null check(time between '08:00' and '21:00'),guests int not null check(guests between 1 and 20),note text check(length(note)<=300),status text not null default 'Menunggu');
create table admins(user_id uuid primary key references auth.users);
create function is_admin() returns boolean language sql security definer set search_path=public as $$select exists(select 1 from admins where user_id=auth.uid())$$;
alter table products enable row level security;alter table orders enable row level security;alter table reservations enable row level security;alter table admins enable row level security;
create policy a on products for select using(active or is_admin());
create policy b on products for all using(is_admin()) with check(is_admin());
create policy c on orders for all using(is_admin()) with check(is_admin());
create policy d on reservations for insert with check(status='Menunggu');
create policy e on reservations for all using(is_admin()) with check(is_admin());
-- harga dihitung di server, bukan dari browser
create function place_order(p jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare i jsonb;pr products;q int;s text;lines jsonb:='[]';t int:=0;oid uuid;
begin
 if coalesce(length(trim(p->>'name')),0) not between 2 and 80 or coalesce(length(p->>'phone'),0) not between 9 and 20 or coalesce(jsonb_array_length(p->'items'),0) not between 1 and 30 or length(coalesce(p->>'note',''))>300 then raise exception 'Data pesanan tidak valid';end if;
 if p->>'type'='Dine In' and coalesce(nullif(p->>'table','')::int,0) not between 1 and 50 then raise exception 'Nomor meja tidak valid';end if;
 for i in select * from jsonb_array_elements(p->'items') loop
  select * into pr from products where id=(i->>'id')::bigint and active;q:=(i->>'qty')::int;
  if pr.id is null or q is null or q not between 1 and 50 then raise exception 'Produk tidak tersedia';end if;
  s:=case when i->>'size'='Large' and pr.category in('Signature Coffee','Non Coffee','Tea Collection') then 'Large' else 'Regular' end;
  t:=t+q*(pr.price+case when s='Large' then 8000 else 0 end);
  lines:=lines||jsonb_build_object('name',pr.name,'size',s,'qty',q,'note',left(i->>'note',200));
 end loop;
 insert into orders(code,name,phone,type,table_no,note,payment,items,total) values('NPL-'||upper(substr(gen_random_uuid()::text,1,6)),p->>'name',p->>'phone',p->>'type',case when p->>'type'='Dine In' then (p->>'table')::int end,p->>'note',left(p->>'payment',30),lines,t) returning id into oid;
 return oid;
end$$;
create function get_order(oid uuid) returns json language sql security definer set search_path=public as $$select json_build_object('code',code,'status',status,'total',total) from orders where id=oid$$;
insert into products(name,description,price,category,image,rating,bestseller) values
('Midnight Latte','Espresso, susu, dan vanila.',38000,'Signature Coffee','1509042239860-f550ce710b93',4.9,true),
('Naupal Cappuccino','Espresso dengan foam lembut.',35000,'Signature Coffee','1572442388796-11668a67e53d',4.8,true),
('Chocolate Velvet','Cokelat pekat dan susu.',34000,'Non Coffee','1542990253-0d0f5be5f0ed',4.7,false),
('Jasmine Tea','Teh melati yang ringan.',25000,'Tea Collection','1556679343-c7306c1976bc',4.7,false),
('Chicken Rice Bowl','Ayam panggang, nasi, sayur.',52000,'Main Course','1546069901-ba9599a7e63c',4.8,true),
('French Fries','Kentang renyah bergaram laut.',28000,'Snacks','1573080496219-bb080dd4f877',4.6,false),
('Berry Cheesecake','Cheesecake dengan buah beri.',42000,'Dessert','1533134242443-d4fd215305ad',4.9,true);
