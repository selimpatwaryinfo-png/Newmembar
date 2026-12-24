"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Camera, Chat, Facebook, Grid, Hand, Home, Image as ImageIcon, Megaphone, MapPin, Phone, Search, Share, Star, User, X } from "./Icons";

type Props = { slip: boolean; marka: string; markaImage: string; phone: string; whatsapp: string; facebook: string; name: string };

export default function BottomBar({ slip, marka, markaImage, phone, whatsapp, facebook, name }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  async function share() {
    const text = `${marka} মার্কায় ভোট দিন — ${name}। ${slip ? "আপনার ভোটার স্লিপ খুঁজুন:" : "বিস্তারিত দেখুন:"}`;
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    } catch { /* বাতিল */ }
  }

  const active = (p: string) => (path === p ? "on" : "");
  const items: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; ext?: boolean; tone: string }[] = [
    ...(phone ? [{ label: "কল করুন", icon: <Phone size={22} />, href: `tel:${phone}`, ext: true, tone: "t1" }] : []),
    ...(whatsapp ? [{ label: "হোয়াটসঅ্যাপ", icon: <Chat size={22} />, href: `https://wa.me/${whatsapp}`, ext: true, tone: "t2" }] : []),
    { label: "শেয়ার করুন", icon: <Share size={22} />, onClick: share, tone: "t3" },
    { label: "অঙ্গীকারনামা", icon: <Star size={22} />, href: "/manifesto", tone: "t4" },
    { label: "ভোটার নির্দেশিকা", icon: <Info size={22} />, href: "/guide", tone: "t11" },
    { label: "প্রার্থী পরিচিতি", icon: <User size={22} />, href: "/about", tone: "t5" },
    ...(facebook ? [{ label: "ফেসবুক পেজ", icon: <Facebook size={22} />, href: facebook, ext: true, tone: "t6" }] : []),
    { label: "ফটো গ্যালারি", icon: <ImageIcon size={22} />, href: "/gallery", tone: "t7" },
    { label: "প্রোফাইল ফ্রেম", icon: <Camera size={22} />, href: "/frame", tone: "t8" },
    { label: "স্বেচ্ছাসেবক হোন", icon: <Hand size={22} />, href: "/volunteer", tone: "t9" },
    { label: "সমস্যা/দাবি জানান", icon: <Megaphone size={22} />, href: "/demand", tone: "t10" },
  ];

  return (
    <>
      <nav className="bottom-bar">
        <Link href="/" className={active("/")}><Home size={21} /><span>হোম</span></Link>
        {slip
          ? <Link href="/slip" className={active("/slip")}><Search size={21} /><span>স্লিপ</span></Link>
          : <Link href="/about" className={active("/about")}><User size={21} /><span>পরিচিতি</span></Link>}
        <Link href="/frame" className="bb-marka" aria-label={`${marka} মার্কা`}>
          <span className="bb-marka-img"><img src={markaImage} alt="" /></span>
          <span>{marka}</span>
        </Link>
        <Link href="/#center"><MapPin size={21} /><span>কেন্দ্র</span></Link>
        <button type="button" onClick={() => setOpen(true)} className={open ? "on" : ""}><Grid size={21} /><span>আরও</span></button>
      </nav>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="আরও অপশন">
            <div className="sheet-handle" />
            <div className="sheet-head">
              <b>আরও অপশন</b>
              <button type="button" onClick={() => setOpen(false)} aria-label="বন্ধ করুন"><X size={20} /></button>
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
