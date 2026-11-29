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


const kits: Record<string, [Skill, Skill, Skill]> = {
 "raden-kian-santang":[s("Tapak Sancang","dash",6500,340,260),s("Pukulan Sancang","aoe",10000,390,180,150),s("Pedang Kian Santang","projectile",26000,760,520)],
 "prabu-siliwangi":[s("Auman Maung","buff",14000,95,0),s("Cakar Pajajaran","aoe",9000,360,190,160),s("Maung Siliwangi","dash",28000,680,320)],
 "si-pitung":[s("Langkah Seribu","dash",5000,280,320),s("Golok Betawi","projectile",7000,410,430),s("Pukulan Tujuh Penjuru","aoe",22000,690,210,180)],
 "mak-lampir":[s("Kabut Gunung","aoe",8000,330,230,190),s("Panggil Arwah","projectile",6500,390,520),s("Kutukan Seribu Tahun","aoe",26000,820,260,230)],
 "sunan-gresik":[s("Cahaya Maulana","heal",9000,520,260),s("Nasihat Maulana","buff",15000,110,0),s("Pendar Gresik","aoe",24000,520,240,200)],
 "sunan-ampel":[s("Laku Utama","buff",12000,100,0),s("Benteng Ampel","heal",10000,480,260),s("Sembilan Cahaya","aoe",25000,560,250,200)],
 "sunan-bonang":[s("Gema Bonang","aoe",7000,360,230,180),s("Nada Wali","projectile",6000,420,520),s("Resonansi Bonang","aoe",23000,780,280,220)],
 "sunan-drajat":[s("Welas Asih","heal",8500,580,280),s("Tangan Drajat","buff",14000,120,0),s("Pancaran Drajat","aoe",24000,540,250,200)],
 "sunan-kudus":[s("Benteng Menara","buff",13000,130,0),s("Keris Kudus","dash",7500,390,250),s("Tebasan Menara","aoe",24000,720,210,170)],
 "sunan-giri":[s("Pendar Giri","projectile",5500,390,540),s("Gelombang Giri","aoe",9000,420,250,190),s("Cahaya Giri Kedaton","aoe",25000,790,280,220)],
 "sunan-kalijaga":[s("Laku Rahayu","dash",5500,330,300),s("Keris Lurus","projectile",6500,430,480),s("Bayang Kalijaga","aoe",24000,760,220,190)],
 "sunan-muria":[s("Angin Muria","projectile",5000,390,560),s("Panah Lereng","aoe",9500,420,320,170),s("Hujan Muria","aoe",24000,740,350,210)],
 "sunan-gunung-jati":[s("Karomah Cirebon","heal",9000,540,280),s("Gelombang Cirebon","projectile",6500,410,500),s("Cahaya Gunung Jati","aoe",25000,720,270,220)],
 "gajah-mada":[s("Sumpah Palapa","buff",14000,150,0),s("Keris Puputan","dash",7000,420,260),s("Amukti Palapa","aoe",26000,820,240,200)],
 "hayam-wuruk":[s("Wibawa Raja","buff",13000,140,0),s("Cakra Wilwatikta","projectile",6500,440,520),s("Titah Majapahit","aoe",25000,780,280,230)],
 "raden-wijaya":[s("Strategi Ranggalawe","dash",5500,360,300),s("Keris Singhasari","projectile",6500,450,480),s("Serangan Rimba","aoe",24000,760,220,190)],
 "tribhuwana":[s("Ratu Pemberani","buff",13000,135,0),s("Keris Tribhuwana","dash",7000,420,250),s("Amarah Tribhuwana","aoe",25000,790,240,200)],
 "mazkiplay":[s("Dominasi Nusantara","buff",18000,220,0),s("Gelombang Sang Pencipta","aoe",12000,900,320,260),s("MAZKIPLAY: KIAMAT ARENA","aoe",42000,1800,420,340)]
};
const extra = (id:string,name:string,role:string,weapon:string,passive:string,hp:number,atk:number,speed:number,color:number,faction:string,priceCoin:number):Hero => ({
 id,name,role,weapon,passive,hp,atk,speed,color,faction,priceCoin,exclusive:id==="mazkiplay",
 skills:kits[id] ?? [s("Serangan Pusaka","dash",6500,300,230),s("Gelora Nusantara","aoe",9500,280,200,150),s("Warisan Leluhur","buff",24000,100,0)]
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
