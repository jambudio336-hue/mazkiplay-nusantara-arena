import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

const COST = 60;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false }, 401);
  const db = svc();
  if (!(await withinRate(db, user.id, "gacha", 30, 60))) return json({ ok: false, reason: "rate" }, 429);

  const { data: prof } = await db.from("profiles").select("diamonds, pity").eq("id", user.id).single();
  if (!prof) return json({ ok: false }, 500);
  if (prof.diamonds < COST) return json({ ok: false, reason: "poor" }, 402);

  const { data: all } = await db.from("heroes").select("id, price_diamond");
  const { data: owned } = await db.from("hero_owned").select("hero_id").eq("user_id", user.id);
  const ownedSet = new Set((owned ?? []).map((o) => o.hero_id));
  const pool = (all ?? []).filter((h) => !ownedSet.has(h.id));
  if (pool.length === 0) return json({ ok: false, reason: "complete" });

  const guaranteed = prof.pity + 1 >= 40;
  const epic = pool.filter((h) => h.price_diamond > 0);
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (guaranteed && epic.length) pick = epic[Math.floor(Math.random() * epic.length)];

  await db.from("profiles").update({ diamonds: prof.diamonds - COST, pity: guaranteed ? 0 : prof.pity + 1 }).eq("id", user.id);
  await db.rpc("grant_hero", { p_user: user.id, p_hero: pick.id });
  await db.from("gacha_log").insert({ user_id: user.id, hero_id: pick.id, rarity: pick.price_diamond > 0 ? "epic" : "rare" });

  return json({ ok: true, heroId: pick.id, rarity: pick.price_diamond > 0 ? "epic" : "rare", pity: guaranteed ? 0 : prof.pity + 1 });
});
