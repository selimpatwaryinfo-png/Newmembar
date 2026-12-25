"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Camera, Chat, Facebook, Grid, Hand, Home, Image as ImageIcon, Megaphone, MapPin, Phone, Search, Share, Star, User, X } from "./Icons";
import { useLang } from "./LangProvider";
import { markaLabel, voteAndName } from "@/lib/marka";

type Props = { slip: boolean; marka: string; markaImage: string; phone: string; whatsapp: string; facebook: string; name: string };

export default function BottomBar({ slip, marka, markaImage, phone, whatsapp, facebook, name }: Props) {
  const { t } = useLang();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  async function share() {
    const text = voteAndName(t, marka, name) + (slip ? t("। আপনার ভোটার স্লিপ খুঁজুন:", ". Find your voter slip:") : t("। বিস্তারিত দেখুন:", ". See details:"));
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    } catch { /* বাতিল */ }
  }

  const active = (p: string) => (path === p ? "on" : "");
  const items: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; ext?: boolean; tone: string }[] = [
    ...(phone ? [{ label: t("কল করুন", "Call"), icon: <Phone size={22} />, href: `tel:${phone}`, ext: true, tone: "t1" }] : []),
    ...(whatsapp ? [{ label: t("হোয়াটসঅ্যাপ", "WhatsApp"), icon: <Chat size={22} />, href: `https://wa.me/${whatsapp}`, ext: true, tone: "t2" }] : []),
    { label: t("শেয়ার করুন", "Share"), icon: <Share size={22} />, onClick: share, tone: "t3" },
    { label: t("অঙ্গীকারনামা", "Election pledge"), icon: <Star size={22} />, href: "/manifesto", tone: "t4" },
    { label: t("ভোটার নির্দেশিকা", "Voter guide"), icon: <Info size={22} />, href: "/guide", tone: "t11" },
    { label: t("প্রার্থী পরিচিতি", "About the candidate"), icon: <User size={22} />, href: "/about", tone: "t5" },
    ...(facebook ? [{ label: t("ফেসবুক পেজ", "Facebook page"), icon: <Facebook size={22} />, href: facebook, ext: true, tone: "t6" }] : []),
    { label: t("ফটো গ্যালারি", "Photo gallery"), icon: <ImageIcon size={22} />, href: "/gallery", tone: "t7" },
    { label: t("প্রোফাইল ফ্রেম", "Profile frame"), icon: <Camera size={22} />, href: "/frame", tone: "t8" },
    { label: t("স্বেচ্ছাসেবক হোন", "Become a volunteer"), icon: <Hand size={22} />, href: "/volunteer", tone: "t9" },
    { label: t("সমস্যা/দাবি জানান", "Report a problem"), icon: <Megaphone size={22} />, href: "/demand", tone: "t10" },
  ];

  return (
    <>
      <nav className="bottom-bar">
        <Link href="/" className={active("/")}><Home size={21} /><span>{t("হোম", "Home")}</span></Link>
        {slip
          ? <Link href="/slip" className={active("/slip")}><Search size={21} /><span>{t("স্লিপ", "Slip")}</span></Link>
          : <Link href="/about" className={active("/about")}><User size={21} /><span>{t("পরিচিতি", "About")}</span></Link>}
        <Link href="/frame" className="bb-marka" aria-label={markaLabel(t, marka, t("প্রোফাইল ফ্রেম", "Profile frame"))}>
          <span className="bb-marka-img"><img src={markaImage} alt="" /></span>
          <span>{marka || t("ফ্রেম", "Frame")}</span>
        </Link>
        <Link href="/#center"><MapPin size={21} /><span>{t("কেন্দ্র", "Centre")}</span></Link>
        <button type="button" onClick={() => setOpen(true)} className={open ? "on" : ""}><Grid size={21} /><span>{t("আরও", "More")}</span></button>
      </nav>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t("আরও অপশন", "More options")}>
            <div className="sheet-handle" />
            <div className="sheet-head">
              <b>{t("আরও অপশন", "More options")}</b>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("বন্ধ করুন", "Close")}><X size={20} /></button>
            </div>
            <div className="sheet-grid">
              {items.map((it) =>
                it.href ? (
                  it.ext ? (
                    <a key={it.label} href={it.href} target={it.href.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer" className="sheet-item">
                      <span className={`sheet-ic ${it.tone}`}>{it.icon}</span><span>{it.label}</span>
                    </a>
                  ) : (
                    <Link key={it.label} href={it.href} className="sheet-item" onClick={() => setOpen(false)}>
                      <span className={`sheet-ic ${it.tone}`}>{it.icon}</span><span>{it.label}</span>
                    </Link>
                  )
                ) : (
                  <button key={it.label} type="button" className="sheet-item" onClick={it.onClick}>
                    <span className={`sheet-ic ${it.tone}`}>{it.icon}</span><span>{it.label}</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
