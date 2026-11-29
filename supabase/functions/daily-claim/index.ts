import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false }, 401);
  const db = svc();
  if (!(await withinRate(db, user.id, "daily", 1, 82800))) return json({ ok: false, reason: "claimed" }, 429);

  await db.rpc("grant_reward", { p_user: user.id, p_win: true, p_mvp: false });
  await db.from("profiles").update({ diamonds: (await db.from("profiles").select("diamonds").eq("id", user.id).single()).data!.diamonds + 25 }).eq("id", user.id);
  await db.from("ledger").insert({ user_id: user.id, currency: "diamond", delta: 25, reason: "daily" });
  return json({ ok: true });
});
