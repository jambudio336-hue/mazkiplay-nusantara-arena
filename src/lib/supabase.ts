import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON, SUPABASE_URL, ONLINE } from "../config/env";

export const sb = ONLINE
  ? createClient(SUPABASE_URL, SUPABASE_ANON, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

export async function profile() {
  if (!sb) return null;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return null;
  const { data } = await sb.from("profiles").select("*").eq("id", u.user.id).single();
  return data;
}
