import { nationalTournaments } from "@/data/nations";
import { officialFinals } from "@/data/finals";
import { canonicalTeam } from "@/data/compute";
import { parseQualifierId, zoneName } from "@/data/qualifiers";
import type { MatchView } from "@/components/MatchBits";
import type { MatchRow } from "./matches";

const shortName = (id: string): string => {
  const qualifier = parseQualifierId(id);
  if (!qualifier) return nationalTournaments.find((t) => t.id === id)?.shortName ?? id;
  const zone = qualifier.zone === "general" ? "" : ` · ${zoneName(qualifier.base, qualifier.zone)}`;
  return `Eliminatorias ${shortName(qualifier.base)}${zone}`;
};

/** Partidos cargados por el usuario con nombres unificados. Las finales oficiales solo se suman si se piden explícitamente. */
export function buildMatchViews(mine: MatchRow[] | undefined, includeOfficial = false): MatchView[] {
  const official: MatchView[] = includeOfficial
    ? officialFinals.map((f) => ({
        ...f,
        home: canonicalTeam(f.home),
        away: canonicalTeam(f.away),
        key: `of-${f.tournamentId}-${f.label}`,
        tournamentName: shortName(f.tournamentId),
        source: "oficial",
      }))
    : [];
  const own: MatchView[] = (mine ?? []).map((m) => ({
    ...m,
    home: canonicalTeam(m.home),
    away: canonicalTeam(m.away),
    key: m.id,
    tournamentId: m.tournament_id,
    tournamentName: shortName(m.tournament_id),
    label: m.edition_label,
    source: "mia",
  }));
  return [...official, ...own].sort((a, b) => b.year - a.year || a.tournamentName.localeCompare(b.tournamentName));
}

export type HeadToHead = { played: number; winsA: number; draws: number; winsB: number; goalsA: number; goalsB: number };

/** Balance entre dos selecciones; un empate definido por penales cuenta como empate. */
export function headToHead(matches: MatchView[], a: string, b: string): HeadToHead {
  const r: HeadToHead = { played: 0, winsA: 0, draws: 0, winsB: 0, goalsA: 0, goalsB: 0 };
  for (const m of matches) {
    const aHome = m.home === a && m.away === b;
    const aAway = m.home === b && m.away === a;
    if (!aHome && !aAway) continue;
    const ga = aHome ? m.home_goals : m.away_goals;
    const gb = aHome ? m.away_goals : m.home_goals;
    r.played += 1;
    r.goalsA += ga;
    r.goalsB += gb;
    if (ga > gb) r.winsA += 1;
    else if (ga < gb) r.winsB += 1;
    else r.draws += 1;
  }
  return r;
}
