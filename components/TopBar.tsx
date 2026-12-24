"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "./Icons";

export default function TopBar({ name, marka, markaImage, slip }: { name: string; marka: string; markaImage: string; slip: boolean }) {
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
        {home && slip && <Link href="/slip" className="pill">ভোটার স্লিপ</Link>}
      </div>
    </header>
  );
}
