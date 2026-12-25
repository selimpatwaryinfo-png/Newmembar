import { candidate } from "./candidate";
import { supabase } from "./supabase";

export type Settings = typeof candidate;
export const defaultSettings: Settings = candidate;

// টেমপ্লেটের নমুনা লেখা: ডাটাবেসে এগুলো থেকে গেলে ধরা হয় ঘরটা পূরণ করা হয়নি
const PLACEHOLDERS: Partial<Record<keyof Settings, string>> = {
  name: "প্রার্থীর নাম", ward: "০ নং ওয়ার্ড", union: "ইউনিয়ন পরিষদের নাম", upazila: "উপজেলা, জেলা",
  marka: "মার্কার নাম", pollingCenter: "ভোটকেন্দ্রের নাম",
};

// ডাটাবেসে অন্য প্রার্থীর নাম থাকলে candidate.ts-এর ব্যক্তিগত তথ্য তার সাথে মেশানো যাবে না
const OTHER_PERSON: Partial<Settings> = {
  ward: "", union: "", upazila: "", photo: "/person.jpg", pollingCenter: "", voterArea: "", phone: "", profession: "", education: "",
  father: "", mother: "", village: "", postOffice: "", thana: "", district: "", division: "", dob: "", religion: "",
};

export function mergeSettings(data: unknown): Settings {
  const d = (data && typeof data === "object" ? data : {}) as Partial<Settings>;
  const otherPerson = !!d.name && d.name !== PLACEHOLDERS.name && d.name.trim() !== defaultSettings.name;
  const out = { ...defaultSettings, ...(otherPerson ? OTHER_PERSON : {}) } as Record<string, unknown>;
  for (const [k, v] of Object.entries(d)) {
    if (!(k in defaultSettings) || k === "en") continue;
    if (v === PLACEHOLDERS[k as keyof Settings]) continue;
    if (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "") out[k] = v;
  }
  // বাংলা লেখাটা বদলানো হলে তার পুরনো ইংরেজি আর দেখাই না
  const en = { ...defaultSettings.en };
  for (const k of Object.keys(en) as (keyof Settings["en"])[]) {
    const own = d.en?.[k];
    en[k] = own || (!otherPerson && JSON.stringify(out[k]) === JSON.stringify(defaultSettings[k]) ? en[k] : "");
  }
  out.en = en;
  return out as Settings;
}

// সার্ভারে সেটিংস আনে; ডাটাবেস না থাকলে candidate.ts-এর মান দেখায়
export async function getSettings(): Promise<Settings> {
  if (!supabase) return defaultSettings;
  const { data, error } = await supabase.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error || !data) return defaultSettings;
  return mergeSettings(data.data);
}
