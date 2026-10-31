import type { Edition, Tournament } from "./parse";
import { nationalTournaments } from "./nations";
import { findCountry, normalizeCountrySearch } from "./countries";

export type MedalRow = {
  team: string;
  gold: number;
  silver: number;
  bronze: number;
  fourth: number;
  total: number;
  points: number;
  hosted: number;
  appearances: number;
};

export type CountryResult = {
  tournamentId: string;
  tournamentName: string;
  edition: Edition;
  place: number;
  points: number;
  host: boolean;
};

/** Países cuyos títulos se suman a su sucesor. */
export const successors: Record<string, string> = {
  "Alemania Federal": "Alemania",
  Yugoslavia: "Serbia",
  "Serbia y Montenegro": "Serbia",
  Checoslovaquia: "República Checa",
  "Unión Soviética": "Rusia",
};

let officialByCode: Map<string, string> | null = null;
let officialByKey: Map<string, string> | null = null;
function officialNames() {
  if (!officialByCode || !officialByKey) {
    officialByCode = new Map();
    officialByKey = new Map();
    for (const t of nationalTournaments) {
      for (const e of t.editions) {
        for (const raw of [e.champion, e.runnerUp, ...e.third, ...e.fourth, ...e.hosts, ...(e.placements ?? []).map((p) => p.team)]) {
          if (!raw) continue;
          const name = successors[raw] ?? raw;
          const key = normalizeCountrySearch(name);
          if (!officialByKey.has(key)) officialByKey.set(key, name);
          const code = findCountry(name)?.code;
          if (code && !officialByCode.has(code)) officialByCode.set(code, name);
        }
      }
    }
  }
  return { byCode: officialByCode, byKey: officialByKey };
}

/** Unifica nombres (sucesores, acentos y alias del catálogo) con el nombre usado en los datos oficiales. */
export function canonicalTeam(name: string): string {
  const trimmed = name.trim();
  const base = successors[trimmed] ?? trimmed;
  const { byCode, byKey } = officialNames();
  const byName = byKey.get(normalizeCountrySearch(base));
  if (byName) return byName;
  const country = base.length > 3 ? findCountry(base) : undefined;
  if (country) return byCode.get(country.code) ?? country.name;
  return base;
}

export const predecessorsOf = (name: string) =>
  Object.entries(successors)
    .filter(([, v]) => v === name)
    .map(([k]) => k);

export function editionPoints(edition: Pick<Edition, "teams">, place: number): number {
  if (!edition.teams) return 0;
  return Math.max(edition.teams - (place - 1), 0);
}

export function placementsOf(edition: Edition): { team: string; place: number }[] {
  const out: { team: string; place: number }[] = [];
  const c = canonicalTeam;
  if (edition.champion) out.push({ team: c(edition.champion), place: 1 });
  if (edition.runnerUp) out.push({ team: c(edition.runnerUp), place: 2 });
  edition.third.forEach((t) => out.push({ team: c(t), place: 3 }));
  edition.fourth.forEach((t) => out.push({ team: c(t), place: 4 }));
  (edition.placements ?? []).forEach((p) => {
    if (p.place >= 5 && p.place <= edition.teams && !out.some((existing) => existing.team === c(p.team))) {
      out.push({ team: c(p.team), place: p.place });
    }
  });
  return out;
}

export function buildMedalTable(tournaments: Tournament[]): MedalRow[] {
  const map = new Map<string, MedalRow>();
  const row = (team: string) => {
    let r = map.get(team);
    if (!r) {
      r = { team, gold: 0, silver: 0, bronze: 0, fourth: 0, total: 0, points: 0, hosted: 0, appearances: 0 };
      map.set(team, r);
    }
    return r;
  };

  for (const t of tournaments) {
    for (const e of t.editions) {
      for (const h of e.hosts) {
        if (h && !h.startsWith("Varias") && !h.startsWith("Ida")) row(canonicalTeam(h)).hosted += 1;
      }
      if (e.pending) continue;
      for (const p of placementsOf(e)) {
        const r = row(p.team);
        r.appearances += 1;
        r.points += editionPoints(e, p.place);
        if (p.place === 1) r.gold += 1;
        else if (p.place === 2) r.silver += 1;
        else if (p.place === 3) r.bronze += 1;
        else if (p.place === 4) r.fourth += 1;
      }
    }
  }

  const rows = [...map.values()].map((r) => ({ ...r, total: r.gold + r.silver + r.bronze }));
  rows.sort(
    (a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || a.team.localeCompare(b.team),
  );
  return rows;
}

export function buildPointsTable(tournaments: Tournament[]): MedalRow[] {
  return buildMedalTable(tournaments).sort(
    (a, b) => b.points - a.points || b.gold - a.gold || a.team.localeCompare(b.team),
  );
}

export function resultsForCountry(tournaments: Tournament[], country: string): CountryResult[] {
  const out: CountryResult[] = [];
  for (const t of tournaments) {
    for (const e of t.editions) {
      const host = e.hosts.map(canonicalTeam).includes(country);
      for (const p of placementsOf(e)) {
        if (p.team !== country) continue;
        out.push({
          tournamentId: t.id,
          tournamentName: t.shortName,
          edition: e,
          place: p.place,
          points: editionPoints(e, p.place),
          host,
        });
      }
    }
  }
  return out.sort((a, b) => a.edition.year - b.edition.year);
}

export function allCountries(tournaments: Tournament[]): string[] {
  return buildMedalTable(tournaments).map((r) => r.team).sort((a, b) => a.localeCompare(b));
}

export const placeLabel = (place: number) =>
  place === 1 ? "Campeón" : place === 2 ? "Subcampeón" : place === 3 ? "Tercero" : `${place}º`;

export { nationalTournaments };
