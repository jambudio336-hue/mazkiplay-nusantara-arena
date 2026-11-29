import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false }, 401);
  const { heroId } = await req.json();
  const db = svc();
  if (!(await withinRate(db, user.id, "buy", 20, 60))) return json({ ok: false, reason: "rate" }, 429);

  const { data: hero } = await db.from("heroes").select("*").eq("id", heroId).single();
  if (!hero) return json({ ok: false, reason: "not_found" }, 404);

  const { data: prof } = await db.from("profiles").select("coins, diamonds").eq("id", user.id).single();
  if (!prof) return json({ ok: false }, 500);

  const useDiamond = hero.price_diamond > 0;
  const price = useDiamond ? hero.price_diamond : hero.price_coin;
  const balance = useDiamond ? prof.diamonds : prof.coins;
  if (balance < price) return json({ ok: false, reason: "poor" }, 402);

  const patch = useDiamond ? { diamonds: balance - price } : { coins: balance - price };
  await db.from("profiles").update(patch).eq("id", user.id);
  const { data: fresh } = await db.rpc("grant_hero", { p_user: user.id, p_hero: heroId });
  if (fresh !== true) {
    await db.from("profiles").update({ coins: prof.coins, diamonds: prof.diamonds }).eq("id", user.id);
    return json({ ok: false, reason: "owned" });
  }
  await db.from("purchases").insert({ user_id: user.id, sku: heroId, price, currency: useDiamond ? "diamond" : "coin" });
  return json({ ok: true, heroId });
});
