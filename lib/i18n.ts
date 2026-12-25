// বাংলা/ইংরেজি: পেজের লেখা দুই ভাষায় t("বাংলা", "English") দিয়ে লেখা হয়
import { toBn, toEn } from "./bn";
import type { Settings } from "./settings";

export type Lang = "bn" | "en";
export const LANG_COOKIE = "lang";
export const asLang = (v: string | undefined): Lang => (v === "en" ? "en" : "bn");

export type T = (bn: string, en: string) => string;
export const translator = (lang: Lang): T => (bn, en) => (lang === "en" ? en : bn);
// সংখ্যা: বাংলায় ১২, ইংরেজিতে 12
export const digits = (lang: Lang) => (n: string | number) => (lang === "en" ? toEn(String(n)) : toBn(n));

const MONTHS: Record<Lang, string[]> = {
  bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
export const months = (lang: Lang) => MONTHS[lang];

export function longDate(iso: string, lang: Lang) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const bd = new Date(d.getTime() + 6 * 3600 * 1000); // বাংলাদেশ সময়
  const n = digits(lang);
  return `${n(bd.getUTCDate())} ${MONTHS[lang][bd.getUTCMonth()]} ${n(bd.getUTCFullYear())}`;
}

// অ্যাডমিনে ইংরেজি না দিলেও এই প্রচলিত লেখাগুলোর ইংরেজি দেখাই
const COMMON: Record<string, string> = {
  "প্রার্থীর নাম": "Candidate's name",
  "সাধারণ সদস্য (মেম্বার) পদপ্রার্থী": "Candidate for General Member",
  "ইউনিয়ন পরিষদের নাম": "Name of the Union Parishad",
  "উপজেলা, জেলা": "Upazila, District",
  "মার্কার নাম": "Symbol name",
  "ভোটকেন্দ্রের নাম": "Name of the polling centre",
  "আপনার একটি ভোট, এলাকার উন্নয়ন": "Your one vote, our area's progress",
  "সভাপতি": "President", "সহ-সভাপতি": "Vice-President", "সাধারণ সম্পাদক": "General Secretary", "সাংগঠনিক সম্পাদক": "Organising Secretary", "সদস্য": "Member",
  "ইসলাম": "Islam", "হিন্দু": "Hinduism", "সনাতন": "Hinduism", "বৌদ্ধ": "Buddhism", "খ্রিস্টান": "Christianity",
  "বাংলাদেশী": "Bangladeshi", "বাংলাদেশি": "Bangladeshi", "ব্যবসায়ী": "Business", "ব্যবসা": "Business", "কৃষক": "Farmer", "শিক্ষক": "Teacher", "স্নাতক": "Graduate",
};
const COMMON_NFC = new Map(Object.entries(COMMON).map(([k, v]) => [k.normalize("NFC"), v]));

function autoEnglish(v: string): string {
  const s = v.trim().normalize("NFC");
  const known = COMMON_NFC.get(s);
  if (known) return known;
  const ward = s.match(new RegExp("^([০-৯0-9]+)\\s*নং\\s*ওয়ার্ড$".normalize("NFC")));
  if (ward) return `Ward No. ${toEn(ward[1])}`;
  return /^[০-৯0-9\s/.\-–]+$/.test(s) ? toEn(s) : v;
}

export type EnKey = keyof Settings["en"];

// ইংরেজিতে দেখার সময় প্রার্থীর তথ্যে অ্যাডমিনের ইংরেজি লেখা বসাই; না থাকলে বাংলাটাই থাকে
export function localize(c: Settings, lang: Lang): Settings {
  if (lang === "bn") return c;
  const out = { ...c } as Record<string, unknown>;
  for (const k of Object.keys(c.en) as EnKey[]) {
    if (k === "political" || k === "manifestoText") continue;
    out[k] = c.en[k].trim() || autoEnglish(c[k]);
  }
  out.political = c.en.political.trim()
    ? parsePolitical(c.en.political)
    : c.political.map((x) => ({ ...x, role: autoEnglish(x.role), period: autoEnglish(x.period) }));
  return out as Settings;
}

// প্রতি লাইনে: পদ | সংগঠন | সময় (বর্তমান পদে "বর্তমান" বা "present")
export function parsePolitical(text: string): Settings["political"] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [role = "", org = "", period = ""] = l.split("|").map((x) => x.trim());
    return { role, org, period, current: /বর্তমান|present|current/i.test(period) };
  });
}
