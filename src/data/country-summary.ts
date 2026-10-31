import type { CountryResult } from "./compute";
import { stageForPlace } from "./placements";

/** Orden de rondas, de la mejor a la peor. */
export const STAGE_ORDER = [
  "Campeón",
  "Subcampeón",
  "Tercer lugar",
  "Cuarto lugar",
  "Cuartos de final",
  "Octavos de final",
  "Dieciseisavos de final",
  "Fase de grupos",
] as const;

export type StageCount = { stage: string; count: number };

export type CompetitionSummary = {
  tournamentId: string;
  tournamentName: string;
  appearances: number;
  bestPlace: number;
  bestStage: string;
  bestEditions: string[];
  stages: StageCount[];
};

function countStages(results: CountryResult[]): StageCount[] {
  const counts = new Map<string, number>();
  for (const r of results) {
    const stage = stageForPlace(r.place, r.edition.teams);
    counts.set(stage, (counts.get(stage) ?? 0) + 1);
  }
  return STAGE_ORDER.filter((s) => counts.has(s)).map((stage) => ({ stage, count: counts.get(stage) ?? 0 }));
}

/** Mejor resultado y cantidad de veces en cada ronda, por competición. */
export function summarizeByCompetition(results: CountryResult[]): CompetitionSummary[] {
  const groups = new Map<string, CountryResult[]>();
  for (const r of results) {
    const list = groups.get(r.tournamentId) ?? [];
    list.push(r);
    groups.set(r.tournamentId, list);
  }
  return [...groups.values()].flatMap((list) => {
    const first = list[0];
    if (!first) return [];
    const bestPlace = Math.min(...list.map((r) => r.place));
    const best = list.filter((r) => r.place === bestPlace);
    return [{
      tournamentId: first.tournamentId,
      tournamentName: first.tournamentName,
      appearances: list.length,
      bestPlace,
      bestStage: stageForPlace(bestPlace, best[0]?.edition.teams ?? first.edition.teams),
      bestEditions: best.map((r) => r.edition.label),
      stages: countStages(list),
    }];
  });
}

/** Total de veces en cada ronda sumando todas las competiciones. */
export function totalStageCounts(results: CountryResult[]): StageCount[] {
  return countStages(results);
}
