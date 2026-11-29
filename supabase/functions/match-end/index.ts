import { createClient } from "npm:@supabase/supabase-js@2";

const svc = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false }, 405);
  const { matchId, winnerTeam, players } = await req.json();
  if (!matchId || winnerTeam == null || !Array.isArray(players)) return json({ ok: false }, 400);

  const { data: m } = await svc.from("matches").select("status").eq("id", matchId).single();
  if (!m || m.status === "done") return json({ ok: false, reason: "settled" });

  const mvp = players.filter((p: any) => p.team === winnerTeam)
    .sort((a: any, b: any) => b.kills - a.kills)[0]?.userId ?? null;

  for (const p of players) {
    if (!p.userId) continue;
    await svc.rpc("grant_reward", {
      p_user: p.userId,
      p_win: p.team === winnerTeam,
      p_mvp: p.userId === mvp,
    });
    await svc.from("match_players")
      .update({ kills: p.kills, deaths: p.deaths, is_mvp: p.userId === mvp })
      .eq("match_id", matchId).eq("user_id", p.userId);
  }

  await svc.from("matches")
    .update({ status: "done", winner_team: winnerTeam, ended_at: new Date().toISOString() })
    .eq("id", matchId);

  return json({ ok: true, mvp });
});
