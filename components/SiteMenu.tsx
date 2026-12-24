"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Camera, Chat, Facebook, Hand, Home, Image as ImageIcon, Megaphone, MapPin, Phone, Search, Share, Star, User, X } from "./Icons";

type Props = { slip: boolean; marka: string; phone: string; whatsapp: string; facebook: string; name: string };

export default function SiteMenu({ slip, marka, phone, whatsapp, facebook, name }: Props) {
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
    const text = `${marka} মার্কায় ভোট দিন — ${name}। ${slip ? "আপনার ভোটার স্লিপ খুঁজুন:" : "বিস্তারিত দেখুন:"}`;
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    } catch { /* বাতিল */ }
  }

  const items: { label: string; icon: React.ReactNode; href?: string; onClick?: () => void; ext?: boolean }[] = [
    { label: "হোম", icon: <Home size={22} />, href: "/" },
    ...(slip ? [{ label: "ভোটার স্লিপ", icon: <Search size={22} />, href: "/slip" }] : []),
    { label: "ভোটকেন্দ্র", icon: <MapPin size={22} />, href: "/#center" },
    ...(phone ? [{ label: "কল করুন", icon: <Phone size={22} />, href: `tel:${phone}`, ext: true }] : []),
    ...(whatsapp ? [{ label: "হোয়াটসঅ্যাপ", icon: <Chat size={22} />, href: `https://wa.me/${whatsapp}`, ext: true }] : []),
    { label: "শেয়ার করুন", icon: <Share size={22} />, onClick: share },
    { label: "অঙ্গীকারনামা", icon: <Star size={22} />, href: "/manifesto" },
    { label: "ভোটার নির্দেশিকা", icon: <Info size={22} />, href: "/guide" },
    { label: "প্রার্থী পরিচিতি", icon: <User size={22} />, href: "/about" },
    ...(facebook ? [{ label: "ফেসবুক পেজ", icon: <Facebook size={22} />, href: facebook, ext: true }] : []),
    { label: "ফটো গ্যালারি", icon: <ImageIcon size={22} />, href: "/gallery" },
    { label: "প্রোফাইল ফ্রেম", icon: <Camera size={22} />, href: "/frame" },
    { label: "স্বেচ্ছাসেবক হোন", icon: <Hand size={22} />, href: "/volunteer" },
    { label: "সমস্যা/দাবি জানান", icon: <Megaphone size={22} />, href: "/demand" },
  ];

  return (
    <>
      <button type="button" className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu">
        {open ? <X size={22} /> : <span className="menu-lines" aria-hidden><i /><i /><i /></span>}
        <span>{open ? "বন্ধ" : "মেনু"}</span>
      </button>

      {open && (
        <div className="menu-backdrop" onClick={() => setOpen(false)}>
          <nav id="site-menu" className="menu-panel" onClick={(e) => e.stopPropagation()} aria-label="মেনু">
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
