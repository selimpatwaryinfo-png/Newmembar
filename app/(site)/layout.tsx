import { getSite } from "@/lib/site";
import TopBar from "@/components/TopBar";
import BottomBar from "@/components/BottomBar";
import DevCredit from "@/components/DevCredit";
import LangProvider from "@/components/LangProvider";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { c, lang } = await getSite();
  return (
    <LangProvider lang={lang}>
      <TopBar slip={c.slipEnabled} name={c.name} ward={c.ward} marka={c.marka} markaImage={c.markaImage} phone={c.phone} whatsapp={c.whatsapp} facebook={c.facebook} />
      {children}
      <DevCredit />
      <BottomBar slip={c.slipEnabled} marka={c.marka} markaImage={c.markaImage} phone={c.phone} whatsapp={c.whatsapp} facebook={c.facebook} name={c.name} />
    </LangProvider>
  );
}
