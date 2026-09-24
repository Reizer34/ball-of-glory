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
  note?: string;
  simulated?: boolean;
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
    const [y, hosts, teams, champ, runner, third, fourth, note] = row
      .split("|")
      .map((s) => s.trim());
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
