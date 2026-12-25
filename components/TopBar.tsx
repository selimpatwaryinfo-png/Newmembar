"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "./Icons";
import { useLang } from "./LangProvider";
import { markaLabel } from "@/lib/marka";

type Props = { name: string; ward: string; marka: string; markaImage: string; slip: boolean };

export default function TopBar({ name, ward, marka, markaImage, slip }: Props) {
  const { lang, t, setLang } = useLang();
  const path = usePathname();
  const home = path === "/";
  return (
    <header className="topbar">
      <div className="topbar-in">
        <Link href="/" className={home ? "brand" : "brand inner"} aria-label={home ? undefined : t("হোমপেজে যান", "Go to the home page")}>
          {!home && <ArrowLeft size={22} />}
          <img src={markaImage} alt="" />
          <div>
            <b>{name}</b>
            <small>{markaLabel(t, marka, ward)}</small>
          </div>
        </Link>
        <div className="topbar-act">
          {slip && path !== "/slip" && <Link href="/slip" className="pill">{t("ভোটার স্লিপ", "Voter slip")}</Link>}
          <button type="button" className="lang-btn" onClick={() => setLang(lang === "en" ? "bn" : "en")} aria-label={t("Switch to English", "বাংলায় দেখুন")}>{t("EN", "বাংলা")}</button>
        </div>
      </div>
    </header>
  );
}
