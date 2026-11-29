import { createClient } from "npm:@supabase/supabase-js@2";

export const svc = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

export async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const db = svc();
  const { data } = await db.auth.getUser(token);
  return data.user ?? null;
}

export async function withinRate(db: any, user: string, action: string, limit: number, win = 60) {
  const { data } = await db.rpc("bump_rate", { p_key: `${user}:${action}`, p_limit: limit, p_window: win });
  return data === true;
}
