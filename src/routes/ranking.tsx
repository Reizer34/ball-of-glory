import { useState } from "react";
import { useWithSims } from "@/hooks/useWithSims";
import { createFileRoute } from "@tanstack/react-router";
import { buildPointsTable } from "@/data/compute";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { SectionTitle, TeamLink } from "@/components/PodiumBits";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { nationalTournaments } from "@/data/nations";

export const Route = createFileRoute("/ranking")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Tabla histórica de puntos — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Ranking histórico de selecciones por puntos: el campeón suma tantos puntos como equipos participaron en esa edición.",
      },
      { property: "og:title", content: "Tabla histórica de puntos" },
      {
        property: "og:description",
        content: "Ranking de selecciones por puntos acumulados en todos los grandes torneos.",
      },
    ],
  }),
  component: Ranking,
});

function Ranking() {
  const { user } = useAuth();
  const [withSims, setWithSims] = useWithSims();
  const [filter, setFilter] = useState("todos");
  const merged = useTournaments(withSims && !!user);
  const selected = filter === "todos" ? merged : merged.filter((t) => t.id === filter);
  const rows = buildPointsTable(selected);
  const max = rows[0]?.points || 1;

  return (
    <div>
      <SectionTitle kicker="Sistema de puntos" title="Tabla histórica" />
      <p className="-mt-3 mb-6 max-w-3xl text-sm text-muted-foreground">
        En cada edición, el campeón recibe tantos puntos como selecciones participaron (con 48
        equipos, 48 puntos), el subcampeón uno menos, el tercero dos menos y así hasta el último, que
        recibe 1 punto. Los datos históricos incluyen los cuatro primeros; las simulaciones suman
        también los demás puestos que hayas registrado.
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm"
        >
          <option value="todos">Todos los torneos</option>
          {nationalTournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.shortName}
            </option>
          ))}
        </select>
        {user && (
          <div className="flex items-center gap-2">
            <Switch id="sims" checked={withSims} onCheckedChange={setWithSims} />
            <Label htmlFor="sims" className="text-sm text-muted-foreground">
              Incluir mis simulaciones
            </Label>
          </div>
        )}
      </div>

      <div className="surface-card divide-y divide-border/60">
        {rows.map((r, i) => (
          <div key={r.team} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className="w-7 font-display text-lg text-muted-foreground">{i + 1}</span>
            <span className="w-44 shrink-0 font-semibold">
              <TeamLink name={r.team} />
            </span>
            <div className="hidden h-2 flex-1 overflow-hidden rounded-full bg-secondary sm:block">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(r.points / max) * 100}%`,
                  background: "var(--gradient-gold)",
                }}
              />
            </div>
            <span className="w-20 text-right font-display text-xl text-gradient-gold">
              {r.points}
            </span>
            <span className="w-24 text-right text-xs text-muted-foreground">
              {r.appearances} participaciones
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
