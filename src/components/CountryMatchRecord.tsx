import { countryRecord, type RecordMatch } from "@/data/country-record";
import type { TeamStats } from "@/data/matches";

const cols: [keyof TeamStats, string][] = [
  ["played", "PJ"],
  ["won", "G"],
  ["drawn", "E"],
  ["lost", "P"],
  ["gf", "GF"],
  ["ga", "GC"],
  ["gd", "DG"],
];

export function CountryMatchRecord({ matches, country, signedIn }: { matches: RecordMatch[]; country: string; signedIn: boolean }) {
  const { byCompetition, total } = countryRecord(matches, country);
  return (
    <section className="mb-8" aria-labelledby="match-record">
      <h2 id="match-record" className="mb-1 text-2xl">Balance de partidos</h2>
      <p className="mb-3 text-xs text-muted-foreground">
        Según los partidos que cargaste en Partidos. Los empates definidos por penales cuentan como empate.
      </p>
      {!signedIn ? (
        <p className="text-sm text-muted-foreground">Iniciá sesión para ver el balance de tus partidos cargados.</p>
      ) : total.played === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no cargaste partidos de esta selección en esta competición.</p>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {([
              ["Partidos", total.played, ""],
              ["Ganados", total.won, "text-primary"],
              ["Empatados", total.drawn, ""],
              ["Perdidos", total.lost, "text-destructive"],
              ["Goles a favor", total.gf, "text-primary"],
              ["Goles en contra", total.ga, "text-destructive"],
            ] as const).map(([label, value, cls]) => (
              <div key={label} className="surface-card px-2 py-3 text-center">
                <p className={`font-display text-3xl ${cls}`}>{value}</p>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <div className="surface-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Competición</th>
                  {cols.map(([, l]) => <th key={l} className="px-2 py-2 text-right">{l}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {byCompetition.map((r) => (
                  <tr key={r.tournamentId}>
                    <td className="px-3 py-2">{r.tournamentName}</td>
                    {cols.map(([k, l]) => <td key={l} className="px-2 py-2 text-right">{r[k] as number}</td>)}
                  </tr>
                ))}
                {byCompetition.length > 1 && (
                  <tr className="bg-secondary/40 font-semibold">
                    <td className="px-3 py-2">Total</td>
                    {cols.map(([k, l]) => <td key={l} className="px-2 py-2 text-right">{total[k] as number}</td>)}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
