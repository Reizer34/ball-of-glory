import { useWithSims } from "@/hooks/useWithSims";
import { createFileRoute, Link } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { SectionTitle } from "@/components/PodiumBits";
import { TeamName } from "@/components/CountryFlag";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/torneos/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Torneos de selecciones — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Listado de los ocho grandes torneos de selecciones con todas sus ediciones, sedes y podios.",
      },
      { property: "og:title", content: "Torneos de selecciones — Palmarés Mundial" },
      {
        property: "og:description",
        content: "Mundial, Copa América, Eurocopa, África, Asia, Oceanía, CONCACAF y Confederaciones.",
      },
    ],
  }),
  component: TorneosIndex,
});

function TorneosIndex() {
  const { user } = useAuth();
  const [withSims, setWithSims] = useWithSims();
  const tournaments = useTournaments(withSims && !!user);

  return (
    <div>
      <SectionTitle kicker="Selecciones" title="Torneos" />
      {user && (
        <div className="mb-4 flex items-center gap-2">
          <Switch id="sims-torneos-lista" checked={withSims} onCheckedChange={setWithSims} />
          <Label htmlFor="sims-torneos-lista" className="text-sm text-muted-foreground">
            Incluir mis simulaciones
          </Label>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {tournaments.map((t) => {
          const last = [...t.editions].reverse().find((e) => e.champion);
          return (
            <Link
              key={t.id}
              to="/torneos/$id"
              params={{ id: t.id }}
              className="surface-card p-6 transition-transform hover:-translate-y-1"
            >
              <h2 className="text-3xl text-foreground">{t.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{t.blurb}</p>
              <p className="mt-3 text-xs uppercase tracking-widest text-primary/80">
                {t.editions.length} ediciones · desde {t.since}
                {last?.champion ? <> · último campeón <TeamName name={last.champion} /> ({last.label})</> : ""}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
