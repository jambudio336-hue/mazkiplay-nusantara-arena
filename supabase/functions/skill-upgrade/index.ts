import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);
  const user = await requireUser(req);
  if (!user) return json({ ok: false, reason: "auth" }, 401);
  let body: { heroId?: string; skillSlot?: number };
  try { body = await req.json(); } catch { return json({ ok: false, reason: "json" }, 400); }
  const heroId = String(body.heroId ?? "");
  const skillSlot = Number(body.skillSlot);
  if (!/^[a-z0-9-]{2,48}$/.test(heroId) || !Number.isInteger(skillSlot) || skillSlot < 0 || skillSlot > 2)
    return json({ ok: false, reason: "invalid" }, 400);
  const db = svc();
  if (!(await withinRate(db, user.id, "skill-upgrade", 30, 60))) return json({ ok: false, reason: "rate" }, 429);
  const { data, error } = await db.rpc("buy_skill_upgrade", { p_user: user.id, p_hero: heroId, p_slot: skillSlot });
  if (error) return json({ ok: false, reason: "server" }, 500);
  return json(data ?? { ok: false, reason: "server" }, data?.ok ? 200 : data?.reason === "poor" ? 402 : 409);
});
