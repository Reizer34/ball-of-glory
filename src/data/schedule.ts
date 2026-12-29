/**
 * Calendario de las próximas ediciones. Para cambiar un ciclo o agregar un torneo alcanza con
 * editar esta tabla: el editor de partidos y las simulaciones toman de acá los años y cupos sugeridos.
 * Son valores iniciales: en la app siempre se puede elegir otro año, sede o cantidad.
 */
export type Cycle = {
  /** Primer año del ciclo regular posterior a 2026; desde ahí se repite cada `every` años. */
  first: number;
  every: number;
  /** Ediciones anunciadas fuera del ciclo regular. */
  extra?: number[];
  /** Cantidad de participantes del torneo final. */
  teams: number;
};

export const cycles: Record<string, Cycle> = {
  mundial: { first: 2030, every: 4, teams: 48 },
  "copa-america": { first: 2028, every: 4, teams: 16 },
  eurocopa: { first: 2028, every: 4, teams: 24 },
  "copa-asiatica": { first: 2027, every: 4, teams: 24 },
  "copa-africa": { first: 2028, every: 4, extra: [2027], teams: 24 },
  "copa-oceania": { first: 2028, every: 4, teams: 8 },
  concacaf: { first: 2027, every: 4, teams: 16 },
  // La FIFA dejó de disputarla después de 2017; queda disponible para torneos ficticios.
  confederaciones: { first: 2029, every: 4, teams: 8 },
};

export const defaultTeams = (tournamentId: string) => cycles[tournamentId]?.teams ?? 16;

/** Próximos años sugeridos, sin los que ya existen. */
export function upcomingYears(tournamentId: string, taken: Iterable<string> = [], count = 3): number[] {
  const cycle = cycles[tournamentId] ?? { first: 2030, every: 4, teams: 16 };
  const used = new Set(taken);
  const out = (cycle.extra ?? []).filter((y) => !used.has(String(y)));
  for (let year = cycle.first; out.length < count; year += cycle.every) {
    if (!used.has(String(year))) out.push(year);
  }
  return out.sort((a, b) => a - b).slice(0, count);
}
