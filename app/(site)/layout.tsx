import { getSettings } from "@/lib/settings";
import TopBar from "@/components/TopBar";
import DevCredit from "@/components/DevCredit";

export const revalidate = 30;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getSettings();
  return (
    <>
      <TopBar slip={c.slipEnabled} name={c.name} marka={c.marka} markaImage={c.markaImage} phone={c.phone} whatsapp={c.whatsapp} facebook={c.facebook} />
      {children}
      <DevCredit />
    </>
  );
}
