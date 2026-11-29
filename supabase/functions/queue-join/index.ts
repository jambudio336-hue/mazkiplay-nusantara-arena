import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false, reason: "unauth" }, 401);
  const { heroId } = await req.json();
  if (!heroId) return json({ ok: false }, 400);

  const db = svc();
  if (!(await withinRate(db, user.id, "queue", 10, 60))) return json({ ok: false, reason: "rate" }, 429);

  await db.from("queue").upsert({ user_id: user.id, hero_id: heroId });

  const { data: waiting } = await db.from("queue")
    .select("user_id, hero_id")
    .is("match_id", null)
    .order("joined_at")
    .limit(6);

  if (!waiting || waiting.length < 6) return json({ ok: true, state: "waiting", size: waiting?.length ?? 1 });

  const { data: match } = await db.from("matches").insert({ mode: "casual", status: "live" }).select("id").single();
  if (!match) return json({ ok: false }, 500);

  const rows = waiting.map((w, i) => ({
    match_id: match.id, user_id: w.user_id, hero_id: w.hero_id, team: i < 3 ? 0 : 1,
  }));
  await db.from("match_players").insert(rows);
  await db.from("queue").update({ match_id: match.id }).in("user_id", waiting.map((w) => w.user_id));

  return json({ ok: true, state: "matched", matchId: match.id, team: 0 });
});
