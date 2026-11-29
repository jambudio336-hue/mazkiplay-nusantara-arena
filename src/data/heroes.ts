export type SkillType = "projectile" | "dash" | "aoe" | "heal" | "buff";
export interface Skill { name: string; type: SkillType; cd: number; power: number; range: number; radius: number }
export interface Hero {
  id: string; name: string; role: string; weapon: string; passive: string;
  hp: number; atk: number; speed: number; color: number; skills: [Skill, Skill, Skill];
  faction?: string; priceCoin?: number; free?: boolean; exclusive?: boolean; lore?: string;
}

const s = (name: string, type: SkillType, cd: number, power: number, range: number, radius = 0): Skill =>
  ({ name, type, cd, power, range, radius });

export const HEROES: Hero[] = [
  { id: "wiro", name: "Wiro Sableng", role: "assassin", weapon: "Kapak 212", passive: "Naga Geni",
    hp: 2400, atk: 180, speed: 250, color: 0xd9482f,
    skills: [s("Tebasan 212", "dash", 6000, 320, 220), s("Aji Naga Geni", "aoe", 9000, 260, 200, 140), s("Murka Geni", "buff", 22000, 60, 0)] },
  { id: "gatotkaca", name: "Gatotkaca", role: "fighter", weapon: "Kotang Antakusuma", passive: "Otot Kawat",
    hp: 3200, atk: 140, speed: 225, color: 0x3f7fb5,
    skills: [s("Terbang", "dash", 8000, 200, 300), s("Hantaman Baja", "aoe", 8000, 240, 160, 120), s("Tulang Besi", "buff", 24000, 80, 0)] },
  { id: "semar", name: "Semar", role: "support", weapon: "Kudi", passive: "Sabda Aura",
    hp: 3000, atk: 90, speed: 210, color: 0x8a6fbf,
    skills: [s("Sabda Sejuk", "heal", 9000, 420, 260), s("Kudi Pusaka", "projectile", 5000, 180, 420), s("Pangkuan Hyang", "buff", 26000, 70, 0)] },
  { id: "petruk", name: "Petruk", role: "mage", weapon: "Kantong Ajaib", passive: "Ilmu Lempar",
    hp: 2600, atk: 150, speed: 230, color: 0x35a08a,
    skills: [s("Lempar Batu", "projectile", 3500, 210, 460), s("Kantong Maut", "aoe", 8500, 280, 220, 150), s("Kentut Belerang", "aoe", 20000, 340, 0, 200)] },
  { id: "gareng", name: "Gareng", role: "tank", weapon: "Cakil", passive: "Perisai Cangkang",
    hp: 3600, atk: 100, speed: 205, color: 0xbf8a3f,
    skills: [s("Tameng Cangkang", "buff", 14000, 90, 0), s("Hentakan", "aoe", 7000, 180, 140, 130), s("Benteng Semar", "buff", 26000, 120, 0)] },
  { id: "arjuna", name: "Arjuna", role: "marksman", weapon: "Panah Pasopati", passive: "Ambalat",
    hp: 2300, atk: 170, speed: 240, color: 0x5fae4f,
    skills: [s("Panah Cepat", "projectile", 2500, 190, 520), s("Hujan Panah", "aoe", 10000, 240, 300, 160), s("Pasopati", "projectile", 24000, 620, 700)] },
];


const extra = (id:string,name:string,role:string,weapon:string,passive:string,hp:number,atk:number,speed:number,color:number,faction:string,priceCoin:number):Hero => ({
 id,name,role,weapon,passive,hp,atk,speed,color,faction,priceCoin,
 skills:[s("Serangan Pusaka","dash",6500,300,230),s("Gelora Nusantara","aoe",9500,280,200,150),s("Warisan Leluhur","buff",24000,100,0)]
});
HEROES.push(
 extra("raden-kian-santang","Raden Kian Santang","fighter","Pedang Pusaka","Tapak Sancang",3300,165,225,0xc28b45,"Legenda Pajajaran",18000),
 extra("prabu-siliwangi","Prabu Siliwangi","tank","Kujang Pajajaran","Auman Maung",3900,135,210,0x9b793e,"Pajajaran",26000),
 extra("si-pitung","Si Pitung","assassin","Golok Betawi","Langkah Seribu",2600,185,260,0x4b986e,"Pendekar Nusantara",15000),
 extra("mak-lampir","Mak Lampir","mage","Tongkat Seribu Arwah","Kabut Gunung",2700,195,220,0x8e5ab5,"Folklor Nusantara",22000),
 extra("sunan-gresik","Sunan Gresik","support","Tongkat Dakwah","Cahaya Maulana",3000,105,210,0xd8b66a,"Wali Songo",16000),
 extra("sunan-ampel","Sunan Ampel","support","Tongkat Ampel","Laku Utama",3100,100,210,0x78a58c,"Wali Songo",16000),
 extra("sunan-bonang","Sunan Bonang","mage","Bonang Pusaka","Gema Bonang",2600,175,225,0xb48a50,"Wali Songo",17000),
 extra("sunan-drajat","Sunan Drajat","support","Tongkat Drajat","Welas Asih",3200,110,205,0x6e9c82,"Wali Songo",16000),
 extra("sunan-kudus","Sunan Kudus","fighter","Keris Cendekia","Benteng Menara",3300,150,215,0xc18a52,"Wali Songo",17000),
 extra("sunan-giri","Sunan Giri","mage","Tongkat Giri","Pendar Giri",2700,180,225,0x70a9bd,"Wali Songo",17000),
 extra("sunan-kalijaga","Sunan Kalijaga","assassin","Keris Lurus","Laku Rahayu",2800,180,245,0x9b895e,"Wali Songo",18000),
 extra("sunan-muria","Sunan Muria","marksman","Busur Muria","Angin Muria",2600,175,240,0x6b9c91,"Wali Songo",17000),
 extra("sunan-gunung-jati","Sunan Gunung Jati","support","Tongkat Cirebon","Karomah Cirebon",3100,120,215,0x7f9fbb,"Wali Songo",18000),
 extra("gajah-mada","Gajah Mada","fighter","Keris Puputan","Sumpah Palapa",3700,155,215,0xb34d36,"Majapahit",24000),
 extra("hayam-wuruk","Hayam Wuruk","mage","Cakra Wilwatikta","Wibawa Raja",3000,180,220,0xd4a84e,"Majapahit",22000),
 extra("raden-wijaya","Raden Wijaya","assassin","Keris Singhasari","Strategi Ranggalawe",2900,185,245,0x9d5d49,"Majapahit",21000),
 extra("tribhuwana","Tribhuwana Tunggadewi","fighter","Keris Tribhuwana","Ratu Pemberani",3400,160,220,0x9a6e9c,"Majapahit",23000),
 extra("mazkiplay","MAZKIPLAY","fighter","Pusaka Sang Pencipta","FULL POWER: Aura Dominasi Nusantara",5200,260,255,0xffd700,"Hero Eksklusif",250000)
);

export const byId = (id: string) => HEROES.find((h) => h.id === id) ?? HEROES[0];
