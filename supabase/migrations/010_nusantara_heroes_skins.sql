insert into heroes (id,name,role,weapon,passive,base_hp,base_atk,price_coin,price_diamond) values
('raden-kian-santang','Raden Kian Santang','fighter','Pedang Pusaka','Tapak Sancang',3300,165,18000,0),
('prabu-siliwangi','Prabu Siliwangi','tank','Kujang Pajajaran','Auman Maung',3900,135,26000,0),
('si-pitung','Si Pitung','assassin','Golok Betawi','Langkah Seribu',2600,185,15000,0),
('mak-lampir','Mak Lampir','mage','Tongkat Seribu Arwah','Kabut Gunung',2700,195,22000,0),
('sunan-gresik','Sunan Gresik','support','Tongkat Dakwah','Cahaya Maulana',3000,105,16000,0),
('sunan-ampel','Sunan Ampel','support','Tongkat Ampel','Laku Utama',3100,100,16000,0),
('sunan-bonang','Sunan Bonang','mage','Bonang Pusaka','Gema Bonang',2600,175,17000,0),
('sunan-drajat','Sunan Drajat','support','Tongkat Drajat','Welas Asih',3200,110,16000,0),
('sunan-kudus','Sunan Kudus','fighter','Keris Cendekia','Benteng Menara',3300,150,17000,0),
('sunan-giri','Sunan Giri','mage','Tongkat Giri','Pendar Giri',2700,180,17000,0),
('sunan-kalijaga','Sunan Kalijaga','assassin','Keris Lurus','Laku Rahayu',2800,180,18000,0),
('sunan-muria','Sunan Muria','marksman','Busur Muria','Angin Muria',2600,175,17000,0),
('sunan-gunung-jati','Sunan Gunung Jati','support','Tongkat Cirebon','Karomah Cirebon',3100,120,18000,0),
('gajah-mada','Gajah Mada','fighter','Keris Puputan','Sumpah Palapa',3700,155,24000,0),
('hayam-wuruk','Hayam Wuruk','mage','Cakra Wilwatikta','Wibawa Raja',3000,180,22000,0),
('raden-wijaya','Raden Wijaya','assassin','Keris Singhasari','Strategi Ranggalawe',2900,185,21000,0),
('tribhuwana','Tribhuwana Tunggadewi','fighter','Keris Tribhuwana','Ratu Pemberani',3400,160,23000,0),
('mazkiplay','MAZKIPLAY','fighter','Pusaka Sang Pencipta','FULL POWER: Aura Dominasi Nusantara',5200,260,250000,0)
on conflict(id) do update set name=excluded.name,role=excluded.role,weapon=excluded.weapon,passive=excluded.passive,base_hp=excluded.base_hp,base_atk=excluded.base_atk,price_coin=excluded.price_coin,price_diamond=0;

create table if not exists hero_skins(id text primary key,hero_id text not null references heroes(id) on delete cascade,name text not null,tier text not null check(tier in ('free','coin','premium')),price_coin bigint not null default 0 check(price_coin>=0),rarity text not null,description text not null);
create table if not exists skin_owned(user_id uuid not null references profiles(id) on delete cascade,skin_id text not null references hero_skins(id) on delete cascade,acquired_at timestamptz not null default now(),primary key(user_id,skin_id));
alter table hero_skins enable row level security; alter table skin_owned enable row level security;
create policy "catalog skins readable" on hero_skins for select to anon,authenticated using(true);
create policy "users read own skins" on skin_owned for select to authenticated using(auth.uid()=user_id);
revoke insert,update,delete on hero_skins,skin_owned from anon,authenticated; grant select on hero_skins to anon,authenticated; grant select on skin_owned to authenticated;
insert into hero_skins(id,hero_id,name,tier,price_coin,rarity,description) values
('wiro-default','wiro','Pendekar 212','free',0,'Common','Tampilan klasik Wiro.'),
('wiro-naga-emas','wiro','Naga Emas','coin',12000,'Epic','Aura naga berlapis emas.'),
('gatot-bima-sakti','gatotkaca','Bima Sakti','coin',18000,'Epic','Zirah kosmik biru.'),
('siliwangi-maung-putih','prabu-siliwangi','Maung Putih','coin',26000,'Legendary','Busana raja Pajajaran.'),
('pitung-jago-betawi','si-pitung','Jago Betawi','free',0,'Common','Busana pendekar Betawi.'),
('mak-lampir-ratu-kabut','mak-lampir','Ratu Kabut','coin',24000,'Epic','Jubah kabut mistis.'),
('gajah-mada-mahapati','gajah-mada','Mahapatih Wilwatikta','coin',22000,'Rare','Busana kebesaran Majapahit.'),
('mazkiplay-cosmic','mazkiplay','Cosmic Overlord','premium',0,'Legendary','Skin premium eksklusif.')
on conflict(id) do update set hero_id=excluded.hero_id,name=excluded.name,tier=excluded.tier,price_coin=excluded.price_coin,rarity=excluded.rarity,description=excluded.description;
create or replace function buy_skin_transaction(p_user uuid,p_skin text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_skin hero_skins%rowtype; v_coins bigint;
begin
 select * into v_skin from hero_skins where id=p_skin;
 if not found then return jsonb_build_object('ok',false,'reason','not_found'); end if;
 if v_skin.tier='premium' then return jsonb_build_object('ok',false,'reason','premium_unavailable'); end if;
 if exists(select 1 from skin_owned where user_id=p_user and skin_id=p_skin) then return jsonb_build_object('ok',false,'reason','owned'); end if;
 select coins into v_coins from profiles where id=p_user for update;
 if not found then return jsonb_build_object('ok',false,'reason','profile_missing'); end if;
 if v_skin.tier='coin' and v_coins<v_skin.price_coin then return jsonb_build_object('ok',false,'reason','poor'); end if;
 if v_skin.tier='coin' then update profiles set coins=coins-v_skin.price_coin where id=p_user; end if;
 insert into skin_owned(user_id,skin_id) values(p_user,p_skin) on conflict do nothing;
 return jsonb_build_object('ok',true,'skinId',p_skin,'spent',case when v_skin.tier='coin' then v_skin.price_coin else 0 end);
end $$;
revoke all on function buy_skin_transaction(uuid,text) from public,anon,authenticated;
grant execute on function buy_skin_transaction(uuid,text) to service_role;
