import { canonicalTeam } from "./compute";
import type { Placement } from "./placements";

export type Stage = "group" | "r32" | "r16" | "qf" | "sf" | "third" | "final";

export const STAGES: { id: Stage; label: string; depth: number }[] = [
  { id: "group", label: "Fase de grupos", depth: 0 },
  { id: "r32", label: "Dieciseisavos de final", depth: 1 },
  { id: "r16", label: "Octavos de final", depth: 2 },
  { id: "qf", label: "Cuartos de final", depth: 3 },
  { id: "sf", label: "Semifinales", depth: 4 },
  { id: "third", label: "Tercer puesto", depth: 4 },
  { id: "final", label: "Final", depth: 5 },
];

export const stageLabel = (stage: string) => STAGES.find((s) => s.id === stage)?.label ?? stage;
const depthOf = (stage: Stage) => STAGES.find((s) => s.id === stage)?.depth ?? 0;

export type Match = {
  id?: string;
  stage: Stage;
  group_name: string | null;
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
  home_pens: number | null;
  away_pens: number | null;
  extra_time: boolean;
  played_on?: string | null;
};

export type GroupDef = { name: string; teams: string[] };

/** Rondas eliminatorias que corresponden a cada cantidad de participantes. */
export function knockoutStagesFor(teams: number): Stage[] {
  const tail: Stage[] = ["sf", "third", "final"];
  if (teams >= 48) return ["r32", "r16", "qf", ...tail];
  if (teams >= 24) return ["r16", "qf", ...tail];
  if (teams >= 8) return ["qf", ...tail];
  return tail;
}

/** Grupos automáticos según participantes (48 = 12×4, 32 = 8×4, 24 = 6×4, 16 = 4×4, 12 = 3×4, 10 = 2×5). */
export function autoGroups(teams: number): GroupDef[] {
  if (teams < 3) return [];
  const count = teams === 10 ? 2 : teams <= 5 ? 1 : Math.ceil(teams / 4);
  const base = Math.floor(teams / count);
  const extra = teams % count;
  return Array.from({ length: count }, (_, i) => ({
    name: String.fromCharCode(65 + i),
    teams: Array.from({ length: base + (i < extra ? 1 : 0) }, () => ""),
  }));
}

/** Ganador de un partido (goles y, si hubo empate, penales). Null si quedó empatado sin definición. */
export function matchWinner(m: Match): string | null {
  if (m.home_goals !== m.away_goals) return m.home_goals > m.away_goals ? m.home : m.away;
  if (m.home_pens != null && m.away_pens != null && m.home_pens !== m.away_pens) return m.home_pens > m.away_pens ? m.home : m.away;
  return null;
}
export function matchLoser(m: Match): string | null {
  const w = matchWinner(m);
  return w == null ? null : w === m.home ? m.away : m.home;
}

export type TeamStats = { team: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number; points: number };

export function teamStats(matches: Match[], team: string): TeamStats {
  const s: TeamStats = { team, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 };
  const key = canonicalTeam(team);
  for (const m of matches) {
    const home = canonicalTeam(m.home) === key;
    const away = canonicalTeam(m.away) === key;
    if (!home && !away) continue;
    const gf = home ? m.home_goals : m.away_goals;
    const ga = home ? m.away_goals : m.home_goals;
    s.played += 1;
    s.gf += gf;
    s.ga += ga;
    if (gf > ga) s.won += 1;
    else if (gf === ga) s.drawn += 1;
    else s.lost += 1;
  }
  s.gd = s.gf - s.ga;
  s.points = s.won * 3 + s.drawn;
  return s;
}

export const compareStats = (a: TeamStats, b: TeamStats) =>
  b.points - a.points || b.gd - a.gd || b.gf - a.gf || a.team.localeCompare(b.team, "es");

/** Tabla de un grupo: conserva el orden que eligió el usuario (posición = orden del grupo). */
export function groupTable(group: GroupDef, matches: Match[]): TeamStats[] {
  const groupMatches = matches.filter((m) => m.stage === "group" && m.group_name === group.name);
  return group.teams.filter(Boolean).map((team) => teamStats(groupMatches, team));
}

/** Orden sugerido por puntos, diferencia y goles a favor. */
export function sortGroupByStats(group: GroupDef, matches: Match[]): GroupDef {
  const table = groupTable(group, matches).sort(compareStats);
  return { ...group, teams: table.map((r) => r.team) };
}

export type EditionResult = {
  champion: string | null;
  runnerUp: string | null;
  third: string[];
  fourth: string[];
  placements: Placement[];
  ranking: Placement[];
  warnings: string[];
};

/**
 * Calcula los puestos de toda la edición a partir de los partidos cargados:
 * final (1º/2º), partido por el tercer puesto (3º/4º) o semifinalistas como terceros,
 * y luego cada ronda eliminatoria. Dentro de la misma ronda se ordena por puntos, diferencia
 * y goles; en la fase de grupos manda la posición que el usuario marcó en su grupo.
 */
export function computeEditionResult(groups: GroupDef[], matches: Match[]): EditionResult {
  const warnings: string[] = [];
  const c = canonicalTeam;
  const teams = new Map<string, { depth: number; groupPos: number }>();
  const touch = (team: string) => {
    const key = c(team);
    if (!key) return undefined;
    let t = teams.get(key);
    if (!t) { t = { depth: 0, groupPos: 99 }; teams.set(key, t); }
    return t;
  };
  for (const g of groups) g.teams.forEach((team, i) => { const t = team && touch(team); if (t) t.groupPos = Math.min(t.groupPos, i); });
  for (const m of matches) {
    for (const team of [m.home, m.away]) {
      const t = touch(team);
      if (t) t.depth = Math.max(t.depth, depthOf(m.stage));
    }
  }

  const assigned = new Map<string, number>();
  const final = matches.find((m) => m.stage === "final");
  let champion: string | null = null;
  let runnerUp: string | null = null;
  if (final) {
    const w = matchWinner(final);
    if (w) { champion = c(w); runnerUp = c(matchLoser(final) ?? ""); assigned.set(champion, 1); assigned.set(runnerUp, 2); }
    else warnings.push("La final está empatada: cargá los penales para definir al campeón.");
  }

  const third: string[] = [];
  const fourth: string[] = [];
  const thirdMatch = matches.find((m) => m.stage === "third");
  if (thirdMatch) {
    const w = matchWinner(thirdMatch);
    const l = matchLoser(thirdMatch);
    if (w && l) { third.push(c(w)); fourth.push(c(l)); assigned.set(c(w), 3); assigned.set(c(l), 4); }
    else warnings.push("El partido por el tercer puesto está empatado: cargá los penales.");
  } else {
    for (const m of matches.filter((x) => x.stage === "sf")) {
      const l = matchLoser(m);
      if (l && !assigned.has(c(l))) { third.push(c(l)); assigned.set(c(l), 3); }
    }
  }

  const all = matches;
  const rest = [...teams.entries()].filter(([team]) => !assigned.has(team));
  rest.sort(([a, ta], [b, tb]) => {
    if (ta.depth !== tb.depth) return tb.depth - ta.depth;
    if (ta.depth === 0 && ta.groupPos !== tb.groupPos) return ta.groupPos - tb.groupPos;
    return compareStats(teamStats(all, a), teamStats(all, b));
  });
  let next = assigned.size + 1;
  const ranking: Placement[] = [...assigned.entries()].map(([team, place]) => ({ team, place }));
  for (const [team] of rest) ranking.push({ team, place: next++ });
  ranking.sort((a, b) => a.place - b.place);

  for (const m of matches) {
    if (m.stage !== "group" && m.stage !== "final" && m.stage !== "third" && !matchWinner(m)) {
      warnings.push(`${m.home} vs ${m.away} (${stageLabel(m.stage)}) está empatado sin penales.`);
    }
  }

  return { champion, runnerUp, third, fourth, placements: ranking.filter((p) => p.place >= 5), ranking, warnings };
}

export function formatScore(m: Pick<Match, "home_goals" | "away_goals" | "home_pens" | "away_pens" | "extra_time">): string {
  let s = `${m.home_goals}-${m.away_goals}`;
  if (m.extra_time) s += " (t.s.)";
  if (m.home_pens != null && m.away_pens != null) s += ` (${m.home_pens}-${m.away_pens} pen.)`;
  return s;
}

type ParticipantSource = {
  champion: string | null;
  runnerUp: string | null;
  third: string[];
  fourth: string[];
  placements?: Placement[] | undefined;
};

/** Selecciones ya registradas en una edición (real o simulada), en orden de puesto y sin repetir. */
export function editionParticipants(source: ParticipantSource | undefined): string[] {
  if (!source) return [];
  const ordered = [
    source.champion,
    source.runnerUp,
    ...source.third,
    ...source.fourth,
    ...[...(source.placements ?? [])].sort((a, b) => a.place - b.place).map((p) => p.team),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const team of ordered) {
    const key = team ? canonicalTeam(team) : "";
    if (key && !seen.has(key)) { seen.add(key); out.push(key); }
  }
  return out;
}

/** Completa los lugares vacíos de los grupos con las selecciones que aún no están en ninguno, sin mover las ya ubicadas. */
export function fillGroups(groups: GroupDef[], teams: string[]): { groups: GroupDef[]; leftover: string[] } {
  const placed = new Set(groups.flatMap((g) => g.teams.filter(Boolean).map((t) => canonicalTeam(t))));
  const queue = teams.map((t) => canonicalTeam(t)).filter((t) => t && !placed.has(t));
  // Reparte de a uno por grupo (como un sorteo por bombos) para que los mejores no queden juntos.
  const next = groups.map((g) => ({ ...g, teams: [...g.teams] }));
  const maxSize = Math.max(0, ...next.map((g) => g.teams.length));
  for (let slot = 0; slot < maxSize && queue.length; slot++) {
    for (const g of next) {
      if (!queue.length) break;
      if (slot < g.teams.length && !g.teams[slot]) g.teams[slot] = queue.shift() ?? "";
    }
  }
  return { groups: next, leftover: queue };
}
