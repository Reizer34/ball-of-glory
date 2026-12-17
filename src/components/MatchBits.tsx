import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { CountryFlag } from "@/components/CountryFlag";
import { formatScore, matchWinner, stageLabel, type Match } from "@/data/matches";

export type MatchView = Match & {
  key: string;
  tournamentId: string;
  tournamentName: string;
  label: string;
  year: number;
  source: "oficial" | "mia";
  note?: string | undefined;
};

export function MatchesNav() {
  const links = [
    { to: "/simulaciones", label: "Sim" },
    { to: "/partidos", label: "Cargar partidos" },
    { to: "/partidos/historial", label: "Historial y enfrentamientos" },
    { to: "/partidos/finales", label: "Finales" },
  ] as const;
  return (
    <nav className="mb-6 flex flex-wrap gap-2" aria-label="Secciones de simulaciones">
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          activeOptions={{ exact: true }}
          className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
          activeProps={{ className: "border-primary bg-primary text-primary-foreground hover:text-primary-foreground" }}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

function Side({ team, won, align }: { team: string; won: boolean; align: "left" | "right" }) {
  return (
    <span className={`flex min-w-0 flex-1 items-center gap-2 ${align === "right" ? "flex-row-reverse text-right" : ""} ${won ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
      <span className="shrink-0 text-lg" aria-hidden="true"><CountryFlag country={team} /></span>
      <span className="min-w-0 break-words">{team}</span>
    </span>
  );
}

export function MatchLine({ match, showEdition = true, aggregate }: { match: MatchView; showEdition?: boolean; aggregate?: string | undefined }) {
  const winner = matchWinner(match);
  return (
    <Link
      to="/partidos/historial"
      search={{ a: match.home, b: match.away }}
      aria-label={`Ver todos los partidos entre ${match.home} y ${match.away}`}
      className="surface-card block p-3 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {showEdition && <span className="font-semibold text-primary">{match.tournamentName} {match.label}</span>}
        <span>{stageLabel(match.stage)}{match.group_name ? ` · Grupo ${match.group_name}` : ""}{match.is_replay ? " · Desempate" : ""}{match.leg ? (match.leg === 1 ? " · Ida" : " · Vuelta") : ""}</span>
        {match.played_on && <span>· {match.played_on}</span>}
        <Badge variant="outline" className={match.source === "mia" ? "border-accent text-accent" : "border-border"}>
          {match.source === "mia" ? "sim" : "oficial"}
        </Badge>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <Side team={match.home} won={winner === match.home} align="left" />
        <span className="shrink-0 rounded-md bg-secondary px-2 py-1 text-center font-display text-lg leading-none">
          {match.home_goals} - {match.away_goals}
        </span>
        <Side team={match.away} won={winner === match.away} align="right" />
      </div>
      {aggregate && <p className="mt-1 text-center text-xs font-semibold text-primary">{aggregate}</p>}
      {(match.extra_time || match.home_pens != null || match.note) && (
        <p className="mt-1 text-center text-xs text-muted-foreground">
          {formatScore(match).replace(/^\d+-\d+\s?/, "")}
          {match.note ? ` ${match.note}` : ""}
        </p>
      )}
    </Link>
  );
}
