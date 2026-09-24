import { createFileRoute } from "@tanstack/react-router";
import { ballonDOr, ballonDOrNote, worldCupGoldenBoot } from "@/data/awards";
import { SectionTitle } from "@/components/PodiumBits";

export const Route = createFileRoute("/premios")({
  head: () => ({
    meta: [
      { title: "Balón de Oro y Bota de Oro — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Todos los ganadores del Balón de Oro desde 1956 y los máximos goleadores (Bota de Oro) de cada Copa del Mundo.",
      },
      { property: "og:title", content: "Balón de Oro y Bota de Oro" },
      {
        property: "og:description",
        content: "Ganadores del Balón de Oro y botas de oro mundialistas, año por año.",
      },
    ],
  }),
  component: Premios,
});

function List({
  title,
  kicker,
  rows,
  note,
}: {
  title: string;
  kicker: string;
  rows: typeof ballonDOr;
  note?: string;
}) {
  return (
    <section>
      <h2 className="text-3xl text-gradient-gold">{title}</h2>
      <p className="mb-4 text-xs uppercase tracking-[0.25em] text-primary/70">{kicker}</p>
      <div className="surface-card divide-y divide-border/60">
        {[...rows].reverse().map((w, i) => (
          <div key={`${w.year}-${i}`} className="flex flex-wrap items-baseline gap-x-3 px-4 py-2.5">
            <span className="w-14 font-display text-xl text-primary">{w.year}</span>
            <span className="font-semibold">{w.player}</span>
            <span className="text-sm text-muted-foreground">{w.country}</span>
            <span className="ml-auto text-sm text-muted-foreground">{w.detail}</span>
          </div>
        ))}
      </div>
      {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}

function Premios() {
  return (
    <div>
      <SectionTitle kicker="Premios individuales" title="Balón de Oro y Bota de Oro" />
      <div className="grid gap-10 lg:grid-cols-2">
        <List
          title="Balón de Oro"
          kicker="1956 — 2025"
          rows={ballonDOr}
          note={ballonDOrNote}
        />
        <List
          title="Bota de Oro del Mundial"
          kicker="Máximo goleador de cada Copa del Mundo"
          rows={worldCupGoldenBoot}
        />
      </div>
    </div>
  );
}
