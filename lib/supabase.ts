import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// কেউ ভুল করে শেষে /rest/v1/ দিলেও যেন কাজ করে
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// পাবলিক পেজের জন্য (লগইন লাগে না)
export const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

// অ্যাডমিন প্যানেলের জন্য (লগইন মনে রাখে)
let adminClient: SupabaseClient | null = null;
export function getAdminClient() {
  if (!url || !key) return null;
  if (!adminClient) adminClient = createClient(url, key, { auth: { persistSession: true, storageKey: "admin-auth" } });
  return adminClient;
}
