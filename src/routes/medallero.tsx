import { useState } from "react";
import { useWithSims } from "@/hooks/useWithSims";
import { createFileRoute } from "@tanstack/react-router";
import { buildMedalTable } from "@/data/compute";
import { useTournaments } from "@/lib/simulations";
import { useAuth } from "@/lib/auth";
import { SectionTitle, TeamLink } from "@/components/PodiumBits";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { nationalTournaments } from "@/data/nations";

export const Route = createFileRoute("/medallero")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Medallero histórico de selecciones — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Medallero con oros, platas y bronces de cada selección en los ocho grandes torneos, más las sedes organizadas.",
      },
      { property: "og:title", content: "Medallero histórico de selecciones" },
      {
        property: "og:description",
        content: "Oros, platas y bronces de cada selección en todos los grandes torneos.",
      },
    ],
  }),
  component: Medallero,
});

function Medallero() {
  const { user } = useAuth();
  const [withSims, setWithSims] = useWithSims();
  const [filter, setFilter] = useState("todos");
  const merged = useTournaments(withSims && !!user);
  const selected = filter === "todos" ? merged : merged.filter((t) => t.id === filter);
  const rows = buildMedalTable(selected);

  return (
    <div>
      <SectionTitle kicker="Los tres primeros lugares" title="Medallero histórico" />

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm"
        >
          <option value="todos">Todos los torneos</option>
          {nationalTournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.shortName}
            </option>
          ))}
        </select>
        {user && (
          <div className="flex items-center gap-2">
            <Switch id="sims" checked={withSims} onCheckedChange={setWithSims} />
            <Label htmlFor="sims" className="text-sm text-muted-foreground">
              Incluir mis simulaciones
            </Label>
          </div>
        )}
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Selección</th>
              <th className="px-4 py-3 text-center">🥇</th>
              <th className="px-4 py-3 text-center">🥈</th>
              <th className="px-4 py-3 text-center">🥉</th>
              <th className="px-4 py-3 text-center">4º</th>
              <th className="px-4 py-3 text-center">Podios</th>
              <th className="px-4 py-3 text-center">Sedes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((r, i) => (
              <tr key={r.team} className="hover:bg-secondary/40">
                <td className="px-4 py-2 text-muted-foreground">{i + 1}</td>
                <td className="px-4 py-2 font-semibold">
                  <TeamLink name={r.team} />
                </td>
                <td className="px-4 py-2 text-center text-gold">{r.gold}</td>
                <td className="px-4 py-2 text-center text-silver">{r.silver}</td>
                <td className="px-4 py-2 text-center text-bronze">{r.bronze}</td>
                <td className="px-4 py-2 text-center text-muted-foreground">{r.fourth}</td>
                <td className="px-4 py-2 text-center font-semibold">{r.total}</td>
                <td className="px-4 py-2 text-center text-muted-foreground">{r.hosted || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
