import { canonicalTeam } from "./compute";
import type { Placement } from "./placements";

export type Stage = "group" | "group2" | "r32" | "r16" | "qf" | "sf" | "third" | "final";

export const STAGES: { id: Stage; label: string; depth: number }[] = [
  { id: "group", label: "Fase de grupos", depth: 0 },
  { id: "group2", label: "Segunda fase de grupos", depth: 1 },
  { id: "r32", label: "Dieciseisavos de final", depth: 2 },
  { id: "r16", label: "Octavos de final", depth: 3 },
  { id: "qf", label: "Cuartos de final", depth: 4 },
  { id: "sf", label: "Semifinales", depth: 5 },
  { id: "third", label: "Tercer puesto", depth: 5 },
  { id: "final", label: "Final", depth: 6 },
];

export const isGroupStage = (stage: string) => stage === "group" || stage === "group2";
/** Cantidad de selecciones que juegan cada ronda eliminatoria. */
const ROUND_SIZE: Partial<Record<Stage, number>> = { r32: 32, r16: 16, qf: 8, sf: 4 };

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
  /** Partido de desempate (repechaje) que vuelve a jugar un cruce empatado de la misma ronda. */
  is_replay?: boolean | undefined;
  /** Cruce de ida y vuelta: 1 = ida, 2 = vuelta. Sin valor = partido único. */
  leg?: 1 | 2 | null | undefined;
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

/** Tabla de un grupo: conserva el orden que eligió el usuario (posición = orden del grupo). Los desempates no suman puntos. */
export function groupTable(group: GroupDef, matches: Match[], stage: Stage = "group"): TeamStats[] {
  const groupMatches = matches.filter((m) => m.stage === stage && m.group_name === group.name && !m.is_replay);
  return group.teams.filter(Boolean).map((team) => teamStats(groupMatches, team));
}

/** Orden sugerido por puntos, diferencia y goles a favor. */
export function sortGroupByStats(group: GroupDef, matches: Match[], stage: Stage = "group"): GroupDef {
  const table = groupTable(group, matches, stage).sort(compareStats);
  return { ...group, teams: table.map((r) => r.team) };
}

/** Selecciones de los grupos ordenadas por posición (todos los 1º, luego los 2º...), dentro de cada posición por puntos. */
export function groupQualifiers(groups: GroupDef[], matches: Match[], stage: Stage, count: number): string[] {
  const rows = groups.map((g) => g.teams.filter(Boolean).map((team) => teamStats(matches.filter((m) => m.stage === stage && !m.is_replay), team)));
  const maxSize = Math.max(0, ...rows.map((r) => r.length));
  const out: string[] = [];
  for (let pos = 0; pos < maxSize; pos++) {
    const tier = rows.flatMap((r): TeamStats[] => { const row = r[pos]; return row ? [row] : []; }).sort(compareStats);
    out.push(...tier.map((r) => canonicalTeam(r.team)));
  }
  return out.slice(0, count);
}

/**
 * Selecciones disponibles para un partido de la ronda dada: ganadores de la ronda anterior,
 * perdedores de semifinal para el tercer puesto o los clasificados de los grupos.
 */
export function knockoutCandidates(stage: Stage, stages: Stage[], groups: GroupDef[], secondGroups: GroupDef[], matches: Match[]): string[] {
  const winnersOf = (s: Stage) => decidedTies(matches.filter((m) => m.stage === s)).map((m) => matchWinner(m)).filter((t): t is string => !!t).map((t) => canonicalTeam(t));
  if (stage === "third") return decidedTies(matches.filter((m) => m.stage === "sf")).map((m) => matchLoser(m)).filter((t): t is string => !!t).map((t) => canonicalTeam(t));
  const order = stages.filter((s) => s !== "third");
  const prev = order[order.indexOf(stage) - 1];
  const size = stage === "final" ? 2 : ROUND_SIZE[stage] ?? 0;
  if (!prev) return [];
  if (prev === "group2") return groupQualifiers(secondGroups, matches, "group2", size || 99);
  if (prev === "group") return groupQualifiers(groups, matches, "group", size || 99);
  return winnersOf(prev);
}

const pairKey = (m: Match) => [canonicalTeam(m.home), canonicalTeam(m.away)].sort().join("|");

/** Suma la ida y la vuelta de un cruce en un solo resultado global (con los penales y el alargue de la vuelta). */
export function aggregateTie(first: Match, second: Match): Match {
  const a = canonicalTeam(first.home);
  const same = canonicalTeam(second.home) === a;
  return {
    ...second,
    leg: null,
    home: first.home,
    away: first.away,
    home_goals: first.home_goals + (same ? second.home_goals : second.away_goals),
    away_goals: first.away_goals + (same ? second.away_goals : second.home_goals),
    home_pens: same ? second.home_pens : second.away_pens,
    away_pens: same ? second.away_pens : second.home_pens,
  };
}

/** Cruces de ida y vuelta que todavía no tienen cargada la vuelta (o la ida). */
export function pendingTies(list: Match[]): Match[] {
  const legs = list.filter((m) => m.leg && !m.is_replay);
  return legs.filter((m) => !legs.some((o) => o !== m && o.stage === m.stage && pairKey(o) === pairKey(m) && o.leg !== m.leg));
}

/**
 * Resultados que definen cada cruce: la ida y la vuelta se suman en un global (si falta una, el cruce queda pendiente)
 * y un desempate reemplaza al cruce empatado original.
 */
export function decidedTies(list: Match[]): Match[] {
  const out: Match[] = [];
  const used = new Set<Match>();
  for (const m of list) {
    if (used.has(m)) continue;
    if (m.leg && !m.is_replay) {
      const other = list.find((o) => o !== m && !used.has(o) && o.leg && o.leg !== m.leg && !o.is_replay && o.stage === m.stage && pairKey(o) === pairKey(m));
      if (!other) continue;
      used.add(m); used.add(other);
      out.push(m.leg === 1 ? aggregateTie(m, other) : aggregateTie(other, m));
      continue;
    }
    used.add(m);
    out.push(m);
  }
  const replayed = new Set(out.filter((m) => m.is_replay).map(pairKey));
  return out.filter((m) => m.is_replay || !replayed.has(pairKey(m)));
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
export function computeEditionResult(groups: GroupDef[], matches: Match[], secondGroups: GroupDef[] = []): EditionResult {
  const warnings: string[] = [];
  const c = canonicalTeam;
  const teams = new Map<string, { depth: number; groupPos: number; group2Pos: number }>();
  const touch = (team: string) => {
    const key = c(team);
    if (!key) return undefined;
    let t = teams.get(key);
    if (!t) { t = { depth: 0, groupPos: 99, group2Pos: 99 }; teams.set(key, t); }
    return t;
  };
  for (const g of groups) g.teams.forEach((team, i) => { const t = team && touch(team); if (t) t.groupPos = Math.min(t.groupPos, i); });
  for (const g of secondGroups) g.teams.forEach((team, i) => {
    const t = team && touch(team);
    if (t) { t.group2Pos = Math.min(t.group2Pos, i); t.depth = Math.max(t.depth, depthOf("group2")); }
  });
  for (const m of matches) {
    for (const team of [m.home, m.away]) {
      const t = touch(team);
      if (t) t.depth = Math.max(t.depth, depthOf(m.stage));
    }
  }

  const assigned = new Map<string, number>();
  const final = decidedTies(matches.filter((m) => m.stage === "final")).find((m) => m.is_replay) ?? decidedTies(matches.filter((m) => m.stage === "final"))[0];
  let champion: string | null = null;
  let runnerUp: string | null = null;
  if (final) {
    const w = matchWinner(final);
    if (w) { champion = c(w); runnerUp = c(matchLoser(final) ?? ""); assigned.set(champion, 1); assigned.set(runnerUp, 2); }
    else warnings.push("La final está empatada: cargá los penales para definir al campeón.");
  }

  const third: string[] = [];
  const fourth: string[] = [];
  const thirdMatch = decidedTies(matches.filter((m) => m.stage === "third"))[0];
  if (thirdMatch) {
    const w = matchWinner(thirdMatch);
    const l = matchLoser(thirdMatch);
    if (w && l) { third.push(c(w)); fourth.push(c(l)); assigned.set(c(w), 3); assigned.set(c(l), 4); }
    else warnings.push("El partido por el tercer puesto está empatado: cargá los penales.");
  } else {
    // Sin partido por el tercer puesto: el 3º es el perdedor de semifinal con mejor campaña y el otro queda 4º.
    const losers = decidedTies(matches.filter((x) => x.stage === "sf"))
      .map((m) => matchLoser(m))
      .filter((t): t is string => !!t)
      .map((t) => c(t))
      .filter((t) => t && !assigned.has(t));
    losers.sort((a, b) => compareStats(teamStats(matches, a), teamStats(matches, b)));
    losers.forEach((team, i) => {
      if (i === 0) { third.push(team); assigned.set(team, 3); }
      else if (i === 1) { fourth.push(team); assigned.set(team, 4); }
      else third.push(team);
    });
  }

  const all = matches;
  const rest = [...teams.entries()].filter(([team]) => !assigned.has(team));
  rest.sort(([a, ta], [b, tb]) => {
    if (ta.depth !== tb.depth) return tb.depth - ta.depth;
    if (ta.depth === 0 && ta.groupPos !== tb.groupPos) return ta.groupPos - tb.groupPos;
    if (ta.depth === depthOf("group2") && ta.group2Pos !== tb.group2Pos) return ta.group2Pos - tb.group2Pos;
    return compareStats(teamStats(all, a), teamStats(all, b));
  });
  let next = assigned.size + 1;
  const ranking: Placement[] = [...assigned.entries()].map(([team, place]) => ({ team, place }));
  for (const [team] of rest) ranking.push({ team, place: next++ });
  ranking.sort((a, b) => a.place - b.place);

  // Ediciones sin final ni eliminatorias (liguilla): el podio sale del orden de la tabla.
  const hasKnockout = matches.some((m) => !isGroupStage(m.stage));
  if (!final && !hasKnockout && ranking.length >= 2) {
    champion = ranking[0]?.team ?? null;
    runnerUp = ranking[1]?.team ?? null;
    if (ranking[2]) third.push(ranking[2].team);
    if (ranking[3]) fourth.push(ranking[3].team);
  }

  for (const m of decidedTies(matches)) {
    if (!isGroupStage(m.stage) && m.stage !== "final" && m.stage !== "third" && !matchWinner(m)) {
      warnings.push(`${m.home} vs ${m.away} (${stageLabel(m.stage)}) está empatado sin penales.`);
    }
  }
  for (const m of pendingTies(matches.filter((x) => !isGroupStage(x.stage)))) {
    warnings.push(`${m.home} vs ${m.away} (${stageLabel(m.stage)}): falta cargar la ${m.leg === 1 ? "vuelta" : "ida"}.`);
  }

  return { champion, runnerUp, third, fourth, placements: ranking.filter((p) => p.place >= 5), ranking, warnings };
}

export function formatScore(m: Pick<Match, "home_goals" | "away_goals" | "home_pens" | "away_pens" | "extra_time" | "is_replay">): string {
  let s = `${m.home_goals}-${m.away_goals}`;
  if (m.is_replay) s += " (desempate)";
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
