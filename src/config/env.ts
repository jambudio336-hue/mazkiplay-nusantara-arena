export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
export const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";
export const ONLINE = Boolean(SUPABASE_URL && SUPABASE_ANON);
