import type { Placement } from "./placements";

export type Edition = {
  year: number;
  label: string;
  hosts: string[];
  teams: number;
  champion: string | null;
  runnerUp: string | null;
  third: string[];
  fourth: string[];
  pending: boolean;
  note?: string | undefined;
  simulated?: boolean | undefined;
  placements?: Placement[] | undefined;
};

export type Tournament = {
  id: string;
  name: string;
  shortName: string;
  scope: "seleccion" | "club";
  since: number;
  blurb: string;
  editions: Edition[];
};

/**
 * Formato de linea:
 * year | sedes (coma) | equipos | campeon | subcampeon | terceros (;) | cuartos (;) | nota?
 * Un valor "?" marca la edicion como pendiente / sin datos confirmados.
 */
export function parseEditions(rows: string[]): Edition[] {
  return rows.map((row) => {
    const parts = row.split("|").map((s) => s.trim());
    const y = parts[0] ?? "";
    const hosts = parts[1] ?? "";
    const teams = parts[2] ?? "";
    const champ = parts[3] ?? "";
    const runner = parts[4] ?? "";
    const third = parts[5] ?? "";
    const fourth = parts[6] ?? "";
    const note = parts[7] ?? "";
    const pending = champ === "?" || champ === "";
    return {
      year: Number(y.replace(/[^0-9]/g, "")),
      label: y,
      hosts: hosts ? hosts.split(",").map((s) => s.trim()).filter(Boolean) : [],
      teams: Number(teams) || 0,
      champion: pending ? null : champ,
      runnerUp: !runner || runner === "?" ? null : runner,
      third: third && third !== "?" ? third.split(";").map((s) => s.trim()).filter(Boolean) : [],
      fourth: fourth && fourth !== "?" ? fourth.split(";").map((s) => s.trim()).filter(Boolean) : [],
      pending,
      note: note || undefined,
    };
  });
}
