insert into heroes (id,name,role,weapon,passive,base_hp,base_atk,price_coin,price_diamond) values
('srikandi','Srikandi','marksman','Panah Sri','Hujan Panah: +8% attack speed',2250,175,12000,0),
('bima','Bima','fighter','Gada Rujakpala','Kekuatan Bumi: +20% HP',3400,150,14000,0),
('rahnawa','Rahwana','mage','Aji Wisaya','Murka Dasamuka: burn area',2500,185,0,120),
('gajahmada','Gajah Mada','tank','Keris Puputan','Sumpah Palapa: aura armor',3800,110,16000,0)
on conflict (id) do nothing;

create or replace function grant_hero(p_user uuid, p_hero text)
returns boolean language plpgsql security definer as $$
begin
  if exists (select 1 from hero_owned where user_id = p_user and hero_id = p_hero) then return false; end if;
  insert into hero_owned (user_id, hero_id) values (p_user, p_hero);
  return true;
end $$;
