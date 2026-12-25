"use client";
import { Chat, Facebook } from "@/components/Icons";
import { useLang } from "./LangProvider";

// ওয়েবসাইট ডেভেলপারের পরিচিতি (সব পেজের নিচে)
const DEV = {
  name: "Mirza Alamin",
  facebook: "https://www.facebook.com/share/19jm4CGahi/",
  whatsapp: "8801407133556",
};

export default function DevCredit() {
  const { t } = useLang();
  return (
    <aside className="dev-credit" aria-label={t("ওয়েবসাইট ডেভেলপার", "Website developer")}>
      <p className="dev-title">{t("ওয়েবসাইট তৈরি করেছেন", "Website made by")}</p>
      <p className="dev-name">{DEV.name}</p>
      <div className="dev-links">
        <a href={DEV.facebook} target="_blank" rel="noreferrer" className="dev-fb"><Facebook size={16} /> {t("ফেসবুক", "Facebook")}</a>
        <a href={`https://wa.me/${DEV.whatsapp}`} target="_blank" rel="noreferrer" className="dev-wa"><Chat size={16} /> WhatsApp</a>
      </div>
    </aside>
  );
}
