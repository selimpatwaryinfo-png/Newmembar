"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Camera, Chat, Facebook, Hand, Home, Image as ImageIcon, Megaphone, MapPin, Phone, Search, Share, Star, User, X } from "./Icons";
import { useLang } from "./LangProvider";

type Props = { slip: boolean; marka: string; phone: string; whatsapp: string; facebook: string; name: string };

export default function SiteMenu({ slip, marka, phone, whatsapp, facebook, name }: Props) {
  const { lang, t, setLang } = useLang();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  async function share() {
    const text = t(
      `${marka} মার্কায় ভোট দিন — ${name}। ${slip ? "আপনার ভোটার স্লিপ খুঁজুন:" : "বিস্তারিত দেখুন:"}`,
      `Vote for ${marka} — ${name}. ${slip ? "Find your voter slip:" : "See details:"}`,
    );
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    } catch { /* বাতিল */ }
  }

  const items: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; ext?: boolean }[] = [
    { label: t("হোম", "Home"), icon: <Home size={22} />, href: "/" },
    ...(slip ? [{ label: t("ভোটার স্লিপ", "Voter slip"), icon: <Search size={22} />, href: "/slip" }] : []),
    { label: t("ভোটকেন্দ্র", "Polling centre"), icon: <MapPin size={22} />, href: "/#center" },
    ...(phone ? [{ label: t("কল করুন", "Call"), icon: <Phone size={22} />, href: `tel:${phone}`, ext: true }] : []),
    ...(whatsapp ? [{ label: t("হোয়াটসঅ্যাপ", "WhatsApp"), icon: <Chat size={22} />, href: `https://wa.me/${whatsapp}`, ext: true }] : []),
    { label: t("শেয়ার করুন", "Share"), icon: <Share size={22} />, onClick: share },
    { label: t("অঙ্গীকারনামা", "Election pledge"), icon: <Star size={22} />, href: "/manifesto" },
    { label: t("ভোটার নির্দেশিকা", "Voter guide"), icon: <Info size={22} />, href: "/guide" },
    { label: t("প্রার্থী পরিচিতি", "About the candidate"), icon: <User size={22} />, href: "/about" },
    ...(facebook ? [{ label: t("ফেসবুক পেজ", "Facebook page"), icon: <Facebook size={22} />, href: facebook, ext: true }] : []),
    { label: t("ফটো গ্যালারি", "Photo gallery"), icon: <ImageIcon size={22} />, href: "/gallery" },
    { label: t("প্রোফাইল ফ্রেম", "Profile frame"), icon: <Camera size={22} />, href: "/frame" },
    { label: t("স্বেচ্ছাসেবক হোন", "Become a volunteer"), icon: <Hand size={22} />, href: "/volunteer" },
    { label: t("সমস্যা/দাবি জানান", "Report a problem"), icon: <Megaphone size={22} />, href: "/demand" },
  ];

  return (
    <>
      <button type="button" className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? t("মেনু বন্ধ করুন", "Close menu") : t("মেনু", "Menu")}>
        {open ? <X size={22} /> : <span className="menu-lines" aria-hidden><i /><i /><i /></span>}
        <span>{open ? t("বন্ধ", "Close") : t("মেনু", "Menu")}</span>
      </button>

      {open && (
        <div className="menu-backdrop" onClick={() => setOpen(false)}>
          <nav id="site-menu" className="menu-panel" onClick={(e) => e.stopPropagation()} aria-label={t("মেনু", "Menu")}>
            <div className="menu-lang" role="group" aria-label="ভাষা / Language">
              <button type="button" className={lang === "bn" ? "on" : ""} aria-pressed={lang === "bn"} onClick={() => { setLang("bn"); setOpen(false); }}>বাংলা</button>
              <button type="button" className={lang === "en" ? "on" : ""} aria-pressed={lang === "en"} onClick={() => { setLang("en"); setOpen(false); }}>English</button>
            </div>
            <div className="menu-grid">
              {items.map((it) => {
                const inner = <><span className="menu-ic">{it.icon}</span><span>{it.label}</span></>;
                if (!it.href) return <button key={it.label} type="button" className="menu-item" onClick={it.onClick}>{inner}</button>;
                if (it.ext) return <a key={it.label} href={it.href} target={it.href.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer" className="menu-item">{inner}</a>;
                return <Link key={it.label} href={it.href} className={`menu-item${path === it.href ? " on" : ""}`} aria-current={path === it.href ? "page" : undefined} onClick={() => setOpen(false)}>{inner}</Link>;
              })}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
