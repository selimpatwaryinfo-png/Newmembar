import { getSettings } from "@/lib/settings";
import TopBar from "@/components/TopBar";
import BottomBar from "@/components/BottomBar";
import DevCredit from "@/components/DevCredit";

export const revalidate = 30;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getSettings();
  return (
    <>
      <TopBar slip={c.slipEnabled} name={c.name} marka={c.marka} markaImage={c.markaImage} />
      {children}
      <DevCredit />
      <BottomBar slip={c.slipEnabled} marka={c.marka} markaImage={c.markaImage} phone={c.phone} whatsapp={c.whatsapp} facebook={c.facebook} name={c.name} />
    </>
  );
}
