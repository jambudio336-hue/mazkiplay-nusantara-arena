import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);
  const user = await requireUser(req);
  if (!user) return json({ ok: false }, 401);
  const body = await req.json().catch(() => ({}));
  const skinId = typeof body.skinId === "string" ? body.skinId : "";
  if (!/^[a-z0-9-]{3,64}$/.test(skinId)) return json({ ok: false, reason: "invalid" }, 400);
  const db = svc();
  if (!(await withinRate(db, user.id, "skin-buy", 12, 60))) return json({ ok: false, reason: "rate" }, 429);
  const { data, error } = await db.rpc("buy_skin_transaction", { p_user: user.id, p_skin: skinId });
  if (error) return json({ ok: false, reason: "transaction_failed" }, 500);
  const result = data ?? { ok: false, reason: "unknown" };
  const status = result.ok ? 200 : result.reason === "poor" ? 402 : result.reason === "not_found" ? 404 : 409;
  return json(result, status);
});