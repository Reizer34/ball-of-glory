import { createFileRoute, notFound } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { Medal, SectionTitle, TeamLink } from "@/components/PodiumBits";
import { buildMedalTable } from "@/data/compute";
import { Badge } from "@/components/ui/badge";
import { stageForPlace } from "@/data/placements";
import { TeamList } from "@/components/CountryFlag";

export const Route = createFileRoute("/torneos/$id")({
  loader: ({ params }) => {
    const t = nationalTournaments.find((x) => x.id === params.id);
    if (!t) throw notFound();
    return { name: t.name, blurb: t.blurb };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [
        { title: "Torneo no encontrado — Palmarés Mundial" },
        { name: "description", content: "Este torneo no está disponible en Palmarés Mundial." },
        { property: "og:title", content: "Torneo no encontrado — Palmarés Mundial" },
        { property: "og:description", content: "Este torneo no está disponible en Palmarés Mundial." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ] };
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { title: `${loaderData.name} — Palmarés completo` },
        { name: "description", content: loaderData.blurb },
        { property: "og:title", content: `${loaderData.name} — Palmarés completo` },
        { property: "og:description", content: loaderData.blurb },
      ],
    };
  },
  component: TournamentPage,
});

function TournamentPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const tournaments = useTournaments(!!user);
  const t = tournaments.find((x) => x.id === id);
  if (!t) throw notFound();
  const medals = buildMedalTable([t]).slice(0, 10);

  return (
    <div>
      <SectionTitle kicker={`Desde ${t.since}`} title={t.name} />
      <p className="-mt-3 mb-8 max-w-3xl text-muted-foreground">{t.blurb}</p>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Sede</th>
                <th className="px-4 py-3">Campeón</th>
                <th className="px-4 py-3">Subcampeón</th>
                <th className="px-4 py-3">Tercero</th>
                <th className="px-4 py-3">Cuarto</th>
                <th className="px-4 py-3">Demás puestos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {t.editions.map((e) => (
                <tr key={`${e.label}-${e.simulated ? "sim" : "r"}`} className="align-top">
                  <td className="px-4 py-3 font-display text-lg">
                    {e.label}
                    {e.simulated && (
                      <Badge variant="outline" className="ml-2 border-accent text-accent">
                        sim
                      </Badge>
                    )}
                    {e.teams > 0 && (
                      <div className="font-sans text-[11px] text-muted-foreground">
                        {e.teams} equipos
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground"><TeamList names={e.hosts} /></td>
                  {e.pending ? (
                    <td colSpan={5} className="px-4 py-3 italic text-muted-foreground">
                      {e.note ?? "Sin datos confirmados"}
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-3 font-semibold text-gold">
                        {e.champion ? <TeamLink name={e.champion} /> : "—"}
                      </td>
                      <td className="px-4 py-3 text-silver">
                        {e.runnerUp ? <TeamLink name={e.runnerUp} /> : "—"}
                      </td>
                      <td className="px-4 py-3 text-bronze">
                        {e.third.length
                          ? e.third.map((x, i) => (
                              <span key={x}>
                                {i > 0 && " · "}
                                <TeamLink name={x} />
                              </span>
                            ))
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {e.fourth.length
                          ? e.fourth.map((x, i) => (
                              <span key={x}>
                                {i > 0 && " · "}
                                <TeamLink name={x} />
                              </span>
                            ))
                          : "—"}
                      </td>
                      <td className="min-w-44 px-4 py-3 text-muted-foreground">
                        {e.placements?.length ? <details>
                          <summary className="cursor-pointer text-primary">Ver {e.placements.length} puestos</summary>
                          <ul className="mt-2 space-y-2">
                            {e.placements.map((p) => <li key={p.place}>{p.place}º · <TeamLink name={p.team} /><div className="text-xs">{stageForPlace(p.place, e.teams)}</div></li>)}
                          </ul>
                        </details> : "—"}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside>
          <h2 className="mb-3 text-2xl">Medallero del torneo</h2>
          <div className="surface-card divide-y divide-border/60">
            {medals.map((m, i) => (
              <div key={m.team} className="flex items-center gap-3 px-4 py-2 text-sm">
                <span className="w-5 text-muted-foreground">{i + 1}</span>
                <span className="flex-1">
                  <TeamLink name={m.team} />
                </span>
                <span className="text-gold">{m.gold}</span>
                <span className="text-silver">{m.silver}</span>
                <span className="text-bronze">{m.bronze}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Puntos por edición: el campeón suma tantos puntos como equipos participaron (48 con 48
            selecciones), el segundo uno menos, y así sucesivamente hasta el último con 1 punto.
          </p>
        </aside>
      </div>
    </div>
  );
}
