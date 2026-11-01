import { canonicalTeam } from "./compute";
import { officialFinal } from "./finals";
import { formatScore } from "./matches";
import type { Tournament, Edition } from "./parse";

export type ChampionTitle = {
  tournamentId: string;
  tournamentName: string;
  edition: Edition;
  opponent: string | null;
  format: "final" | "league" | "two-legs" | "simulation" | "unknown";
};

export function titleFormat(tournamentId: string, edition: Edition): ChampionTitle["format"] {
  // Private editions don't record match format or score; don't infer either.
  if (edition.simulated) return "simulation";
  const year = edition.year;
  if ((tournamentId === "mundial" && year === 1950)
    || (tournamentId === "copa-america" && year <= 1967)
    || (tournamentId === "copa-asiatica" && year <= 1968)
    || (tournamentId === "copa-africa" && [1959, 1976].includes(year))
    || (tournamentId === "concacaf" && year <= 1989)
    || (tournamentId === "copa-oceania" && year === 2008)) return "league";
  if ((tournamentId === "copa-america" && [1975, 1979, 1983].includes(year))
    || (tournamentId === "copa-oceania" && [1996, 2004].includes(year))) return "two-legs";
  return ["mundial", "copa-america", "eurocopa", "copa-asiatica", "copa-africa", "copa-oceania", "concacaf", "confederaciones"].includes(tournamentId) ? "final" : "unknown";
}

export function championTitles(tournaments: Tournament[], country: string): ChampionTitle[] {
  return tournaments.flatMap((t) => t.editions
    .filter((e) => !e.pending && e.champion && canonicalTeam(e.champion) === canonicalTeam(country))
    .map((edition) => ({
      tournamentId: t.id,
      tournamentName: t.shortName,
      edition,
      opponent: edition.runnerUp,
      format: titleFormat(t.id, edition),
    }))).sort((a, b) => a.edition.year - b.edition.year);
}

export function titleDetail(title: ChampionTitle): string {
  const rival = title.opponent ?? "No registrado";
  switch (title.format) {
    case "league": return `Campeón por clasificación, sin final directa. Subcampeón: ${rival}.`;
    case "two-legs": return `Ganó la final de ida y vuelta ante ${rival}. Marcador no registrado.`;
    case "simulation": return `Título simulado. Subcampeón: ${rival}. Formato y marcador no registrados.`;
    case "unknown": return `Subcampeón: ${rival}. Formato y marcador no registrados.`;
    case "final": {
      const final = officialFinal(title.tournamentId, title.edition.label);
      if (final && title.opponent) return `Venció a ${rival} por ${formatScore(final)} en la final.${final.note ? ` ${final.note}.` : ""}`;
      return title.opponent ? `Venció a ${rival} en la final. Marcador no registrado.` : "Rival y marcador de la final no registrados.";
    }
  }
}