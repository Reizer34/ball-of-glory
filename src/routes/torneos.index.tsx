import { createFileRoute, Link } from "@tanstack/react-router";
import { nationalTournaments } from "@/data/nations";
import { SectionTitle } from "@/components/PodiumBits";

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
  return (
    <div>
      <SectionTitle kicker="Selecciones" title="Torneos" />
      <div className="grid gap-4 md:grid-cols-2">
        {nationalTournaments.map((t) => (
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
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
