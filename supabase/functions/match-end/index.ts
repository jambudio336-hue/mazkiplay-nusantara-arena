import { svc, requireUser, withinRate } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);

  const user = await requireUser(req);
  if (!user) return json({ ok: false, reason: "unauth" }, 401);

  const body = await req.json().catch(() => null);
  const matchId = typeof body?.matchId === "string" ? body.matchId : "";
  const winnerTeam = body?.winnerTeam;
  if (!matchId || !Number.isInteger(winnerTeam) || ![0, 1].includes(winnerTeam)) {
    return json({ ok: false, reason: "invalid_payload" }, 400);
  }

  const db = svc();
  if (!(await withinRate(db, user.id, "match-end", 5, 60))) {
    return json({ ok: false, reason: "rate" }, 429);
  }

  const { data: roster, error: rosterError } = await db
    .from("match_players")
    .select("user_id, team")
    .eq("match_id", matchId)
    .not("user_id", "is", null);
  if (rosterError) return json({ ok: false, reason: "db" }, 500);
  if (!roster?.some((player) => player.user_id === user.id)) {
    return json({ ok: false, reason: "not_a_player" }, 403);
  }

  // Conditional update makes settlement one-shot; a second report cannot mint rewards again.
  const { data: settled, error: settleError } = await db
    .from("matches")
    .update({ status: "done", winner_team: winnerTeam, ended_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("status", "live")
    .select("id")
    .maybeSingle();
  if (settleError) return json({ ok: false, reason: "db" }, 500);
  if (!settled) return json({ ok: false, reason: "settled" }, 409);

  const submittedStats = Array.isArray(body?.players) ? body.players : [];
  const safeStats = new Map<string, { kills: number; deaths: number }>();
  for (const entry of submittedStats) {
    if (typeof entry?.userId !== "string" || !roster.some((player) => player.user_id === entry.userId)) continue;
    const kills = Number.isInteger(entry.kills) ? Math.max(0, Math.min(1000, entry.kills)) : 0;
    const deaths = Number.isInteger(entry.deaths) ? Math.max(0, Math.min(1000, entry.deaths)) : 0;
    safeStats.set(entry.userId, { kills, deaths });
  }

  const realPlayers = roster.filter((player) => player.user_id);
  const mvp = realPlayers
    .filter((player) => player.team === winnerTeam)
    .sort((a, b) => (safeStats.get(b.user_id!)?.kills ?? 0) - (safeStats.get(a.user_id!)?.kills ?? 0))[0]?.user_id;

  for (const player of realPlayers) {
    const playerId = player.user_id!;
    const stats = safeStats.get(playerId) ?? { kills: 0, deaths: 0 };
    const { error: rewardError } = await db.rpc("grant_reward", {
      p_user: playerId,
      p_win: player.team === winnerTeam,
      p_mvp: playerId === mvp,
    });
    if (rewardError) return json({ ok: false, reason: "reward_pending" }, 500);
    await db.from("match_players").update({
      kills: stats.kills,
      deaths: stats.deaths,
      is_mvp: playerId === mvp,
    }).eq("match_id", matchId).eq("user_id", playerId);
  }

  return json({ ok: true, mvp: mvp ?? null });
});
