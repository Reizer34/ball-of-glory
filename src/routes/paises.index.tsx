import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { buildMedalTable } from "@/data/compute";
import { SectionTitle } from "@/components/PodiumBits";
import { TeamName } from "@/components/CountryFlag";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/paises/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Países — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Elegí una selección y mirá en qué torneos participó, qué puesto sacó en cada edición y cuántos puntos acumuló.",
      },
      { property: "og:title", content: "Países — Palmarés Mundial" },
      {
        property: "og:description",
        content: "Historial completo de cada selección torneo por torneo.",
      },
    ],
  }),
  component: Paises,
});

function Paises() {
  const [q, setQ] = useState("");
  const rows = buildMedalTable(nationalTournaments)
    .filter((r) => r.team.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.team.localeCompare(b.team));

  return (
    <div>
      <SectionTitle kicker="Historial por selección" title="Países" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar selección..."
        className="mb-6 max-w-sm"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <Link
            key={r.team}
            to="/paises/$country"
            params={{ country: r.team }}
            className="surface-card flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-secondary/40"
          >
            <TeamName name={r.team} className="font-semibold" />
            <span className="text-xs text-muted-foreground">
              <span className="text-gold">{r.gold}</span>/
              <span className="text-silver">{r.silver}</span>/
              <span className="text-bronze">{r.bronze}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
