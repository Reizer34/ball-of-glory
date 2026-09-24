import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { clubCompetitions } from "@/data/clubs";
import { SectionTitle } from "@/components/PodiumBits";

export const Route = createFileRoute("/clubes")({
  head: () => ({
    meta: [
      { title: "Palmarés de clubes — Champions, Premier, FA Cup y más" },
      {
        name: "description",
        content:
          "Campeones y subcampeones de la Champions League, Premier League, FA Cup, Supercopa de la UEFA, Copa Intercontinental, Mundial de Clubes y Finalissima.",
      },
      { property: "og:title", content: "Palmarés de clubes" },
      {
        property: "og:description",
        content: "Todos los campeones de las grandes competiciones de clubes.",
      },
    ],
  }),
  component: Clubes,
});

function Clubes() {
  const [active, setActive] = useState(clubCompetitions[0]!.id);
  const comp = clubCompetitions.find((c) => c.id === active)!;

  const counts = new Map<string, { titles: number; runnerUps: number }>();
  for (const e of comp.editions) {
    if (e.champion) {
      const r = counts.get(e.champion) ?? { titles: 0, runnerUps: 0 };
      r.titles++;
      counts.set(e.champion, r);
    }
    if (e.runnerUp) {
      const r = counts.get(e.runnerUp) ?? { titles: 0, runnerUps: 0 };
      r.runnerUps++;
      counts.set(e.runnerUp, r);
    }
  }
  const ranking = [...counts.entries()]
    .map(([club, v]) => ({ club, ...v }))
    .sort((a, b) => b.titles - a.titles || b.runnerUps - a.runnerUps)
    .slice(0, 12);

  return (
    <div>
      <SectionTitle kicker="Clubes" title="Palmarés de clubes" />

      <div className="mb-6 flex flex-wrap gap-2">
        {clubCompetitions.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              c.id === active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary"
            }`}
          >
            {c.shortName}
          </button>
        ))}
      </div>

      <h2 className="text-3xl">{comp.name}</h2>
      <p className="mb-6 text-sm text-muted-foreground">{comp.blurb}</p>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="surface-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Campeón</th>
                <th className="px-4 py-3">Subcampeón</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {[...comp.editions].reverse().map((e) => (
                <tr key={e.label} className="hover:bg-secondary/40">
                  <td className="px-4 py-2 font-display text-lg">{e.label}</td>
                  <td className="px-4 py-2 font-semibold text-gold">
                    {e.champion ?? <span className="italic text-muted-foreground">{e.note}</span>}
                  </td>
                  <td className="px-4 py-2 text-silver">{e.runnerUp ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside>
          <h3 className="mb-3 text-2xl">Más ganadores</h3>
          <div className="surface-card divide-y divide-border/60">
            {ranking.map((r, i) => (
              <div key={r.club} className="flex items-center gap-3 px-4 py-2 text-sm">
                <span className="w-5 text-muted-foreground">{i + 1}</span>
                <span className="flex-1">{r.club}</span>
                <span className="font-display text-lg text-gold">{r.titles}</span>
                <span className="w-8 text-right text-xs text-silver">{r.runnerUps}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
