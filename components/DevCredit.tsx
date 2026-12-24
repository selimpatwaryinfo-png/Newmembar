import { Chat, Facebook } from "@/components/Icons";

// ওয়েবসাইট ডেভেলপারের পরিচিতি (সব পেজের নিচে)
const DEV = {
  name: "Mirza Alamin",
  facebook: "https://www.facebook.com/share/19jm4CGahi/",
  whatsapp: "8801407133556",
};

export default function DevCredit() {
  return (
    <aside className="dev-credit" aria-label="ওয়েবসাইট ডেভেলপার">
      <p className="dev-title">ওয়েবসাইট তৈরি করেছেন</p>
      <p className="dev-name">{DEV.name}</p>
      <div className="dev-links">
        <a href={DEV.facebook} target="_blank" rel="noreferrer" className="dev-fb"><Facebook size={16} /> ফেসবুক</a>
        <a href={`https://wa.me/${DEV.whatsapp}`} target="_blank" rel="noreferrer" className="dev-wa"><Chat size={16} /> WhatsApp</a>
      </div>
    </aside>
  );
}
