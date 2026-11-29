import { sb } from "./supabase";

export async function loginGoogle() {
  if (!sb) return { offline: true };
  return sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin, queryParams: { prompt: "select_account" } },
  });
}

export async function logout() {
  await sb?.auth.signOut();
}
