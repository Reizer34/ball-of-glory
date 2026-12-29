import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { useAuth } from "@/lib/auth";
import { useMatches } from "@/lib/matches";
import { buildMatchViews } from "@/lib/match-views";
import { parseQualifierId } from "@/data/qualifiers";
import { MatchLine, MatchesNav } from "@/components/MatchBits";
import { SectionTitle } from "@/components/PodiumBits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/partidos/finales")({
  head: () => ({
    meta: [
      { title: "Finales — Palmarés Mundial" },
      { name: "description", content: "Todas las finales de los grandes torneos de selecciones con su marcador, más las finales de tus simulaciones." },
      { property: "og:title", content: "Finales de selecciones — Palmarés Mundial" },
      { property: "og:description", content: "Marcadores de las finales del Mundial, la Copa América, la Eurocopa y más." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Finales,
});

function Finales() {
  const { user } = useAuth();
  const { data } = useMatches();
  const [filter, setFilter] = useState("todos");
  const finals = buildMatchViews(user ? data : []).filter((m) => m.stage === "final" && !parseQualifierId(m.tournamentId) && (filter === "todos" || m.tournamentId === filter));

  return (
    <div>
      <SectionTitle kicker="Simulaciones" title="Finales" />
      <MatchesNav />
      <p className="-mt-2 mb-4 max-w-3xl text-sm text-muted-foreground">
        Las finales que cargues en tus torneos desde «Cargar partidos». Las ediciones jugadas por liguilla o ida y vuelta no tienen una final única.
      </p>
      <div className="mb-6 flex flex-wrap gap-2">
        {[{ id: "todos", shortName: "Todas" }, ...nationalTournaments].map((t) => (
          <Button key={t.id} variant="outline" size="sm" aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}
            className={`rounded-full ${filter === t.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
            {t.shortName}
          </Button>
        ))}
      </div>
      <h2 className="mb-3 text-2xl">{finals.length} finales</h2>
      {!user && <p className="mb-4 text-sm text-muted-foreground">Entrá a tu cuenta para ver las finales que cargaste.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {finals.map((m) => <MatchLine key={m.key} match={m} />)}
      </div>
    </div>
  );
}
