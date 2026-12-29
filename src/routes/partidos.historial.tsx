import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { canonicalTeam } from "@/data/compute";
import { useAuth } from "@/lib/auth";
import { useMatches } from "@/lib/matches";
import { buildMatchViews, headToHead } from "@/lib/match-views";
import { baseTournament } from "@/data/qualifiers";
import { TeamName } from "@/components/CountryFlag";
import { MatchLine, MatchesNav } from "@/components/MatchBits";
import { SectionTitle } from "@/components/PodiumBits";
import { CountrySelect } from "@/components/CountrySelect";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/partidos/historial")({
  head: () => ({
    meta: [
      { title: "Historial de partidos y enfrentamientos — Palmarés Mundial" },
      { name: "description", content: "Buscá cada partido jugado por año y torneo, y compará el historial de enfrentamientos entre dos selecciones." },
      { property: "og:title", content: "Historial de partidos y enfrentamientos" },
      { property: "og:description", content: "Partidos por edición y balance cara a cara entre selecciones." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { a?: string; b?: string } => ({
    ...(typeof search["a"] === "string" && search["a"] ? { a: search["a"] } : {}),
    ...(typeof search["b"] === "string" && search["b"] ? { b: search["b"] } : {}),
  }),
  component: Historial,
});

function Historial() {
  const { user } = useAuth();
  const { data } = useMatches();
  const [tournament, setTournament] = useState("todos");
  // Las dos selecciones viven en la dirección, así tocar un partido abre directo su historial.
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/partidos/historial" });
  const a = search.a ?? "";
  const b = search.b ?? "";
  const setTeam = (key: "a" | "b") => (value: string) =>
    void navigate({ search: (prev) => ({ ...prev, [key]: value || undefined }), replace: true, resetScroll: false });
  const setA = setTeam("a");
  const setB = setTeam("b");
  const teamA = a ? canonicalTeam(a) : "";
  const teamB = b ? canonicalTeam(b) : "";
  const all = buildMatchViews(user ? data : []).filter((m) => tournament === "todos" || baseTournament(m.tournamentId) === tournament);
  const list = all.filter((m) => {
    const has = (t: string) => m.home === t || m.away === t;
    if (teamA && teamB) return has(teamA) && has(teamB);
    if (teamA) return has(teamA);
    if (teamB) return has(teamB);
    return true;
  });
  const h2h = teamA && teamB ? headToHead(list, teamA, teamB) : null;

  const byEdition = new Map<string, typeof list>();
  for (const m of list) {
    const key = `${m.tournamentName} ${m.label}`;
    byEdition.set(key, [...(byEdition.get(key) ?? []), m]);
  }

  return (
    <div>
      <SectionTitle kicker="Simulaciones" title="Historial y enfrentamientos" />
      <MatchesNav />
      {!user && (
        <p className="mb-4 text-sm text-muted-foreground">Entrá a tu cuenta para ver los partidos que cargaste.</p>
      )}
      <div className="surface-card mb-6 grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="h-tournament">Torneo</Label>
          <select id="h-tournament" value={tournament} onChange={(e) => setTournament(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm">
            <option value="todos">Todos los torneos</option>
            {nationalTournaments.map((t) => <option key={t.id} value={t.id}>{t.shortName}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="h-a">Selección</Label>
          <CountrySelect id="h-a" value={a} onChange={setA} />
        </div>
        <div>
          <Label htmlFor="h-b">Contra (opcional)</Label>
          <CountrySelect id="h-b" value={b} onChange={setB} />
        </div>
      </div>

      {h2h && (
        <div className="surface-card mb-6 p-4">
          <h2 className="mb-3 flex flex-wrap items-center gap-2 text-xl"><TeamName name={teamA} /> vs <TeamName name={teamB} /></h2>
          <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
            {[
              ["Partidos", h2h.played],
              [<>Ganó <TeamName name={teamA} /></>, h2h.winsA],
              ["Empates", h2h.draws],
              [<>Ganó <TeamName name={teamB} /></>, h2h.winsB],
              ["Goles", `${h2h.goalsA}-${h2h.goalsB}`],
            ].map(([label, value], i) => (
              <div key={i} className="rounded-md bg-secondary/60 px-2 py-3">
                <p className="font-display text-3xl text-primary">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Los partidos definidos por penales cuentan como empate.</p>
        </div>
      )}

      {list.length === 0 ? (
        <p className="text-muted-foreground">No hay partidos para esta búsqueda.</p>
      ) : (
        <div className="space-y-6">
          {[...byEdition.entries()].map(([edition, matches]) => (
            <section key={edition}>
              <h2 className="mb-2 text-xl">{edition} <span className="text-sm text-muted-foreground">({matches.length})</span></h2>
              <div className="grid gap-3 md:grid-cols-2">
                {matches.map((m) => <MatchLine key={m.key} match={m} showEdition={false} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
