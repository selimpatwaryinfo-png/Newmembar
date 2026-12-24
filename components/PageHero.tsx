import { Bunting } from "./Campaign";

export default function PageHero({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <section className="slip-hero">
      <Bunting />
      <span className="icon-bubble">{icon}</span>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </section>
  );
}
