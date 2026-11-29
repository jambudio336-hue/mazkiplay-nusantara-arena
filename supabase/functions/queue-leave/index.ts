import { svc, requireUser } from "../_shared/auth.ts";
import { json, preflight } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();
  const user = await requireUser(req);
  if (!user) return json({ ok: false }, 401);
  await svc().from("queue").delete().eq("user_id", user.id).is("match_id", null);
  return json({ ok: true });
});
