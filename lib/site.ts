import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { asLang, digits, LANG_COOKIE, localize, translator } from "./i18n";
import { getSettings } from "./settings";

// অ্যাডমিনে বদলালে সর্বোচ্চ ৩০ সেকেন্ডে সাইটে দেখাবে
const cachedSettings = unstable_cache(getSettings, ["site-settings"], { revalidate: 30 });

export async function getLang() {
  return asLang((await cookies()).get(LANG_COOKIE)?.value);
}

// পেজের জন্য: c = বাছাই করা ভাষায় তথ্য, raw = মূল বাংলা তথ্য (স্লিপ ও ফ্রেমে লাগে)
export async function getSite() {
  const [lang, raw] = await Promise.all([getLang(), cachedSettings()]);
  return { lang, raw, c: localize(raw, lang), t: translator(lang), n: digits(lang) };
}
