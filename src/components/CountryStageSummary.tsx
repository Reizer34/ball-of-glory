import type { CountryResult } from "@/data/compute";
import { summarizeByCompetition, totalStageCounts, type StageCount } from "@/data/country-summary";
import { Medal } from "@/components/PodiumBits";

function StageChips({ stages }: { stages: StageCount[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {stages.map((s) => (
        <li key={s.stage} className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs">
          {s.stage} <span className="font-semibold text-primary">×{s.count}</span>
        </li>
      ))}
    </ul>
  );
}

export function CountryStageSummary({ results }: { results: CountryResult[] }) {
  if (results.length === 0) return null;
  const competitions = summarizeByCompetition(results);
  return (
    <section className="mb-8" aria-labelledby="stage-summary">
      <h2 id="stage-summary" className="mb-3 text-2xl">Hasta dónde llegó</h2>
      <div className="surface-card mb-4 px-4 py-4">
        <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
          Total en todas las competiciones ({results.length} {results.length === 1 ? "participación" : "participaciones"})
        </p>
        <StageChips stages={totalStageCounts(results)} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {competitions.map((c) => (
          <div key={c.tournamentId} className="surface-card px-4 py-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">{c.tournamentName}</h3>
              <span className="text-xs text-muted-foreground">
                {c.appearances} {c.appearances === 1 ? "participación" : "participaciones"}
              </span>
            </div>
            <p className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Mejor resultado:</span>
              {c.bestPlace <= 4 && <Medal place={c.bestPlace as 1 | 2 | 3 | 4} />}
              <span className="font-semibold">{c.bestStage}</span>
              <span className="text-muted-foreground">({c.bestEditions.join(", ")})</span>
            </p>
            <StageChips stages={c.stages} />
          </div>
        ))}
      </div>
    </section>
  );
}
