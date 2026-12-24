"use client";
import { Share } from "./Icons";

export default function ShareSite({ text, className, label = "শেয়ার" }: { text: string; className?: string; label?: string }) {
  async function onClick() {
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
    } catch {
      /* বাতিল */
    }
  }
  return (
    <button type="button" className={className} onClick={onClick}>
      <Share size={20} />
      <span>{label}</span>
    </button>
  );
}
