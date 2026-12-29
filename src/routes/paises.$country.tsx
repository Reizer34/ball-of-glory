import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { canonicalTeam, placeLabel, predecessorsOf, resultsForCountry } from "@/data/compute";
import { Medal, SectionTitle } from "@/components/PodiumBits";
import { Badge } from "@/components/ui/badge";
import { stageForPlace } from "@/data/placements";
import { CountryChampionCard } from "@/components/CountryChampionCard";
import { CountryStageSummary } from "@/components/CountryStageSummary";
import { Button } from "@/components/ui/button";
import { useMatches } from "@/lib/matches";
import { buildMatchViews } from "@/lib/match-views";
import { baseTournament } from "@/data/qualifiers";
import { CountryFlag, TeamList } from "@/components/CountryFlag";
import { CountryMatchRecord } from "@/components/CountryMatchRecord";

export const Route = createFileRoute("/paises/$country")({
  loader: ({ params }) => ({ country: canonicalTeam(decodeURIComponent(params.country)) }),
  head: ({ loaderData }) => {
    const c = loaderData?.country ?? "Selección";
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { title: `${c} — Historial en torneos internacionales` },
        {
          name: "description",
          content: `Todas las competiciones que jugó ${c}, el puesto obtenido en cada edición y sus puntos históricos.`,
        },
        { property: "og:title", content: `${c} — Historial en torneos internacionales` },
        {
          property: "og:description",
          content: `Palmarés y puestos de ${c} torneo por torneo.`,
        },
      ],
    };
  },
  component: CountryPage,
});

function CountryPage() {
  const { country } = Route.useLoaderData();
  const { user } = useAuth();
  const tournaments = useTournaments(!!user);
  const all = resultsForCountry(tournaments, country);
  const [filter, setFilter] = useState("todos");
  const { data: matchRows } = useMatches();
  const allMatches = buildMatchViews(user ? matchRows : []).filter((m) => m.home === country || m.away === country);
  const played = tournaments.filter(
    (t) => all.some((r) => r.tournamentId === t.id) || allMatches.some((m) => baseTournament(m.tournamentId) === t.id),
  );
  const matches = filter === "todos" ? allMatches : allMatches.filter((m) => baseTournament(m.tournamentId) === filter);
  const results = filter === "todos" ? all : all.filter((r) => r.tournamentId === filter);
  const preds = predecessorsOf(country);

  const gold = results.filter((r) => r.place === 1).length;
  const silver = results.filter((r) => r.place === 2).length;
  const bronze = results.filter((r) => r.place === 3).length;
  const points = results.reduce((n, r) => n + r.points, 0);
  const hosted = tournaments.flatMap((t) => t.editions).filter((e) => e.hosts.map(canonicalTeam).includes(country));

  return (
    <div>
      <SectionTitle kicker="Historial" title={<span className="inline-flex items-center gap-3"><CountryFlag country={country} />{country}</span>} />
      {preds.length > 0 && (
        <p className="-mt-3 mb-4 text-sm text-muted-foreground">
          Incluye los resultados de <TeamList names={preds} />.
        </p>
      )}
      {played.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {[{ id: "todos", shortName: "Todo el historial" }, ...played].map((t) => (
            <Button
              key={t.id}
              variant="outline"
              aria-pressed={t.id === filter}
              onClick={() => setFilter(t.id)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                t.id === filter
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary"
              }`}
            >
              {t.shortName}
            </Button>
          ))}
        </div>
      )}

      <CountryChampionCard country={country} tournaments={tournaments} filter={filter} />

      <CountryMatchRecord matches={matches} country={country} signedIn={!!user} />

      {results.length === 0 ? (
        <p className="text-muted-foreground">
          Todavía no hay resultados cargados para esta selección.
        </p>
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-4">
            {[
              ["Títulos", gold, "text-gold"],
              ["Subcampeonatos", silver, "text-silver"],
              ["Terceros puestos", bronze, "text-bronze"],
              ["Puntos históricos", points, "text-gradient-gold"],
            ].map(([label, value, cls]) => (
              <div key={label as string} className="surface-card px-4 py-4 text-center">
                <p className={`font-display text-4xl ${cls}`}>{value as number}</p>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  {label as string}
                </p>
              </div>
            ))}
          </div>

          <CountryStageSummary results={results} />


          <div className="surface-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Año</th>
                  <th className="px-4 py-3">Torneo</th>
                  <th className="px-4 py-3">Sede</th>
                  <th className="px-4 py-3">Puesto</th>
                  <th className="px-4 py-3">Ronda alcanzada</th>
                  <th className="px-4 py-3 text-right">Puntos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {results.map((r, i) => (
                  <tr key={i} className="hover:bg-secondary/40">
                    <td className="px-4 py-2 font-display text-lg">{r.edition.label}</td>
                    <td className="px-4 py-2">
                      {r.tournamentName}
                      {r.edition.simulated && (
                        <Badge variant="outline" className="ml-2 border-accent text-accent">
                          sim
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">
                      <TeamList names={r.edition.hosts} />
                      {r.host && <span className="ml-2 text-accent">(local)</span>}
                    </td>
                    <td className="px-4 py-2">
                      <span className="flex items-center gap-2">
                        {(r.place === 1 || r.place === 2 || r.place === 3 || r.place === 4) && <Medal place={r.place} />}
                        {placeLabel(r.place)}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{stageForPlace(r.place, r.edition.teams)}</td>
                    <td className="px-4 py-2 text-right font-semibold">{r.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {hosted.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-2xl">Ediciones organizadas ({hosted.length})</h2>
          <div className="flex flex-wrap gap-2">
            {hosted.map((e, i) => (
              <Badge key={i} variant="secondary">
                {e.label}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
