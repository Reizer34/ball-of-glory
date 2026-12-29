import { useWithSims } from "@/hooks/useWithSims";
import { createFileRoute } from "@tanstack/react-router";
import { ballonDOrNote, goldenShoeNote, type AwardWinner } from "@/data/awards";
import { SectionTitle } from "@/components/PodiumBits";
import { findCountry } from "@/data/countries";
import { TeamName } from "@/components/CountryFlag";
import { useAuth } from "@/lib/auth";
import { useAwards } from "@/lib/simulations";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/premios")({
  head: () => ({
    meta: [
      { title: "Balón de Oro y Bota de Oro — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Podio completo del Balón de Oro desde 1956 y todos los ganadores de la Bota de Oro europea desde 1968.",
      },
      { property: "og:title", content: "Balón de Oro y Bota de Oro" },
      {
        property: "og:description",
        content: "Ganadores, segundos y terceros del Balón de Oro y la Bota de Oro, año por año.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Premios,
});

function countWins(rows: AwardWinner[]) {
  const m = new Map<string, number>();
  for (const r of rows)
    for (const p of r.player.split(" / ")) m.set(p.trim(), (m.get(p.trim()) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
}

function List({
  title,
  kicker,
  rows,
  note,
  podium,
}: {
  title: string;
  kicker: string;
  rows: AwardWinner[];
  note?: string;
  podium?: boolean;
}) {
  return (
    <section>
      <h2 className="text-3xl text-gradient-gold">{title}</h2>
      <p className="mb-4 text-xs uppercase tracking-[0.25em] text-primary/70">{kicker}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {countWins(rows).map(([p, n]) => (
          <Badge key={p} variant="secondary">
            {p} · <span className="ml-1 text-gold">{n}</span>
          </Badge>
        ))}
      </div>
      <div className="surface-card divide-y divide-border/60">
        {[...rows].reverse().map((w, i) => (
          <div key={`${w.year}-${i}`} className="px-4 py-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="w-14 font-display text-xl text-primary">{w.year}</span>
              <span className="font-semibold text-gold">🥇 {w.player}</span>
              {w.simulated && (
                <Badge variant="outline" className="border-accent text-accent">
                  sim
                </Badge>
              )}
              <span className="text-sm text-muted-foreground">{findCountry(w.country) ? <TeamName name={w.country} /> : w.country}</span>
              <span className="ml-auto text-sm text-muted-foreground">{w.detail}</span>
            </div>
            {podium && (w.second || w.third) && (
              <p className="ml-[4.25rem] mt-0.5 text-xs">
                <span className="text-silver">🥈 {w.second ?? "—"}</span>
                <span className="ml-3 text-bronze">🥉 {w.third ?? "—"}</span>
              </p>
            )}
          </div>
        ))}
      </div>
      {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}

function Premios() {
  const { user } = useAuth();
  const [withSims, setWithSims] = useWithSims();
  const { ballon, shoe } = useAwards(withSims && !!user);
  return (
    <div>
      <SectionTitle kicker="Premios individuales" title="Balón de Oro y Bota de Oro" />
      {user && (
        <div className="mb-6 flex items-center gap-2">
          <Switch id="sims" checked={withSims} onCheckedChange={setWithSims} />
          <Label htmlFor="sims" className="text-sm text-muted-foreground">
            Incluir mis simulaciones
          </Label>
        </div>
      )}
      <div className="grid gap-10 lg:grid-cols-2">
        <List title="Balón de Oro" kicker="Podio 1956 — 2025" rows={ballon} note={ballonDOrNote} podium />
        <List
          title="Bota de Oro europea"
          kicker="Máximo goleador de las ligas de Europa · 1968 — 2025"
          rows={shoe}
          note={goldenShoeNote}
          podium
        />
      </div>
    </div>
  );
}
