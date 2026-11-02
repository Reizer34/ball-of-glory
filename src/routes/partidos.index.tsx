import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { nationalTournaments } from "@/data/nations";
import { canonicalTeam, editionPoints } from "@/data/compute";
import { stageForPlace, validatePlacements } from "@/data/placements";
import {
  STAGES,
  autoGroups,
  computeEditionResult,
  editionParticipants,
  fillGroups,
  groupTable,
  knockoutStagesFor,
  sortGroupByStats,
  stageLabel,
  type GroupDef,
  type Stage,
} from "@/data/matches";
import { useAuth } from "@/lib/auth";
import { useDeleteMatch, useMatches, useSaveMatch, useSaveSetup, useSetups, type MatchRow } from "@/lib/matches";
import { useSaveSimulation, useSimulations } from "@/lib/simulations";
import { buildMatchViews } from "@/lib/match-views";
import { MatchLine, MatchesNav } from "@/components/MatchBits";
import { SectionTitle } from "@/components/PodiumBits";
import { CountrySelect } from "@/components/CountrySelect";
import { CountryFlag } from "@/components/CountryFlag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/partidos/")({
  head: () => ({
    meta: [
      { title: "Cargar partidos de un torneo — Palmarés Mundial" },
      { name: "description", content: "Armá la fase de grupos y las eliminatorias de cualquier torneo de selecciones, cargá los resultados y calculá los puestos." },
      { property: "og:title", content: "Torneos partido a partido" },
      { property: "og:description", content: "Grupos, eliminatorias y resultados que actualizan tu palmarés privado." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Partidos,
});

const NEW = "__nueva__";
const selectCls = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm";

type Setup = { teams: number; hosts: string; mode: "auto" | "libre"; groups: GroupDef[] };
type MatchForm = {
  id?: string | undefined;
  stage: Stage;
  group_name: string;
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
  home_pens: string;
  away_pens: string;
  extra_time: boolean;
  played_on: string;
};
const emptyMatch = (stage: Stage = "group", group = ""): MatchForm => ({
  stage, group_name: group, home: "", away: "", home_goals: 0, away_goals: 0, home_pens: "", away_pens: "", extra_time: false, played_on: "",
});

function Partidos() {
  const { user, loading } = useAuth();
  const { data: matches } = useMatches();
  const { data: setups, isSuccess: setupsReady } = useSetups();
  const { data: sims } = useSimulations();
  const saveSetup = useSaveSetup();
  const saveMatch = useSaveMatch();
  const delMatch = useDeleteMatch();
  const saveSim = useSaveSimulation();

  const [tournamentId, setTournamentId] = useState(nationalTournaments[0]?.id ?? "mundial");
  const [choice, setChoice] = useState(NEW);
  const [newYear, setNewYear] = useState(2030);
  const [setup, setSetup] = useState<Setup>({ teams: 48, hosts: "", mode: "auto", groups: autoGroups(48) });
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState<MatchForm>(emptyMatch());
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({});

  const tournament = nationalTournaments.find((t) => t.id === tournamentId) ?? nationalTournaments[0];
  const official = tournament?.editions.find((e) => e.label === choice);
  const label = choice === NEW ? String(newYear) : choice;
  const year = choice === NEW ? newYear : official?.year ?? Number(label.replace(/[^0-9]/g, ""));
  const savedSetup = setups?.find((s) => s.tournament_id === tournamentId && s.edition_label === label);
  const ownEditions = (setups ?? []).filter((s) => s.tournament_id === tournamentId && !tournament?.editions.some((e) => e.label === s.edition_label));
  // Simulación guardada para esta edición: une los partidos con lo que ya cargaste en Simulaciones.
  const sim = sims?.find((s) => s.tournament_id === tournamentId && String(s.year) === label);
  const simEditions = (sims ?? [])
    .filter((s) => s.tournament_id === tournamentId)
    .map((s) => String(s.year))
    .filter((l, i, all) => all.indexOf(l) === i && !tournament?.editions.some((e) => e.label === l) && !ownEditions.some((o) => o.edition_label === l))
    .sort();
  const simLabels = new Set((sims ?? []).filter((s) => s.tournament_id === tournamentId).map((s) => String(s.year)));
  const participants = editionParticipants(
    sim ? { champion: sim.champion, runnerUp: sim.runner_up, third: sim.third, fourth: sim.fourth, placements: sim.placements } : official,
  );

  // Cargar la configuración guardada o partir de los datos oficiales, sin tocarlos.
  useEffect(() => {
    if (!setupsReady) return;
    if (savedSetup) {
      setSetup({ teams: savedSetup.teams, hosts: savedSetup.hosts.join(", "), mode: savedSetup.group_mode, groups: savedSetup.groups });
    } else {
      const teams = sim?.teams || official?.teams || 16;
      const hosts = sim?.hosts.length ? sim.hosts : official?.hosts ?? [];
      setSetup({ teams, hosts: hosts.join(", "), mode: "auto", groups: autoGroups(teams) });
    }
    setDirty(false);
    setForm(emptyMatch());
    setOpenGroups({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tournamentId, label, setupsReady, savedSetup?.id, sim?.id]);

  const editionMatches = useMemo(
    () => (matches ?? []).filter((m) => m.tournament_id === tournamentId && m.edition_label === label),
    [matches, tournamentId, label],
  );
  const result = useMemo(() => computeEditionResult(setup.groups, editionMatches), [setup.groups, editionMatches]);
  const stages: Stage[] = setup.mode === "auto" ? ["group", ...knockoutStagesFor(setup.teams)] : STAGES.map((s) => s.id);

  if (loading) return <p className="text-muted-foreground">Cargando...</p>;
  if (!user) {
    return (
      <div>
        <SectionTitle kicker="Partidos" title="Torneos partido a partido" />
        <MatchesNav />
        <div className="mx-auto max-w-lg text-center">
          <p className="mb-6 text-muted-foreground">Entrá a tu cuenta para cargar grupos y resultados. Solo vos vas a ver lo que guardes.</p>
          <Button asChild><Link to="/auth">Entrar</Link></Button>
        </div>
      </div>
    );
  }

  const updateSetup = (next: Partial<Setup>) => { setSetup((s) => ({ ...s, ...next })); setDirty(true); };
  const updateGroup = (index: number, group: GroupDef) => updateSetup({ groups: setup.groups.map((g, i) => (i === index ? group : g)) });
  const moveTeam = (gi: number, from: number, to: number) => {
    const g = setup.groups[gi];
    if (!g || to < 0 || to >= g.teams.length) return;
    const teams = [...g.teams];
    const [t] = teams.splice(from, 1);
    teams.splice(to, 0, t ?? "");
    updateGroup(gi, { ...g, teams });
  };

  async function persistSetup() {
    await saveSetup.mutateAsync({
      tournament_id: tournamentId,
      edition_label: label,
      year,
      teams: setup.teams,
      hosts: setup.hosts.split(",").map((s) => s.trim()).filter(Boolean),
      group_mode: setup.mode,
      groups: setup.groups.map((g) => ({ ...g, teams: g.teams.map((t) => (t ? canonicalTeam(t) : "")) })),
    });
    setDirty(false);
  }

  async function onSaveSetup() {
    try { await persistSetup(); toast.success("Grupos guardados"); }
    catch (err) { toast.error(err instanceof Error ? err.message : "No se pudo guardar"); }
  }

  async function onSaveMatch(e: React.FormEvent) {
    e.preventDefault();
    try {
      const home = canonicalTeam(form.home);
      const away = canonicalTeam(form.away);
      if (!home || !away) throw new Error("Elegí las dos selecciones.");
      if (home === away) throw new Error("Una selección no puede jugar contra sí misma.");
      if (form.stage === "group" && !form.group_name) throw new Error("Elegí el grupo del partido.");
      const hp = form.home_pens === "" ? null : Number(form.home_pens);
      const ap = form.away_pens === "" ? null : Number(form.away_pens);
      if ((hp == null) !== (ap == null)) throw new Error("Cargá los penales de las dos selecciones.");
      if (form.stage !== "group" && form.home_goals === form.away_goals && (hp == null || hp === ap)) {
        throw new Error("En eliminatorias, un empate necesita penales con un ganador.");
      }
      if (["final", "third"].includes(form.stage) && editionMatches.some((m) => m.stage === form.stage && m.id !== form.id)) {
        throw new Error(`Ya cargaste el partido de ${stageLabel(form.stage).toLowerCase()}. Editalo en la lista.`);
      }
      if (!savedSetup || dirty) await persistSetup();
      await saveMatch.mutateAsync({
        id: form.id,
        tournament_id: tournamentId,
        edition_label: label,
        year,
        stage: form.stage,
        group_name: form.stage === "group" ? form.group_name : null,
        home,
        away,
        home_goals: Number(form.home_goals) || 0,
        away_goals: Number(form.away_goals) || 0,
        home_pens: form.stage === "group" || form.home_goals !== form.away_goals ? null : hp,
        away_pens: form.stage === "group" || form.home_goals !== form.away_goals ? null : ap,
        extra_time: form.stage !== "group" && form.extra_time,
        played_on: form.played_on || null,
      });
      toast.success(form.id ? "Partido actualizado" : "Partido agregado");
      setForm(emptyMatch(form.stage, form.group_name));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  function editMatch(m: MatchRow) {
    setForm({
      id: m.id, stage: m.stage, group_name: m.group_name ?? "", home: m.home, away: m.away,
      home_goals: m.home_goals, away_goals: m.away_goals,
      home_pens: m.home_pens == null ? "" : String(m.home_pens), away_pens: m.away_pens == null ? "" : String(m.away_pens),
      extra_time: m.extra_time, played_on: m.played_on ?? "",
    });
    document.getElementById("match-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function applyToPalmares() {
    try {
      const teams = Math.max(setup.teams, result.ranking.length);
      if (!result.champion) throw new Error("Falta cargar la final con un ganador.");
      validatePlacements(teams, result.ranking);
      if (dirty) await persistSetup();
      const existing = sims?.find((s) => s.tournament_id === tournamentId && s.year === year);
      await saveSim.mutateAsync({
        ...(existing ? { id: existing.id } : {}),
        tournament_id: tournamentId,
        year,
        hosts: setup.hosts.split(",").map((s) => s.trim()).filter(Boolean),
        teams,
        champion: result.champion,
        runner_up: result.runnerUp,
        third: result.third,
        fourth: result.fourth,
        note: existing?.note || "Calculado desde los partidos",
        placements: result.placements,
      });
      toast.success("Palmarés actualizado con estos partidos");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo actualizar el palmarés");
    }
  }

  const groupTeams = setup.groups.find((g) => g.name === form.group_name)?.teams.filter(Boolean) ?? [];
  const teamField = (side: "home" | "away") => {
    const id = `match-${side}`;
    if (form.stage === "group" && groupTeams.length >= 2) {
      return (
        <select id={id} value={form[side]} onChange={(e) => setForm({ ...form, [side]: e.target.value })} className={selectCls}>
          <option value="">Elegir…</option>
          {groupTeams.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      );
    }
    return <CountrySelect id={id} value={form[side]} onChange={(v) => setForm({ ...form, [side]: v })} />;
  };
  const views = buildMatchViews(editionMatches, false);
  const viewOf = (m: MatchRow) => views.find((v) => v.key === m.id);

  return (
    <div>
      <SectionTitle kicker="Partidos" title="Torneos partido a partido" />
      <MatchesNav />
      <p className="-mt-2 mb-6 max-w-3xl text-sm text-muted-foreground">
        Elegí una copa y una edición (real o nueva), armá los grupos y cargá los resultados. Los datos oficiales no se borran: lo que cargues es privado y solo reemplaza esa edición en tu palmarés cuando tocás «Aplicar al palmarés».
      </p>

      <div className="surface-card mb-6 grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="m-tournament">Copa</Label>
          <select id="m-tournament" value={tournamentId} onChange={(e) => { setTournamentId(e.target.value); setChoice(NEW); }} className={selectCls}>
            {nationalTournaments.map((t) => <option key={t.id} value={t.id}>{t.shortName}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="m-edition">Edición</Label>
          <select id="m-edition" value={choice} onChange={(e) => setChoice(e.target.value)} className={selectCls}>
            <option value={NEW}>Nueva edición…</option>
            {ownEditions.length > 0 && (
              <optgroup label="Mis ediciones">
                {ownEditions.map((s) => <option key={s.id} value={s.edition_label}>{s.edition_label}</option>)}
              </optgroup>
            )}
            {simEditions.length > 0 && (
              <optgroup label="Mis simulaciones">
                {simEditions.map((l) => <option key={l} value={l}>{l} (simulada)</option>)}
              </optgroup>
            )}
            <optgroup label="Ediciones reales">
              {[...(tournament?.editions ?? [])].reverse().map((e) => <option key={e.label} value={e.label}>{e.label}{simLabels.has(e.label) ? " (con tu simulación)" : ""}</option>)}
            </optgroup>
          </select>
        </div>
        {choice === NEW && (
          <div>
            <Label htmlFor="m-year">Año</Label>
            <Input id="m-year" type="number" value={newYear} onChange={(e) => setNewYear(Number(e.target.value))} />
          </div>
        )}
      </div>

      <section className="surface-card mb-6 space-y-4 p-4">
        <h2 className="text-2xl">{tournament?.shortName} {label}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="m-teams">Participantes</Label>
            <Input id="m-teams" type="number" min={2} max={64} value={setup.teams} onChange={(e) => {
              const teams = Number(e.target.value);
              updateSetup(setup.mode === "auto" ? { teams, groups: refill(autoGroups(teams), setup.groups) } : { teams });
            }} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="m-hosts">Sedes</Label>
            <CountrySelect id="m-hosts" multiple value={setup.hosts} onChange={(hosts) => updateSetup({ hosts })} />
          </div>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Fase de grupos</legend>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant={setup.mode === "auto" ? "default" : "outline"} aria-pressed={setup.mode === "auto"}
              onClick={() => updateSetup({ mode: "auto", groups: refill(autoGroups(setup.teams), setup.groups) })}>
              Automática por cantidad
            </Button>
            <Button type="button" size="sm" variant={setup.mode === "libre" ? "default" : "outline"} aria-pressed={setup.mode === "libre"}
              onClick={() => updateSetup({ mode: "libre" })}>
              Libre
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {setup.mode === "auto"
              ? `${setup.groups.length} grupos para ${setup.teams} selecciones. Rondas: ${["group", ...knockoutStagesFor(setup.teams)].map((s) => stageLabel(s)).join(", ")}.`
              : "Agregá los grupos y selecciones que quieras; en los partidos podés usar cualquier ronda."}
          </p>
        </fieldset>
        {participants.length > 0 && (() => {
          const placed = new Set(setup.groups.flatMap((g) => g.teams.filter(Boolean).map((t) => canonicalTeam(t))));
          const missing = participants.filter((t) => !placed.has(t));
          return (
            <div className="rounded-md border border-border p-3">
              <p className="text-sm font-semibold">
                {sim ? "Selecciones de tu simulación" : "Selecciones de la edición real"} ({participants.length}{setup.teams > participants.length ? ` de ${setup.teams}` : ""})
              </p>
              <p className="mb-2 text-xs text-muted-foreground">
                {missing.length ? `${missing.length} todavía sin grupo.` : "Todas ya están en un grupo."} Las marcadas en dorado ya están ubicadas.
              </p>
              <ul className="mb-3 flex flex-wrap gap-1.5">
                {participants.map((t) => (
                  <li key={t} className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${placed.has(t) ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                    <CountryFlag country={t} /> {t}
                  </li>
                ))}
              </ul>
              <Button type="button" size="sm" variant="outline" disabled={!missing.length} onClick={() => {
                const r = fillGroups(setup.groups, missing);
                updateSetup({ groups: r.groups });
                setOpenGroups({});
                if (r.leftover.length) toast.warning(`No entraron ${r.leftover.length} selecciones: subí la cantidad de participantes o agregá grupos.`);
                else toast.success("Selecciones repartidas en los grupos. Podés moverlas con las flechas.");
              }}>
                Repartir en los grupos
              </Button>
            </div>
          );
        })()}
      </section>

      <section className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-2xl">Grupos</h2>
          {setup.mode === "libre" && (
            <Button type="button" size="sm" variant="outline" onClick={() => updateSetup({ groups: [...setup.groups, { name: String.fromCharCode(65 + setup.groups.length), teams: ["", "", "", ""] }] })}>
              <Plus /> Agregar grupo
            </Button>
          )}
          <Button type="button" size="sm" onClick={() => void onSaveSetup()} disabled={saveSetup.isPending}>
            Guardar grupos{dirty ? " *" : ""}
          </Button>
        </div>
        {setup.groups.length === 0 && <p className="text-sm text-muted-foreground">Sin fase de grupos.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {setup.groups.map((g, gi) => {
            const table = groupTable(g, editionMatches);
            return (
              <div key={gi} className="surface-card min-w-0 p-4">
                <div className="mb-2 flex items-center gap-2">
                  {setup.mode === "libre" ? (
                    <Input aria-label="Nombre del grupo" value={g.name} className="h-8 w-24" onChange={(e) => updateGroup(gi, { ...g, name: e.target.value })} />
                  ) : (
                    <h3 className="text-xl">Grupo {g.name}</h3>
                  )}
                  <Button type="button" size="sm" variant="outline" className="ml-auto" onClick={() => updateGroup(gi, sortGroupByStats(g, editionMatches))}>
                    Ordenar por puntos
                  </Button>
                  {setup.mode === "libre" && (
                    <Button type="button" size="icon" variant="ghost" aria-label={`Quitar grupo ${g.name}`} onClick={() => updateSetup({ groups: setup.groups.filter((_, i) => i !== gi) })}><Trash2 /></Button>
                  )}
                </div>
                {table.length > 0 && (
                  <div className="mb-3 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="text-muted-foreground">
                        <tr><th className="py-1 text-left">Pos</th><th className="text-left">Selección</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>DG</th><th>Pts</th></tr>
                      </thead>
                      <tbody>
                        {table.map((r, i) => (
                          <tr key={r.team} className="border-t border-border/60 text-center">
                            <td className="py-1 text-left font-semibold">{i + 1}º</td>
                            <td className="text-left"><span className="mr-1"><CountryFlag country={r.team} /></span>{r.team}</td>
                            <td>{r.played}</td><td>{r.won}</td><td>{r.drawn}</td><td>{r.lost}</td><td>{r.gf}</td><td>{r.ga}</td><td>{r.gd}</td>
                            <td className="font-semibold text-primary">{r.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <details open={openGroups[gi] ?? g.teams.some((t) => !t)} onToggle={(e) => { const isOpen = e.currentTarget.open; setOpenGroups((o) => (o[gi] === isOpen ? o : { ...o, [gi]: isOpen })); }}>
                  <summary className="cursor-pointer text-sm text-primary">Selecciones y posiciones</summary>
                  <ol className="mt-2 space-y-2">
                    {g.teams.map((team, ti) => (
                      <li key={ti} className="flex min-w-0 items-center gap-1">
                        <span className="w-6 shrink-0 text-sm font-semibold">{ti + 1}º</span>
                        <div className="min-w-0 flex-1">
                          <CountrySelect id={`g-${gi}-${ti}`} value={team} onChange={(v) => updateGroup(gi, { ...g, teams: g.teams.map((t, i) => (i === ti ? v : t)) })} />
                        </div>
                        <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Subir posición" disabled={ti === 0} onClick={() => moveTeam(gi, ti, ti - 1)}><ArrowUp /></Button>
                        <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Bajar posición" disabled={ti === g.teams.length - 1} onClick={() => moveTeam(gi, ti, ti + 1)}><ArrowDown /></Button>
                        {setup.mode === "libre" && (
                          <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Quitar selección" onClick={() => updateGroup(gi, { ...g, teams: g.teams.filter((_, i) => i !== ti) })}><X /></Button>
                        )}
                      </li>
                    ))}
                  </ol>
                  {setup.mode === "libre" && (
                    <Button type="button" size="sm" variant="ghost" className="mt-2" onClick={() => updateGroup(gi, { ...g, teams: [...g.teams, ""] })}><Plus /> Agregar selección</Button>
                  )}
                </details>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form id="match-form" onSubmit={onSaveMatch} className="surface-card h-fit space-y-4 p-4">
          <h2 className="text-2xl">{form.id ? "Editar partido" : "Agregar partido"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="match-stage">Ronda</Label>
              <select id="match-stage" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Stage })} className={selectCls}>
                {stages.map((s) => <option key={s} value={s}>{stageLabel(s)}</option>)}
              </select>
            </div>
            {form.stage === "group" ? (
              <div>
                <Label htmlFor="match-group">Grupo</Label>
                <select id="match-group" value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value, home: "", away: "" })} className={selectCls}>
                  <option value="">Elegir…</option>
                  {setup.groups.map((g) => <option key={g.name} value={g.name}>Grupo {g.name}</option>)}
                </select>
              </div>
            ) : (
              <div>
                <Label htmlFor="match-date">Fecha (opcional)</Label>
                <Input id="match-date" type="date" value={form.played_on} onChange={(e) => setForm({ ...form, played_on: e.target.value })} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-[1fr_4.5rem] items-end gap-2">
            <div className="min-w-0"><Label htmlFor="match-home">Selección 1</Label>{teamField("home")}</div>
            <div><Label htmlFor="match-hg">Goles</Label><Input id="match-hg" type="number" min={0} value={form.home_goals} onChange={(e) => setForm({ ...form, home_goals: Number(e.target.value) })} /></div>
            <div className="min-w-0"><Label htmlFor="match-away">Selección 2</Label>{teamField("away")}</div>
            <div><Label htmlFor="match-ag">Goles</Label><Input id="match-ag" type="number" min={0} value={form.away_goals} onChange={(e) => setForm({ ...form, away_goals: Number(e.target.value) })} /></div>
          </div>
          {form.stage !== "group" && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.extra_time} onChange={(e) => setForm({ ...form, extra_time: e.target.checked })} />
                Hubo tiempo suplementario
              </label>
              {form.home_goals === form.away_goals && (
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="match-hp">Penales selección 1</Label><Input id="match-hp" type="number" min={0} value={form.home_pens} onChange={(e) => setForm({ ...form, home_pens: e.target.value })} /></div>
                  <div><Label htmlFor="match-ap">Penales selección 2</Label><Input id="match-ap" type="number" min={0} value={form.away_pens} onChange={(e) => setForm({ ...form, away_pens: e.target.value })} /></div>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={saveMatch.isPending}>{form.id ? "Guardar cambios" : "Agregar partido"}</Button>
            {form.id && <Button type="button" variant="outline" onClick={() => setForm(emptyMatch(form.stage, form.group_name))}>Cancelar</Button>}
          </div>
        </form>

        <div className="space-y-6">
          <section className="surface-card p-4">
            <h2 className="mb-2 text-2xl">Puestos calculados</h2>
            {result.ranking.length === 0 ? (
              <p className="text-sm text-muted-foreground">Cargá grupos o partidos para ver los puestos.</p>
            ) : (
              <>
                {result.warnings.map((w) => <p key={w} className="mb-2 rounded-md border border-accent/50 px-3 py-2 text-xs text-accent">{w}</p>)}
                <ol className="max-h-80 space-y-1 overflow-y-auto text-sm">
                  {result.ranking.map((p) => (
                    <li key={p.team} className="flex items-center gap-2 border-b border-border/40 py-1">
                      <span className="w-8 font-display text-lg text-primary">{p.place}º</span>
                      <CountryFlag country={p.team} />
                      <span className="min-w-0 flex-1 break-words">{p.team}</span>
                      <span className="text-xs text-muted-foreground">{stageForPlace(p.place, Math.max(setup.teams, result.ranking.length))}</span>
                      <span className="w-14 text-right text-xs font-semibold">{editionPoints({ teams: Math.max(setup.teams, result.ranking.length) }, p.place)} pts</span>
                    </li>
                  ))}
                </ol>
                <Button className="mt-4 w-full" onClick={() => void applyToPalmares()} disabled={saveSim.isPending || !result.champion}>
                  Aplicar al palmarés
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Guarda estos puestos como tu versión de {tournament?.shortName} {year}. Se ve en el palmarés, el medallero, la tabla histórica y los países cuando activás «Incluir mis simulaciones».
                </p>
              </>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-2xl">Partidos ({editionMatches.length})</h2>
            {editionMatches.length === 0 && <p className="text-sm text-muted-foreground">Todavía no cargaste partidos en esta edición.</p>}
            <div className="space-y-5">
              {STAGES.map((s) => {
                const list = editionMatches.filter((m) => m.stage === s.id);
                if (!list.length) return null;
                return (
                  <div key={s.id}>
                    <h3 className="mb-2 font-semibold text-primary">{s.label}</h3>
                    <div className="space-y-2">
                      {list.map((m) => {
                        const view = viewOf(m);
                        return (
                          <div key={m.id} className="relative">
                            {view && <MatchLine match={view} showEdition={false} />}
                            <div className="mt-1 flex justify-end gap-1">
                              <Button size="sm" variant="ghost" onClick={() => editMatch(m)}><Pencil /> Editar</Button>
                              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => void delMatch.mutateAsync(m.id).then(() => toast.success("Partido borrado"))}><Trash2 /> Borrar</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Conserva las selecciones ya elegidas al regenerar grupos automáticos. */
function refill(fresh: GroupDef[], previous: GroupDef[]): GroupDef[] {
  return fresh.map((g, i) => ({ ...g, teams: g.teams.map((_, ti) => previous[i]?.teams[ti] ?? "") }));
}
