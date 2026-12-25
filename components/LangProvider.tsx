"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { digits, LANG_COOKIE, translator, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("bn");

export default function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang() {
  const lang = useContext(LangContext);
  const router = useRouter();
  function setLang(next: Lang) {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    router.refresh();
  }
  return { lang, t: translator(lang), n: digits(lang), setLang };
}
