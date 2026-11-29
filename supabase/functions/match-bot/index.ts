import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

const BOT_HEROES = ["gareng", "gatotkaca", "petruk", "arjuna", "semar", "wiro"];
const pick = (i: number) => BOT_HEROES[i % BOT_HEROES.length];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false, reason: "unauth" }, 401);

  const body = await req.json().catch(() => ({}));
  const heroId = typeof body.heroId === "string" ? body.heroId : "wiro";

  const db = svc();
  if (!(await withinRate(db, user.id, "match-bot", 15, 60))) return json({ ok: false, reason: "rate" }, 429);

  const { data: active } = await db.from("match_players")
    .select("match_id, matches!inner(status)")
    .eq("user_id", user.id)
    .eq("matches.status", "live")
    .limit(1);

  const { data: match, error } = await db.from("matches")
    .insert({ mode: "casual", status: "live" })
    .select("id")
    .single();
  if (error || !match) return json({ ok: false, reason: "db" }, 500);

  const rows = [{ match_id: match.id, user_id: user.id, hero_id: heroId, team: 0, slot: 0, is_bot: false }];
  let n = 0;
  for (let slot = 1; slot < 3; slot++) {
    rows.push({ match_id: match.id, user_id: null as any, hero_id: pick(n++), team: 0, slot, is_bot: true });
  }
  for (let slot = 3; slot < 6; slot++) {
    rows.push({ match_id: match.id, user_id: null as any, hero_id: pick(n++), team: 1, slot, is_bot: true });
  }

  await db.from("match_players").insert(rows);
  await db.from("queue").delete().eq("user_id", user.id).is("match_id", null);

  const botSlots = rows.filter((r) => r.is_bot).map((r) => ({ team: r.team, heroId: r.hero_id }));

  return json({
    ok: true,
    matchId: match.id,
    team: 0,
    botSlots,
    alreadyInMatch: (active?.length ?? 0) > 0,
  });
});
