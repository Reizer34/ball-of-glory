import { TeamName } from "@/components/CountryFlag";
import { useWithSims } from "@/hooks/useWithSims";
import { createFileRoute, Link } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { clubCompetitions } from "@/data/clubs";
import { buildMedalTable } from "@/data/compute";
import { SectionTitle } from "@/components/PodiumBits";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Palmarés Mundial — Todos los campeones del fútbol" },
      {
        name: "description",
        content:
          "Campeones, subcampeones y terceros de Mundiales, Copa América, Eurocopa, Copa de África, Asia, Oceanía, CONCACAF y Confederaciones, más clubes y premios.",
      },
      { property: "og:title", content: "Palmarés Mundial — Todos los campeones del fútbol" },
      {
        property: "og:description",
        content: "El archivo histórico de los grandes torneos del fútbol, de 1916 a 2026.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { user } = useAuth();
  const [withSims, setWithSims] = useWithSims();
  const merged = useTournaments(withSims && !!user);
  const medals = buildMedalTable(merged).slice(0, 6);
  const totalEditions = merged.reduce((n, t) => n + t.editions.length, 0);

  return (
    <div>
      <section className="surface-card mb-12 px-6 py-12 text-center shadow-[var(--shadow-trophy)] md:px-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.35em] text-primary/80">1916 — 2026</p>
        <h1 className="mt-3 text-5xl text-gradient-gold md:text-7xl">El palmarés del fútbol</h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Campeones, subcampeones y terceros puestos de los ocho grandes torneos de selecciones, con
          sedes, medallero, tabla histórica de puntos, premios individuales y el palmarés de clubes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-8 font-display text-3xl">
          <div>
            <span className="text-gradient-gold">{totalEditions}</span>
            <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">
              Ediciones
            </p>
          </div>
          <div>
            <span className="text-gradient-gold">{nationalTournaments.length}</span>
            <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">
              Torneos de selecciones
            </p>
          </div>
          <div>
            <span className="text-gradient-gold">{clubCompetitions.length}</span>
            <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">
              Competiciones de clubes
            </p>
          </div>
        </div>
      </section>

      <SectionTitle kicker="Selecciones" title="Los ocho grandes torneos" />
      {user && (
        <div className="mb-4 flex items-center gap-2">
          <Switch id="sims-torneos" checked={withSims} onCheckedChange={setWithSims} />
          <Label htmlFor="sims-torneos" className="text-sm text-muted-foreground">
            Incluir mis simulaciones
          </Label>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {merged.map((t) => {
          const last = [...t.editions].reverse().find((e) => e.champion);
          return (
            <Link
              key={t.id}
              to="/torneos/$id"
              params={{ id: t.id }}
              className="surface-card group p-5 transition-transform hover:-translate-y-1"
            >
              <h3 className="text-2xl text-foreground group-hover:text-primary">{t.shortName}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Desde {t.since} · {t.editions.length} ediciones
              </p>
              <p className="mt-3 text-sm">
                <span className="text-muted-foreground">Último campeón: </span>
                <span className="font-semibold text-gold">{last?.champion && <TeamName name={last.champion} />}</span>{" "}
                <span className="text-muted-foreground">({last?.label})</span>
              </p>
            </Link>
          );
        })}
      </div>

      <div className="mt-14">
        <SectionTitle kicker="Medallero" title="Top 6 histórico" />
        {user && (
          <div className="mb-4 flex items-center gap-2">
            <Switch id="sims-home" checked={withSims} onCheckedChange={setWithSims} />
            <Label htmlFor="sims-home" className="text-sm text-muted-foreground">
              Incluir mis simulaciones
            </Label>
          </div>
        )}
        <div className="surface-card divide-y divide-border/60">
          {medals.map((m, i) => (
            <Link
              key={m.team}
              to="/paises/$country"
              params={{ country: m.team }}
              className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-secondary/50"
            >
              <span className="w-6 font-display text-xl text-muted-foreground">{i + 1}</span>
              <span className="flex-1 font-semibold"><TeamName name={m.team} /></span>
              <span className="text-gold">{m.gold}🥇</span>
              <span className="text-silver">{m.silver}🥈</span>
              <span className="text-bronze">{m.bronze}🥉</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex gap-3">
          <Link to="/medallero" className="text-sm text-primary underline-offset-4 hover:underline">
            Ver medallero completo
          </Link>
          <Link to="/ranking" className="text-sm text-primary underline-offset-4 hover:underline">
            Ver tabla histórica de puntos
          </Link>
        </div>
      </div>
    </div>
  );
}
