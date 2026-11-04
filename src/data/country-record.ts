import { teamStats, type Match, type TeamStats } from "./matches";

export type RecordMatch = Match & { tournamentId: string; tournamentName: string };
export type CompetitionRecord = TeamStats & { tournamentId: string; tournamentName: string };

/** Balance de partidos de una selección por competición, más el total. Un empate definido por penales cuenta como empate. */
export function countryRecord(matches: RecordMatch[], team: string): { byCompetition: CompetitionRecord[]; total: TeamStats } {
  const groups = new Map<string, RecordMatch[]>();
  for (const m of matches) groups.set(m.tournamentId, [...(groups.get(m.tournamentId) ?? []), m]);
  const byCompetition = [...groups.values()]
    .map((list) => ({ ...teamStats(list, team), tournamentId: list[0]!.tournamentId, tournamentName: list[0]!.tournamentName }))
    .filter((r) => r.played > 0)
    .sort((a, b) => b.played - a.played || a.tournamentName.localeCompare(b.tournamentName, "es"));
  return { byCompetition, total: teamStats(matches, team) };
}
