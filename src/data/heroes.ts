export type SkillType = "projectile" | "dash" | "aoe" | "heal" | "buff";
export interface Skill { name: string; type: SkillType; cd: number; power: number; range: number; radius: number }
export interface Hero {
  id: string; name: string; role: string; weapon: string; passive: string;
  hp: number; atk: number; speed: number; color: number; skills: [Skill, Skill, Skill];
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

export const byId = (id: string) => HEROES.find((h) => h.id === id) ?? HEROES[0];
