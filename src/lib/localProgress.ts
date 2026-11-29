import { HEROES } from "../data/heroes";
import { SKINS } from "../data/skins";

const KEY = "mazkiplay.nusantara.progress.v1";
export interface LocalProgress {
  coins: number;
  ownedHeroes: string[];
  ownedSkins: string[];
  skillLevels: Record<string, number>;
  matches: number;
  wins: number;
}
const initial = (): LocalProgress => ({
  coins: 12000,
  ownedHeroes: ["wiro", "gatotkaca", "semar", "petruk", "gareng", "arjuna"],
  ownedSkins: [],
  skillLevels: {},
  matches: 0,
  wins: 0,
});
export function getLocalProgress(): LocalProgress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial();
    const parsed = JSON.parse(raw) as Partial<LocalProgress>;
    return { ...initial(), ...parsed };
  } catch { return initial(); }
}
function save(p: LocalProgress) { localStorage.setItem(KEY, JSON.stringify(p)); return p; }
export function awardLocalMatch(win: boolean, kills: number) {
  const p = getLocalProgress();
  p.matches += 1;
  if (win) p.wins += 1;
  p.coins += Math.max(100, (win ? 500 : 180) + Math.max(0, kills) * 60);
  return save(p);
}
export function buyLocalHero(heroId: string) {
  const p = getLocalProgress();
  const hero = HEROES.find(h => h.id === heroId);
  if (!hero) return "missing";
  if (p.ownedHeroes.includes(heroId)) return "owned";
  const cost = hero.priceCoin ?? 8000;
  if (p.coins < cost) return "poor";
  p.coins -= cost; p.ownedHeroes.push(heroId); save(p); return "ok";
}
export function buyLocalSkin(skinId: string) {
  const p = getLocalProgress();
  const skin = SKINS.find(s => s.id === skinId);
  if (!skin) return "missing";
  if (p.ownedSkins.includes(skinId)) return "owned";
  if (skin.tier === "premium") return "premium";
  const cost = skin.priceCoin ?? 0;
  if (p.coins < cost) return "poor";
  p.coins -= cost; p.ownedSkins.push(skinId); save(p); return "ok";
}
export function upgradeLocalSkill(heroId: string, slot: number) {
  const p = getLocalProgress();
  const key = heroId + ":" + slot;
  const level = p.skillLevels[key] ?? 0;
  if (level >= 10) return "max";
  if (!p.ownedHeroes.includes(heroId)) return "locked";
  const cost = 500 * (level + 1) ** 2;
  if (p.coins < cost) return "poor";
  p.coins -= cost; p.skillLevels[key] = level + 1; save(p);
  return "ok";
}
export function getLocalSkillLevel(heroId: string, slot: number) {
  return getLocalProgress().skillLevels[heroId + ":" + slot] ?? 0;
}
