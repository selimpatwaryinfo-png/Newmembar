import { candidate } from "./candidate";
import { supabase } from "./supabase";

export type Settings = typeof candidate;
export const defaultSettings: Settings = candidate;

export function mergeSettings(data: unknown): Settings {
  const d = (data && typeof data === "object" ? data : {}) as Partial<Settings>;
  const out = { ...defaultSettings } as Record<string, unknown>;
  for (const [k, v] of Object.entries(d)) {
    if (!(k in defaultSettings)) continue;
    if (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "") out[k] = v;
  }
  out.en = { ...defaultSettings.en, ...(d.en ?? {}) };
  return out as Settings;
}

// সার্ভারে সেটিংস আনে; ডাটাবেস না থাকলে candidate.ts-এর মান দেখায়
export async function getSettings(): Promise<Settings> {
  if (!supabase) return defaultSettings;
  const { data, error } = await supabase.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error || !data) return defaultSettings;
  return mergeSettings(data.data);
}
