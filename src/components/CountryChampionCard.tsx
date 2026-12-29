import { Trophy } from "lucide-react";
import { canonicalTeam } from "@/data/compute";
import { findCountry } from "@/data/countries";
import { CountryFlag, TeamList } from "@/components/CountryFlag";
import { championTitles, titleDetail, type ChampionTitle } from "@/data/champion-titles";
import type { Tournament } from "@/data/parse";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function TitleBadge({ title }: { title: ChampionTitle }) {
  const opponent = title.opponent;
  const flag = opponent ? findCountry(opponent)?.flag ?? findCountry(canonicalTeam(opponent))?.flag : null;
  const label = `${title.tournamentName} ${title.edition.label} · ${opponent ?? "Rival no registrado"}`;
  const detail = titleDetail(title);
  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant="outline" aria-label={label} className="h-auto w-14 flex-col gap-1 rounded-full border-gold/40 bg-background/70 px-1 py-2 hover:border-gold hover:bg-secondary">
              <span className="text-2xl leading-none" aria-hidden="true">{flag && opponent ? <CountryFlag country={findCountry(opponent) ? opponent : canonicalTeam(opponent)} /> : <Trophy className="text-gold" />}</span>
              <span className="text-[10px] leading-3 text-muted-foreground">{title.edition.year}</span>
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent className="max-w-64 text-center">
          <p className="font-semibold">{title.tournamentName} · {title.edition.label}</p>
          <p>{detail}</p>
        </TooltipContent>
      </Tooltip>
      <PopoverContent className="max-w-[calc(100vw-2rem)]" side="top">
        <p className="mb-2 text-xs uppercase text-primary">{title.tournamentName} · {title.edition.label}</p>
        <p className="text-sm font-medium">{detail}</p>
        {title.edition.hosts.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Sede: <TeamList names={title.edition.hosts} /></p>}
        {title.edition.note && <p className="mt-2 text-xs text-muted-foreground">{title.edition.note}</p>}
      </PopoverContent>
    </Popover>
  );
}

export function CountryChampionCard({ country, tournaments, filter }: { country: string; tournaments: Tournament[]; filter: string }) {
  const titles = championTitles(tournaments, country).filter((t) => filter === "todos" || t.tournamentId === filter);
  if (titles.length === 0) return null;
  const flag = findCountry(country)?.flag;
  const groups = tournaments.filter((t) => titles.some((title) => title.tournamentId === t.id));
  return (
    <section aria-label={`Ficha de campeón de ${country}`} className="mb-8 border-y border-gold/30 bg-secondary/30 px-4 py-6 text-center sm:px-8">
      <TooltipProvider delayDuration={150}>
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
          {groups.map((group) => (
            <div key={group.id}>
              <h2 className="mb-2 font-sans text-xs font-semibold uppercase text-muted-foreground">{group.shortName}</h2>
              <div className="flex flex-wrap justify-center gap-2">
                {titles.filter((t) => t.tournamentId === group.id).map((title, index) => <TitleBadge key={`${title.edition.label}-${index}`} title={title} />)}
              </div>
            </div>
          ))}
        </div>
      </TooltipProvider>
      <div className="mx-auto mt-6 flex size-36 items-center justify-center rounded-full border-2 border-gold/60 bg-background shadow-[var(--shadow-trophy)] sm:size-44">
        <span role="img" aria-label={`Bandera de ${country}`} className="text-7xl leading-none sm:text-8xl">{flag ? <CountryFlag country={country} /> : <Trophy className="size-20 text-gold" />}</span>
      </div>
      <h2 className="mt-4 text-3xl text-primary">{country}</h2>
      <p className="mt-1 flex items-center justify-center gap-2 text-sm text-muted-foreground"><Trophy className="size-4 text-gold" />{titles.length} {titles.length === 1 ? "título" : "títulos"}{filter !== "todos" ? ` · ${groups[0]?.shortName ?? ""}` : " internacionales"}</p>
    </section>
  );
}