import { useSimulationDraft } from "@/hooks/useSimulationDraft";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { nationalTournaments } from "@/data/nations";
import { useAuth } from "@/lib/auth";
import { clubCompetitions } from "@/data/clubs";
import { awardIds, ballonDOr, goldenShoe } from "@/data/awards";
import {
  EDITABLE_FROM,
  kindOf,
  useSimCutoff,
  useDeleteSimulation,
  useSaveSimulation,
  useSimulations,
  type SimulationRow,
} from "@/lib/simulations";
import { SectionTitle } from "@/components/PodiumBits";
import { MatchesNav } from "@/components/MatchBits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CountrySelect } from "@/components/CountrySelect";
import { TeamList, TeamName } from "@/components/CountryFlag";
import { cycles, defaultTeams, upcomingYears } from "@/data/schedule";
import { canonicalTeam, editionPoints } from "@/data/compute";
import { stageForPlace, validatePlacements, type Placement } from "@/data/placements";

export const Route = createFileRoute("/simulaciones")({
  head: () => ({
    meta: [
      { title: "Mis simulaciones — Palmarés Mundial" },
      {
        name: "description",
        content:
          "Editá ediciones históricas o creá torneos ficticios con todos los puestos y sus puntos en tu palmarés privado.",
      },
      { property: "og:title", content: "Mis simulaciones" },
      {
        property: "og:description",
        content: "Guardá versiones privadas de torneos históricos y futuros con participantes, puestos y puntos.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Simulaciones,
});

const options = [
  ...nationalTournaments.map((t) => ({ id: t.id, name: t.shortName, group: "Selecciones", years: t.editions.map((e) => e.year), editions: t.editions.map((e) => ({ year: e.year, label: e.label })) })),
  ...clubCompetitions.map((c) => ({ id: c.id, name: c.shortName, group: "Clubes", years: c.editions.map((e) => e.year), editions: c.editions.map((e) => ({ year: e.year, label: String(e.year) })) })),
  { id: awardIds.ballon, name: "Balón de Oro", group: "Premios", years: ballonDOr.map((e) => e.year), editions: ballonDOr.map((e) => ({ year: e.year, label: String(e.year) })) },
  { id: awardIds.shoe, name: "Bota de Oro", group: "Premios", years: goldenShoe.map((e) => e.year), editions: goldenShoe.map((e) => ({ year: e.year, label: String(e.year) })) },
];
const nameOf = (id: string) => options.find((o) => o.id === id)?.name ?? id;

// Solo las selecciones llevan bandera: en clubes y premios los nombres se muestran tal cual.
const named = (s: SimulationRow, names: string[]) =>
  kindOf(s.tournament_id) === "nation" ? <TeamList names={names} /> : names.join(", ") || "—";

const emptyForm = {
  tournament_id: nationalTournaments[0]?.id ?? "mundial",
  year: 2030,
  hostsText: "",
  teams: 48,
  champion: "",
  runner_up: "",
  thirdText: "",
  fourthText: "",
  note: "",
  placements: [] as Placement[],
};

function Simulaciones() {
  const { user, loading } = useAuth();
  const { data: sims } = useSimulations();
  const save = useSaveSimulation();
  const del = useDeleteSimulation();
  const { form, setForm, editingId, setEditingId, officialLabel, setOfficialLabel, ready } = useSimulationDraft(user?.id, emptyForm);
  const [cutoff, setCutoff] = useSimCutoff();
  const kind = kindOf(form.tournament_id);
  const replaces = options.find((o) => o.id === form.tournament_id)?.years.includes(Number(form.year));
  const L =
    kind === "award"
      ? { champ: "Ganador", run: "Segundo", third: "Tercero", note: "Club / goles" }
      : kind === "club"
        ? { champ: "Campeón", run: "Subcampeón", third: "Tercero(s) / semifinalistas", note: "Nota" }
        : { champ: "Campeón", run: "Subcampeón", third: "Tercero(s)", note: "Nota" };

  if (loading || (user && !ready)) return <p className="text-muted-foreground">Cargando...</p>;

  if (!user) {
    return (
      <div>
        <SectionTitle kicker="Sim" title="Simulaciones" />
        <MatchesNav />
        <div className="mx-auto max-w-lg text-center">
        <p className="mb-6 text-muted-foreground">
          Entrá a tu cuenta para inventar torneos futuros. Solo vos vas a ver lo que guardes.
        </p>
        <Button asChild>
          <Link to="/auth">Entrar</Link>
        </Button>
        </div>
      </div>
    );
  }

  const list = (l: string) =>
    l
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  function edit(s: SimulationRow) {
    setEditingId(s.id);
    setForm({
      tournament_id: s.tournament_id,
      year: s.year,
      hostsText: (s.hosts ?? []).join(", "),
      teams: s.teams,
      champion: s.champion ?? "",
      runner_up: s.runner_up ?? "",
      thirdText: (s.third ?? []).join(", "),
      fourthText: (s.fourth ?? []).join(", "),
      note: s.note ?? "",
      placements: s.placements ?? [],
    });
  }

  function loadOfficial(label: string) {
    const year = options.find((o) => o.id === form.tournament_id)?.editions.find((e) => e.label === label)?.year;
    if (year === undefined) return;
    setOfficialLabel(label);
    const saved = sims?.find((s) => s.tournament_id === form.tournament_id && s.year === year);
    const sameYearCount = options.find((o) => o.id === form.tournament_id)?.editions.filter((e) => e.year === year).length ?? 0;
    if (saved && sameYearCount === 1) { edit(saved); return; }
    const national = nationalTournaments.find((t) => t.id === form.tournament_id)?.editions.find((e) => e.label === label);
    const club = clubCompetitions.find((t) => t.id === form.tournament_id)?.editions.find((e) => e.year === year);
    const award = (form.tournament_id === awardIds.ballon ? ballonDOr : form.tournament_id === awardIds.shoe ? goldenShoe : []).find((e) => e.year === year);
    if (!national && !club && !award) return;
    setEditingId(undefined);
    setForm({
      tournament_id: form.tournament_id,
      year,
      hostsText: national?.hosts.join(", ") ?? award?.country ?? "",
      teams: national?.teams ?? (club ? 2 : 0),
      champion: national?.champion ?? club?.champion ?? award?.player ?? "",
      runner_up: national?.runnerUp ?? club?.runnerUp ?? award?.second ?? "",
      thirdText: national?.third.join(", ") ?? club?.third.join(", ") ?? award?.third ?? "",
      fourthText: national?.fourth.join(", ") ?? club?.fourth.join(", ") ?? "",
      note: national?.note ?? club?.note ?? award?.detail ?? "",
      placements: national?.placements ?? [],
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (kind === "nation") {
        validatePlacements(Number(form.teams), [
          ...(form.champion ? [{ team: canonicalTeam(form.champion), place: 1 }] : []),
          ...(form.runner_up ? [{ team: canonicalTeam(form.runner_up), place: 2 }] : []),
          ...list(form.thirdText).map((team) => ({ team: canonicalTeam(team), place: 3 })),
          ...list(form.fourthText).map((team) => ({ team: canonicalTeam(team), place: 4 })),
          ...form.placements.map((p) => ({ ...p, team: canonicalTeam(p.team) })),
        ]);
      }
      const targetId = editingId ?? sims?.find((s) => s.tournament_id === form.tournament_id && s.year === Number(form.year))?.id;
      await save.mutateAsync({
        ...(targetId ? { id: targetId } : {}),
        tournament_id: form.tournament_id,
        year: Number(form.year),
        hosts: list(form.hostsText),
        teams: kind === "nation" ? Number(form.teams) : kind === "club" ? 2 : 0,
        champion: form.champion || null,
        runner_up: form.runner_up || null,
        third: list(form.thirdText),
        fourth: list(form.fourthText),
        note: form.note || null,
        placements: kind === "nation" ? form.placements : [],
      });
      toast.success(editingId ? "Simulación actualizada" : "Simulación guardada");
      setForm(emptyForm);
      setEditingId(undefined);
      setOfficialLabel("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  return (
    <div>
      <SectionTitle kicker="Sim" title="Simulaciones" />
      <MatchesNav />
      <p className="-mt-2 mb-8 max-w-3xl text-sm text-muted-foreground">
        Tus cambios son privados: no modifican los datos oficiales de otros usuarios.
      </p>

      <div className="surface-card mb-8 flex flex-wrap items-center gap-3 p-4 text-sm">
        <span className="font-semibold">Empezar la simulación desde:</span>
        <select
          value={cutoff ?? ""}
          onChange={(e) => setCutoff(e.target.value ? Number(e.target.value) : null)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm"
        >
          <option value="">Mostrar todos los datos oficiales</option>
          {Array.from({ length: 2026 - EDITABLE_FROM + 1 }, (_, i) => EDITABLE_FROM + i).map((y) => (
            <option key={y} value={y}>
              {y} (ocultar oficiales desde {y})
            </option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground">
          Una edición guardada reemplaza el resultado oficial de ese año solo en tu palmarés con simulaciones.
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={submit} className="surface-card space-y-4 p-6">
          <div>
            <Label htmlFor="competition">Competición</Label>
            <select
              id="competition"
              value={form.tournament_id}
              onChange={(e) => {
                const id = e.target.value;
                setEditingId(undefined);
                setOfficialLabel("");
                setForm({ ...emptyForm, tournament_id: id, ...(cycles[id] ? { year: upcomingYears(id)[0] ?? emptyForm.year, teams: defaultTeams(id) } : {}) });
              }}
              className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
            >
              {["Selecciones", "Clubes", "Premios"].map((g) => (
                <optgroup key={g} label={g}>
                  {options
                    .filter((o) => o.group === g)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="official-edition">Editar edición real</Label>
            <select id="official-edition" value={replaces ? officialLabel || String(form.year) : ""} onChange={(e) => { if (e.target.value) loadOfficial(e.target.value); }} className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm">
              <option value="">Elegir edición histórica…</option>
              {options.find((o) => o.id === form.tournament_id)?.editions.map((edition) => <option key={edition.label} value={edition.label}>{edition.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="year">Año</Label>
              <Input
                id="year"
                type="number"
                value={form.year}
                onChange={(e) => { setOfficialLabel(""); setForm({ ...form, year: Number(e.target.value) }); }}
              />
            </div>
            <div className={kind === "nation" ? "" : "hidden"}>
              <Label htmlFor="teams">Equipos participantes</Label>
              <Input
                id="teams"
                type="number"
                min={2}
                max={64}
                value={form.teams}
                onChange={(e) => {
                  const teams = Number(e.target.value);
                  setForm({ ...form, teams, placements: form.placements.filter((p) => p.place <= teams) });
                }}
              />
            </div>
          </div>
          {replaces && (
            <p className="rounded-md border border-accent/50 px-3 py-2 text-xs text-accent">
              {form.year}: se guardará tu versión privada en lugar del resultado oficial.
            </p>
          )}
          <div className={kind === "club" ? "hidden" : ""}>
            <Label htmlFor="hosts">{kind === "award" ? "País del ganador" : "Sedes"}</Label>
            <CountrySelect
              id="hosts"
              value={form.hostsText}
              multiple={kind === "nation"}
              onChange={(value) => setForm({ ...form, hostsText: value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="champ">{L.champ}{kind === "nation" && ` · ${editionPoints(form, 1)} puntos`}</Label>
              {kind === "nation" ? <CountrySelect id="champ" value={form.champion} onChange={(value) => setForm({ ...form, champion: value })} /> : <Input
                id="champ"
                value={form.champion}
                onChange={(e) => setForm({ ...form, champion: e.target.value })}
              />}
            </div>
            <div>
              <Label htmlFor="run">{L.run}{kind === "nation" && ` · ${editionPoints(form, 2)} puntos`}</Label>
              {kind === "nation" ? <CountrySelect id="run" value={form.runner_up} onChange={(value) => setForm({ ...form, runner_up: value })} /> : <Input
                id="run"
                value={form.runner_up}
                onChange={(e) => setForm({ ...form, runner_up: e.target.value })}
              />}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="third">{L.third}{kind === "nation" && ` · ${editionPoints(form, 3)} puntos`}</Label>
              {kind === "nation" ? <CountrySelect id="third" value={form.thirdText} onChange={(value) => setForm({ ...form, thirdText: value })} /> : <Input
                id="third"
                value={form.thirdText}
                onChange={(e) => setForm({ ...form, thirdText: e.target.value })}
              />}
            </div>
            <div className={kind === "award" ? "hidden" : ""}>
              <Label htmlFor="fourth">Cuarto(s){kind === "nation" && ` · ${editionPoints(form, 4)} puntos`}</Label>
              {kind === "nation" ? <CountrySelect id="fourth" value={form.fourthText} onChange={(value) => setForm({ ...form, fourthText: value })} /> : <Input
                id="fourth"
                value={form.fourthText}
                onChange={(e) => setForm({ ...form, fourthText: e.target.value })}
              />}
            </div>
          </div>
          {kind === "nation" && (
            <div className="space-y-5 border-t border-border pt-4">
              <h2 className="text-xl">Demás participantes ({form.placements.length}/{Math.max(0, form.teams - 4)})</h2>
              {["Cuartos de final", "Octavos de final", "Dieciseisavos de final", "Fase de grupos"].map((stage) => {
                const places = Array.from({ length: Math.max(0, Math.min(64, form.teams) - 4) }, (_, i) => i + 5)
                  .filter((place) => stageForPlace(place, form.teams) === stage);
                if (!places.length) return null;
                return (
                  <fieldset key={stage} className="min-w-0 space-y-3">
                    <legend className="mb-2 font-semibold text-primary">{stage}</legend>
                    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                      {places.map((place) => (
                        <div key={place} className="min-w-0">
                          <Label htmlFor={`place-${place}`}>Puesto {place} · {editionPoints(form, place)} puntos</Label>
                          <CountrySelect id={`place-${place}`} value={form.placements.find((p) => p.place === place)?.team ?? ""} onChange={(team) => setForm((current) => ({
                            ...current,
                            placements: [...current.placements.filter((p) => p.place !== place), ...(team ? [{ team, place }] : [])].sort((a, b) => a.place - b.place),
                          }))} />
                        </div>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          )}
          <div>
            <Label htmlFor="note">{L.note}</Label>
            <Input
              id="note"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {editingId ? "Guardar cambios" : "Agregar simulación"}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(undefined);
                  setForm(emptyForm);
                  setOfficialLabel("");
                }}
              >
                Cancelar
              </Button>
            )}
          </div>
        </form>

        <div>
          <h2 className="mb-3 text-2xl">Guardadas ({sims?.length ?? 0})</h2>
          {!sims?.length && (
            <p className="text-sm text-muted-foreground">Todavía no creaste ninguna simulación.</p>
          )}
          <div className="space-y-3">
            {sims?.map((s) => {
              return (
                <div key={s.id} className="surface-card p-4">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-2xl text-primary">{s.year}</span>
                    <span className="font-semibold">{nameOf(s.tournament_id)}</span>
                    <span className="text-xs text-muted-foreground">
                      {kindOf(s.tournament_id) === "club" ? null : <TeamList names={s.hosts ?? []} empty="" />}
                      {kindOf(s.tournament_id) === "nation" && ` · ${s.teams} equipos`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm">
                    <span className="text-gold">🥇 {named(s, s.champion ? [s.champion] : [])}</span>{" "}
                    <span className="text-silver">🥈 {named(s, s.runner_up ? [s.runner_up] : [])}</span>{" "}
                    <span className="text-bronze">🥉 {named(s, s.third ?? [])}</span>{" "}
                    <span className="text-muted-foreground">4º {named(s, s.fourth ?? [])}</span>
                  </p>
                  {s.placements.length > 0 && (
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer text-primary">Demás puestos ({s.placements.length})</summary>
                      <ul className="mt-2 space-y-1">
                        {s.placements.map((p) => <li key={p.place}>{p.place}º · <TeamName name={p.team} /> · {stageForPlace(p.place, s.teams)}</li>)}
                      </ul>
                    </details>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => edit(s)}>
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        void del.mutateAsync(s.id).then(() => toast.success("Eliminada"));
                      }}
                    >
                      Borrar
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
