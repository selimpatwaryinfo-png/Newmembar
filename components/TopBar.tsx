"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "./Icons";
import SiteMenu from "./SiteMenu";

type Props = { name: string; marka: string; markaImage: string; slip: boolean; phone: string; whatsapp: string; facebook: string };

export default function TopBar({ name, marka, markaImage, slip, phone, whatsapp, facebook }: Props) {
  const home = usePathname() === "/";
  return (
    <header className="topbar">
      <div className="topbar-in">
        <Link href="/" className="brand">
          {!home && <ArrowLeft size={22} />}
          <img src={markaImage} alt="" />
          <div>
            <b>{name}</b>
            <small>{marka} মার্কা</small>
          </div>
        </Link>
        <div className="topbar-act">
          {home && slip && <Link href="/slip" className="pill">ভোটার স্লিপ</Link>}
          <SiteMenu slip={slip} marka={marka} phone={phone} whatsapp={whatsapp} facebook={facebook} name={name} />
        </div>
      </div>
    </header>
  );
}
