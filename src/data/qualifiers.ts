/**
 * Eliminatorias. Cada zona de una edición se guarda como una "competición" aparte con id
 * `<torneo>.elim.<zona>` y la misma etiqueta de edición que el torneo final. Así reutiliza las
 * tablas, el editor de grupos, la ida y vuelta y los repechajes sin cambiar la base de datos.
 */
import { canonicalTeam } from "./compute";
import { cycles } from "./schedule";
import { decidedTies, groupQualifiers, isGroupStage, matchLoser, matchWinner, STAGES, type GroupDef, type Match } from "./matches";

export type Zone = {
  id: string;
  name: string;
  /** Cupos sugeridos hacia el torneo final (se pueden cambiar en cada edición). */
  slots: number;
  /** Grupos con los que arranca una zona nueva. */
  groups: number;
  size: number;
};

/** Zonas del Mundial con el reparto de 48 cupos de 2026 (las sedes cuentan dentro de su zona). */
const worldZones: Zone[] = [
  { id: "conmebol", name: "CONMEBOL", slots: 6, groups: 1, size: 10 },
  { id: "uefa", name: "UEFA", slots: 16, groups: 12, size: 4 },
  { id: "caf", name: "CAF", slots: 9, groups: 9, size: 6 },
  { id: "afc", name: "AFC", slots: 8, groups: 3, size: 6 },
  { id: "concacaf", name: "CONCACAF", slots: 6, groups: 3, size: 4 },
  { id: "ofc", name: "OFC", slots: 1, groups: 2, size: 4 },
  { id: "repechaje", name: "Repechaje intercontinental", slots: 2, groups: 0, size: 0 },
];

export function zonesFor(tournamentId: string): Zone[] {
  if (tournamentId === "mundial") return worldZones;
  // La Confederaciones se jugaba por invitación a los campeones: no tiene eliminatorias.
  if (tournamentId === "confederaciones") return [];
  const slots = cycles[tournamentId]?.teams ?? 16;
  return [{ id: "general", name: "Zona única", slots, groups: Math.ceil(slots / 2), size: 4 }];
}

const MARK = ".elim.";
export const qualifierId = (tournamentId: string, zoneId: string) => `${tournamentId}${MARK}${zoneId}`;

export function parseQualifierId(id: string): { base: string; zone: string } | null {
  const at = id.indexOf(MARK);
  return at < 0 ? null : { base: id.slice(0, at), zone: id.slice(at + MARK.length) };
}

/** Torneo al que pertenece un id, sea el torneo final o una de sus eliminatorias. */
export const baseTournament = (id: string) => parseQualifierId(id)?.base ?? id;

export function zoneName(tournamentId: string, zoneId: string): string {
  return zonesFor(tournamentId).find((z) => z.id === zoneId)?.name ?? zoneId;
}

export const zoneGroups = (zone: Zone): GroupDef[] =>
  Array.from({ length: zone.groups }, (_, i) => ({
    name: String.fromCharCode(65 + i),
    teams: Array.from({ length: zone.size }, () => ""),
  }));

/* La lista de clasificados y los cupos viajan junto a la segunda fase, como entradas reservadas. */
const QUALIFIED = "__clasificados__";
const SLOTS = "__cupos__";

export function splitQualifierState(stored: GroupDef[]): { second: GroupDef[]; qualified: string[]; slots: number | null } {
  const slots = Number(stored.find((g) => g.name === SLOTS)?.teams[0]);
  return {
    second: stored.filter((g) => g.name !== QUALIFIED && g.name !== SLOTS),
    qualified: stored.find((g) => g.name === QUALIFIED)?.teams ?? [],
    slots: Number.isInteger(slots) && slots >= 0 && stored.some((g) => g.name === SLOTS) ? slots : null,
  };
}

export function joinQualifierState(second: GroupDef[], qualified: string[], slots: number): GroupDef[] {
  return [...second, { name: QUALIFIED, teams: qualified }, { name: SLOTS, teams: [String(slots)] }];
}

/**
 * Propuesta de clasificados. Primero los mejores de la última fase de grupos (según el orden de
 * cada tabla) que no hayan jugado repechaje; los últimos cupos son para quienes ganaron sus
 * cruces y no perdieron ninguno. Es solo una sugerencia: el usuario confirma la lista.
 */
export function suggestQualified(groups: GroupDef[], second: GroupDef[], matches: Match[], slots: number): string[] {
  const knockout = matches.filter((m) => !isGroupStage(m.stage) && m.stage !== "third");
  const ties = decidedTies(knockout);
  const losers = new Set(ties.map(matchLoser).filter((t): t is string => !!t).map(canonicalTeam));
  const depth = (stage: string) => STAGES.find((s) => s.id === stage)?.depth ?? 0;
  const winners = [...new Set(
    [...ties]
      .sort((a, b) => depth(b.stage) - depth(a.stage))
      .map(matchWinner)
      .filter((t): t is string => !!t)
      .map(canonicalTeam)
      .filter((t) => !losers.has(t)),
  )];
  const inPlayoff = new Set(knockout.flatMap((m) => [canonicalTeam(m.home), canonicalTeam(m.away)]));
  const direct = groupQualifiers(second.length ? second : groups, matches, second.length ? "group2" : "group", Number.MAX_SAFE_INTEGER)
    .filter((t) => !inPlayoff.has(t))
    .slice(0, Math.max(0, slots - winners.length));
  return [...direct, ...winners].slice(0, Math.max(0, slots));
}

export type ZoneQualified = { zone: Zone; teams: string[] };

/** Clasificados guardados en todas las zonas de una edición. */
export function qualifiedByZone(
  setups: { tournament_id: string; edition_label: string; second_groups: GroupDef[] }[],
  tournamentId: string,
  label: string,
): ZoneQualified[] {
  return zonesFor(tournamentId).map((zone) => ({
    zone,
    teams: splitQualifierState(
      setups.find((s) => s.tournament_id === qualifierId(tournamentId, zone.id) && s.edition_label === label)?.second_groups ?? [],
    ).qualified,
  }));
}
