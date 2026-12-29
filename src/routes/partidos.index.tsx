import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { nationalTournaments } from "@/data/nations";
import { canonicalTeam, editionPoints } from "@/data/compute";
import { stageForPlace, validatePlacements } from "@/data/placements";
import {
  STAGES,
  aggregateTie,
  autoGroups,
  computeEditionResult,
  editionParticipants,
  fillGroups,
  groupQualifiers,
  groupTable,
  isGroupStage,
  knockoutCandidates,
  knockoutStagesFor,
  pendingTies,
  sortGroupByStats,
  stageLabel,
  type GroupDef,
  type Stage,
} from "@/data/matches";
import { useAuth } from "@/lib/auth";
import { useDeleteMatch, useImportHistoricalEdition, useMatches, useSaveMatch, useSaveSetup, useSetups, type MatchRow } from "@/lib/matches";
import { historicalImportFor, missingEditionMatches } from "@/data/historical-national";
import { useSaveSimulation, useSimulations } from "@/lib/simulations";
import { buildMatchViews } from "@/lib/match-views";
import { shouldLoadMatchSetup } from "@/lib/match-editor-sync";
import { MatchLine, MatchesNav } from "@/components/MatchBits";
import { SectionTitle } from "@/components/PodiumBits";
import { CountrySelect } from "@/components/CountrySelect";
import { CountryFlag, TeamName } from "@/components/CountryFlag";
import { QualifiedPicker, QualifiedSummary } from "@/components/QualifierPanels";
import { defaultTeams, upcomingYears } from "@/data/schedule";
import {
  baseTournament,
  joinQualifierState,
  qualifiedByZone,
  qualifierId,
  splitQualifierState,
  suggestQualified,
  zoneGroups,
  zonesFor,
} from "@/data/qualifiers";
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

type Setup = { teams: number; hosts: string; mode: "auto" | "libre"; groups: GroupDef[]; second: GroupDef[]; qualified: string[]; slots: number };
const OTHER = "__otra__";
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
  is_replay: boolean;
  /** 0 = partido único, 1 = ida, 2 = vuelta. */
  leg: 0 | 1 | 2;
};
const emptyMatch = (stage: Stage = "group", group = ""): MatchForm => ({
  stage, group_name: group, home: "", away: "", home_goals: 0, away_goals: 0, home_pens: "", away_pens: "", extra_time: false, played_on: "", is_replay: false, leg: 0,
});
const tieKey = (a: string, b: string) => [canonicalTeam(a), canonicalTeam(b)].sort().join("|");

function Partidos() {
  const { user, loading } = useAuth();
  const { data: matches, isSuccess: matchesReady } = useMatches();
  const { data: setups, isSuccess: setupsReady } = useSetups();
  const { data: sims } = useSimulations();
  const saveSetup = useSaveSetup();
  const saveMatch = useSaveMatch();
  const delMatch = useDeleteMatch();
  const saveSim = useSaveSimulation();
  const importHistorical = useImportHistoricalEdition();

  const [tournamentId, setTournamentId] = useState(nationalTournaments[0]?.id ?? "mundial");
  const [choice, setChoice] = useState(NEW);
  const [newYear, setNewYear] = useState(2030);
  const [phase, setPhase] = useState<"final" | "elim">("final");
  const [zoneId, setZoneId] = useState("");
  const [setup, setSetup] = useState<Setup>({ teams: 48, hosts: "", mode: "auto", groups: autoGroups(48), second: [], qualified: [], slots: 0 });
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState<MatchForm>(emptyMatch());
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [freeTeam, setFreeTeam] = useState<{ home: boolean; away: boolean }>({ home: false, away: false });
  const loadedEdition = useRef<string | null>(null);

  const tournament = nationalTournaments.find((t) => t.id === tournamentId) ?? nationalTournaments[0];
  const official = tournament?.editions.find((e) => e.label === choice);
  const label = choice === NEW ? String(newYear) : choice;
  const zones = zonesFor(tournamentId);
  const zone = phase === "elim" ? zones.find((z) => z.id === zoneId) ?? zones[0] : undefined;
  const isQualifier = !!zone;
  // Id con el que se guardan grupos y partidos: el del torneo o el de la zona de eliminatorias.
  const compId = zone ? qualifierId(tournamentId, zone.id) : tournamentId;
  const competitionName = zone ? `Eliminatorias ${tournament?.shortName} · ${zone.name}` : tournament?.shortName;
  const historical = tournamentId === "mundial" || isQualifier ? undefined : historicalImportFor(tournamentId, label);
  const year = choice === NEW ? newYear : official?.year ?? Number(label.replace(/[^0-9]/g, ""));
  const savedSetup = setups?.find((s) => s.tournament_id === compId && s.edition_label === label);
  // Una edición propia aparece aunque por ahora solo tenga eliminatorias.
  const ownEditions = [...new Set((setups ?? [])
    .filter((s) => baseTournament(s.tournament_id) === tournamentId && !tournament?.editions.some((e) => e.label === s.edition_label))
    .map((s) => s.edition_label))].sort();
  // Simulación guardada para esta edición: une los partidos con lo que ya cargaste en Simulaciones.
  const sim = isQualifier ? undefined : sims?.find((s) => s.tournament_id === tournamentId && String(s.year) === label);
  const simEditions = (sims ?? [])
    .filter((s) => s.tournament_id === tournamentId)
    .map((s) => String(s.year))
    .filter((l, i, all) => all.indexOf(l) === i && !tournament?.editions.some((e) => e.label === l) && !ownEditions.includes(l))
    .sort();
  const simLabels = new Set((sims ?? []).filter((s) => s.tournament_id === tournamentId).map((s) => String(s.year)));
  const zoneQualified = qualifiedByZone(setups ?? [], tournamentId, label);
  const suggestedYears = upcomingYears(tournamentId, [...ownEditions, ...simEditions]);
  const participants = isQualifier ? [] : editionParticipants(
    sim ? { champion: sim.champion, runnerUp: sim.runner_up, third: sim.third, fourth: sim.fourth, placements: sim.placements } : official,
  );

  // Cargar la configuración guardada o partir de los datos oficiales, sin tocarlos.
  useEffect(() => {
    if (!setupsReady) return;
    const editionKey = JSON.stringify([user?.id, compId, label]);
    if (!shouldLoadMatchSetup(loadedEdition.current, editionKey, dirty)) return;
    loadedEdition.current = editionKey;
    if (savedSetup) {
      const stored = splitQualifierState(savedSetup.second_groups);
      setSetup({ teams: savedSetup.teams, hosts: savedSetup.hosts.join(", "), mode: savedSetup.group_mode, groups: savedSetup.groups, second: stored.second, qualified: stored.qualified, slots: stored.slots ?? zone?.slots ?? 0 });
    } else {
      const finalSetup = setups?.find((s) => s.tournament_id === tournamentId && s.edition_label === label);
      const hosts = sim?.hosts.length ? sim.hosts : finalSetup?.hosts.length ? finalSetup.hosts : official?.hosts ?? [];
      if (zone) {
        const teams = Math.max(2, zone.groups * zone.size || zone.slots * 3);
        setSetup({ teams, hosts: hosts.join(", "), mode: "libre", groups: zoneGroups(zone), second: [], qualified: [], slots: zone.slots });
      } else {
        const teams = sim?.teams || official?.teams || defaultTeams(tournamentId);
        setSetup({ teams, hosts: hosts.join(", "), mode: "auto", groups: autoGroups(teams), second: [], qualified: [], slots: 0 });
      }
    }
    setDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, compId, label, setupsReady, savedSetup?.id, sim?.id]);

  // Only choosing a different edition clears the editor, never a background read or save.
  useEffect(() => {
    setForm(emptyMatch());
    setOpenGroups({});
    setFreeTeam({ home: false, away: false });
  }, [user?.id, compId, label]);

  const editionMatches = useMemo(
    () => (matches ?? []).filter((m) => m.tournament_id === compId && m.edition_label === label),
    [matches, compId, label],
  );
  const result = useMemo(() => computeEditionResult(setup.groups, editionMatches, setup.second), [setup.groups, setup.second, editionMatches]);
  const autoStages: Stage[] = setup.second.length ? ["group", "group2", "sf", "third", "final"] : ["group", ...knockoutStagesFor(setup.teams)];
  const stages: Stage[] = setup.mode === "auto" ? autoStages : STAGES.map((s) => s.id).filter((s) => s !== "group2" || setup.second.length > 0);

  if (loading) return <p className="text-muted-foreground">Cargando...</p>;
  if (!user) {
    return (
      <div>
        <SectionTitle kicker="Simulaciones" title="Torneos partido a partido" />
        <MatchesNav />
        <div className="mx-auto max-w-lg text-center">
          <p className="mb-6 text-muted-foreground">Entrá a tu cuenta para cargar grupos y resultados. Solo vos vas a ver lo que guardes.</p>
          <Button asChild><Link to="/auth">Entrar</Link></Button>
        </div>
      </div>
    );
  }

  const updateSetup = (next: Partial<Setup>) => { setSetup((s) => ({ ...s, ...next })); setDirty(true); };
  const groupsOf = (stage: Stage) => (stage === "group2" ? setup.second : setup.groups);
  const setGroupsOf = (stage: Stage, list: GroupDef[]) => updateSetup(stage === "group2" ? { second: list } : { groups: list });
  const updateGroup = (stage: Stage, index: number, group: GroupDef) => setGroupsOf(stage, groupsOf(stage).map((g, i) => (i === index ? group : g)));
  const moveTeam = (stage: Stage, gi: number, from: number, to: number) => {
    const g = groupsOf(stage)[gi];
    if (!g || to < 0 || to >= g.teams.length) return;
    const teams = [...g.teams];
    const [t] = teams.splice(from, 1);
    teams.splice(to, 0, t ?? "");
    updateGroup(stage, gi, { ...g, teams });
  };

  async function persistSetup() {
    if (!Number.isInteger(year) || year < 1900 || year > 2200) throw new Error("Revisá el año de la edición.");
    const second = setup.second.map((g) => ({ ...g, teams: g.teams.map((t) => (t ? canonicalTeam(t) : "")) }));
    await saveSetup.mutateAsync({
      tournament_id: compId,
      edition_label: label,
      year,
      teams: setup.teams,
      hosts: setup.hosts.split(",").map((s) => s.trim()).filter(Boolean),
      group_mode: setup.mode,
      groups: setup.groups.map((g) => ({ ...g, teams: g.teams.map((t) => (t ? canonicalTeam(t) : "")) })),
      second_groups: isQualifier ? joinQualifierState(second, setup.qualified, setup.slots) : second,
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
      const inGroup = isGroupStage(form.stage);
      if (inGroup && !form.group_name) throw new Error("Elegí el grupo del partido.");
      const hp = form.home_pens === "" ? null : Number(form.home_pens);
      const ap = form.away_pens === "" ? null : Number(form.away_pens);
      if ((hp == null) !== (ap == null)) throw new Error("Cargá los penales de las dos selecciones.");
      const leg = inGroup || form.is_replay ? 0 : form.leg;
      const others = editionMatches.filter((m) => m.stage === form.stage && m.id !== form.id);
      const firstLeg = leg === 2 ? others.find((m) => m.leg === 1 && tieKey(m.home, m.away) === tieKey(home, away)) : undefined;
      if (leg === 2 && !firstLeg) throw new Error("Cargá primero la ida de este cruce.");
      if (leg && others.some((m) => m.leg === leg && tieKey(m.home, m.away) === tieKey(home, away))) {
        throw new Error(`Ya cargaste la ${leg === 1 ? "ida" : "vuelta"} de este cruce. Editala en la lista.`);
      }
      const agg = firstLeg ? aggregateTie(firstLeg, { ...firstLeg, home, away, home_goals: Number(form.home_goals) || 0, away_goals: Number(form.away_goals) || 0, home_pens: hp, away_pens: ap }) : null;
      const levelForPens = agg ? agg.home_goals === agg.away_goals : leg === 0 && form.home_goals === form.away_goals;
      const undecided = leg !== 1 && levelForPens && (hp == null || hp === ap);
      if (!inGroup && form.is_replay && undecided) throw new Error("El desempate necesita un ganador (goles o penales).");
      if (["final", "third"].includes(form.stage) && others.some((m) => !!m.is_replay === form.is_replay && (m.leg ?? 0) === leg)) {
        throw new Error(`Ya cargaste el partido de ${stageLabel(form.stage).toLowerCase()}${form.is_replay ? " (desempate)" : leg ? (leg === 1 ? " (ida)" : " (vuelta)") : ""}. Editalo en la lista.`);
      }
      if (!savedSetup || dirty) await persistSetup();
      await saveMatch.mutateAsync({
        id: form.id,
        tournament_id: compId,
        edition_label: label,
        year,
        stage: form.stage,
        group_name: inGroup ? form.group_name : null,
        home,
        away,
        home_goals: Number(form.home_goals) || 0,
        away_goals: Number(form.away_goals) || 0,
        home_pens: inGroup || !levelForPens ? null : hp,
        away_pens: inGroup || !levelForPens ? null : ap,
        extra_time: !inGroup && leg !== 1 && form.extra_time,
        played_on: form.played_on || null,
        is_replay: form.is_replay,
        leg: leg || null,
      });
      if (leg === 1) toast.success("Ida guardada: ahora cargá la vuelta de este cruce.");
      else if (!inGroup && undecided) toast.info(leg === 2 ? "Global empatado: cargá los penales o un desempate." : "Empate sin ganador: cargá el desempate y elegí «Desempate».");
      else toast.success(form.id ? "Partido actualizado" : "Partido agregado");
      setForm(emptyMatch(form.stage, form.group_name));
      setFreeTeam({ home: false, away: false });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  function editMatch(m: MatchRow) {
    setForm({
      id: m.id, stage: m.stage, group_name: m.group_name ?? "", home: m.home, away: m.away,
      home_goals: m.home_goals, away_goals: m.away_goals,
      home_pens: m.home_pens == null ? "" : String(m.home_pens), away_pens: m.away_pens == null ? "" : String(m.away_pens),
      extra_time: m.extra_time, played_on: m.played_on ?? "", is_replay: !!m.is_replay, leg: m.leg ?? 0,
    });
    setFreeTeam({ home: false, away: false });
    document.getElementById("match-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function applyToPalmares() {
    try {
      const teams = Math.max(setup.teams, result.ranking.length);
      if (!result.champion) throw new Error("Falta un campeón: cargá la final con un ganador o, si no hubo final, ordená la tabla del grupo.");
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

  const groupTeams = groupsOf(form.stage).find((g) => g.name === form.group_name)?.teams.filter(Boolean) ?? [];
  // En eliminatorias se ofrecen los clasificados: ganadores de la ronda anterior o los mejores de los grupos.
  const roundCandidates = isGroupStage(form.stage) ? groupTeams : knockoutCandidates(form.stage, stages, setup.groups, setup.second, editionMatches);
  const stageOthers = editionMatches.filter((m) => m.stage === form.stage && m.id !== form.id);
  // En la vuelta se ofrecen las selecciones cuya ida ya está cargada y espera su vuelta.
  const awaitingReturn = new Set(form.leg === 2 ? pendingTies(stageOthers).filter((m) => m.leg === 1).flatMap((m) => [canonicalTeam(m.home), canonicalTeam(m.away)]) : []);
  const busy = new Set(
    stageOthers
      .filter(() => !isGroupStage(form.stage) && !form.is_replay)
      .filter((m) => !m.is_replay)
      .flatMap((m) => [canonicalTeam(m.home), canonicalTeam(m.away)])
      .filter((t) => !awaitingReturn.has(t)),
  );
  const formFirstLeg = form.leg === 2 && form.home && form.away
    ? stageOthers.find((m) => m.leg === 1 && tieKey(m.home, m.away) === tieKey(form.home, form.away))
    : undefined;
  const formAgg = formFirstLeg
    ? aggregateTie({ ...formFirstLeg, home: form.home, away: form.away, home_goals: Number(form.home_goals) || 0, away_goals: Number(form.away_goals) || 0 }, formFirstLeg)
    : null;
  const showPens = form.leg === 1 && !form.is_replay ? false : formAgg ? formAgg.home_goals === formAgg.away_goals : form.home_goals === form.away_goals;
  const aggregateOf = (m: MatchRow) => {
    if (m.leg !== 2) return undefined;
    const first = editionMatches.find((o) => o.stage === m.stage && o.leg === 1 && tieKey(o.home, o.away) === tieKey(m.home, m.away));
    if (!first) return "Falta la ida";
    const a = aggregateTie(m, first);
    return `Global ${a.home_goals}-${a.away_goals}`;
  };
  const teamField = (side: "home" | "away") => {
    const id = `match-${side}`;
    const other = side === "home" ? form.away : form.home;
    const options = roundCandidates.filter((t) => !busy.has(canonicalTeam(t)) && canonicalTeam(t) !== canonicalTeam(other));
    const current = form[side];
    const showSelect = !freeTeam[side] && (options.length > 0 || (!!current && roundCandidates.includes(current))) && (isGroupStage(form.stage) ? groupTeams.length >= 2 : true);
    if (showSelect) {
      const list = current && !options.includes(current) ? [current, ...options] : options;
      return (
        <select id={id} value={current} className={selectCls} onChange={(e) => {
          if (e.target.value === OTHER) { setFreeTeam((f) => ({ ...f, [side]: true })); setForm({ ...form, [side]: "" }); return; }
          setForm({ ...form, [side]: e.target.value });
        }}>
          <option value="">Elegir…</option>
          {list.map((t) => <option key={t} value={t}>{t}</option>)}
          <option value={OTHER}>Otra selección…</option>
        </select>
      );
    }
    return (
      <div>
        <CountrySelect id={id} value={current} onChange={(v) => setForm({ ...form, [side]: v })} />
        {freeTeam[side] && roundCandidates.length > 0 && (
          <button type="button" className="mt-1 text-xs text-primary underline" onClick={() => setFreeTeam((f) => ({ ...f, [side]: false }))}>Ver clasificados</button>
        )}
      </div>
    );
  };
  const views = buildMatchViews(editionMatches, false);
  const hostList = setup.hosts.split(",").map((s) => s.trim()).filter(Boolean);
  const fromQualifiers = zoneQualified.flatMap((z) => z.teams);
  const finalList = [...new Set([...hostList, ...fromQualifiers].map((t) => canonicalTeam(t)))];
  const zoneParticipants = [...new Set(
    [...setup.groups, ...setup.second].flatMap((g) => g.teams)
      .concat(editionMatches.flatMap((m) => [m.home, m.away]))
      .filter(Boolean)
      .map((t) => canonicalTeam(t)),
  )];

  function renderGroups(stage: Stage) {
    const list = groupsOf(stage);
    const editable = stage === "group2" || setup.mode === "libre";
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((g, gi) => {
          const table = groupTable(g, editionMatches, stage);
          const key = `${stage}-${gi}`;
          return (
            <div key={key} className="surface-card min-w-0 p-4">
              <div className="mb-2 flex items-center gap-2">
                {editable ? (
                  <Input aria-label="Nombre del grupo" value={g.name} className="h-8 w-24" onChange={(e) => updateGroup(stage, gi, { ...g, name: e.target.value })} />
                ) : (
                  <h3 className="text-xl">Grupo {g.name}</h3>
                )}
                <Button type="button" size="sm" variant="outline" className="ml-auto" onClick={() => updateGroup(stage, gi, sortGroupByStats(g, editionMatches, stage))}>
                  Ordenar por puntos
                </Button>
                {editable && (
                  <Button type="button" size="icon" variant="ghost" aria-label={`Quitar grupo ${g.name}`} onClick={() => setGroupsOf(stage, list.filter((_, i) => i !== gi))}><Trash2 /></Button>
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
                          <td className="text-left"><TeamName name={r.team} /></td>
                          <td>{r.played}</td><td>{r.won}</td><td>{r.drawn}</td><td>{r.lost}</td><td>{r.gf}</td><td>{r.ga}</td><td>{r.gd}</td>
                          <td className="font-semibold text-primary">{r.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <details open={openGroups[key] ?? g.teams.some((t) => !t)} onToggle={(e) => { const isOpen = e.currentTarget.open; setOpenGroups((o) => (o[key] === isOpen ? o : { ...o, [key]: isOpen })); }}>
                <summary className="cursor-pointer text-sm text-primary">Selecciones y posiciones</summary>
                <ol className="mt-2 space-y-2">
                  {g.teams.map((team, ti) => (
                    <li key={ti} className="flex min-w-0 items-center gap-1">
                      <span className="w-6 shrink-0 text-sm font-semibold">{ti + 1}º</span>
                      <div className="min-w-0 flex-1">
                        <CountrySelect id={`g-${key}-${ti}`} value={team} onChange={(v) => updateGroup(stage, gi, { ...g, teams: g.teams.map((t, i) => (i === ti ? v : t)) })} />
                      </div>
                      <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Subir posición" disabled={ti === 0} onClick={() => moveTeam(stage, gi, ti, ti - 1)}><ArrowUp /></Button>
                      <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Bajar posición" disabled={ti === g.teams.length - 1} onClick={() => moveTeam(stage, gi, ti, ti + 1)}><ArrowDown /></Button>
                      {editable && (
                        <Button type="button" size="icon" variant="ghost" className="h-8 w-8" aria-label="Quitar selección" onClick={() => updateGroup(stage, gi, { ...g, teams: g.teams.filter((_, i) => i !== ti) })}><X /></Button>
                      )}
                    </li>
                  ))}
                </ol>
                {editable && (
                  <Button type="button" size="sm" variant="ghost" className="mt-2" onClick={() => updateGroup(stage, gi, { ...g, teams: [...g.teams, ""] })}><Plus /> Agregar selección</Button>
                )}
              </details>
            </div>
          );
        })}
      </div>
    );
  }
  const viewOf = (m: MatchRow) => views.find((v) => v.key === m.id);

  return (
    <div>
      <SectionTitle kicker="Simulaciones" title="Torneos partido a partido" />
      <MatchesNav />
      <p className="-mt-2 mb-6 max-w-3xl text-sm text-muted-foreground">
        Elegí una copa y una edición (real o nueva), armá los grupos y cargá los resultados. Los datos oficiales no se borran: lo que cargues es privado y solo reemplaza esa edición en tu palmarés cuando tocás «Aplicar al palmarés».
      </p>

      <div className="surface-card mb-6 grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="m-tournament">Copa</Label>
          <select id="m-tournament" value={tournamentId} onChange={(e) => { setTournamentId(e.target.value); setChoice(NEW); setPhase("final"); setZoneId(""); setNewYear(upcomingYears(e.target.value)[0] ?? 2030); }} className={selectCls}>
            {nationalTournaments.map((t) => <option key={t.id} value={t.id}>{t.shortName}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="m-edition">Edición</Label>
          <select id="m-edition" value={choice} onChange={(e) => setChoice(e.target.value)} className={selectCls}>
            <option value={NEW}>Nueva edición…</option>
            {ownEditions.length > 0 && (
              <optgroup label="Mis ediciones">
                {ownEditions.map((l) => <option key={l} value={l}>{l}</option>)}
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
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestedYears.map((y) => (
                <Button key={y} type="button" size="sm" variant={y === newYear ? "default" : "outline"} aria-pressed={y === newYear} onClick={() => setNewYear(y)}>{y}</Button>
              ))}
            </div>
          </div>
        )}
        {zones.length > 0 && (
          <div>
            <Label htmlFor="m-phase">Fase</Label>
            <select id="m-phase" value={phase} onChange={(e) => setPhase(e.target.value === "elim" ? "elim" : "final")} className={selectCls}>
              <option value="final">Torneo final</option>
              <option value="elim">Eliminatorias</option>
            </select>
          </div>
        )}
        {zone && zones.length > 1 && (
          <div>
            <Label htmlFor="m-zone">Zona</Label>
            <select id="m-zone" value={zone.id} onChange={(e) => setZoneId(e.target.value)} className={selectCls}>
              {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {historical && (
        <section className="surface-card mb-6 space-y-3 p-4" aria-label={`Carga histórica de ${historical.name}`}>
          <h2 className="text-2xl">Resultados reales · {historical.name}</h2>
          <p className="text-sm text-muted-foreground">
            {historical.matches.length} partidos verificados, con grupos, fechas, prórrogas y penales registrados.
            Solo se agregan los cruces que faltan; tus marcadores y grupos guardados se conservan. Si no tenés grupos guardados, se crean los grupos reales de esta edición.
            El palmarés no cambia hasta que pulses «Aplicar al palmarés».
          </p>
          <a className="text-sm text-primary underline" href={historical.source} target="_blank" rel="noreferrer">Fuente: {historical.sourceName ?? "RSSSF"} · {historical.name}</a>
          <details className="text-sm">
            <summary className="cursor-pointer">Ver los {historical.matches.length} resultados verificados</summary>
            <ul className="mt-3 space-y-2">
              {historical.matches.map((m, index) => <li key={`${m.stage}-${m.home}-${m.away}-${index}`}>
                {m.played_on} · {m.group_name ? `Grupo ${m.group_name}` : stageLabel(m.stage)} · <TeamName name={m.home} /> {m.home_goals}–{m.away_goals} <TeamName name={m.away} />
                {m.extra_time ? " · prórroga" : ""}{m.home_pens != null ? ` · penales ${m.home_pens}–${m.away_pens}` : ""}
              </li>)}
            </ul>
          </details>
          <p className="text-sm" aria-live="polite">{matchesReady ? `${missingEditionMatches(editionMatches, historical.matches).length} partidos por agregar; ${historical.matches.length - missingEditionMatches(editionMatches, historical.matches).length} cruces ya cargados.` : "Revisando tus partidos…"}</p>
          {dirty && <p className="text-sm text-muted-foreground">Guardá primero tus cambios de grupos para conservarlos.</p>}
          <Button type="button" disabled={dirty || !matchesReady || !setupsReady || importHistorical.isPending || saveMatch.isPending || saveSetup.isPending || missingEditionMatches(editionMatches, historical.matches).length === 0}
            onClick={() => importHistorical.mutate({ tournamentId, label }, {
              onSuccess: ({ added, kept }) => toast.success(`${added} partidos agregados. ${kept} cruces existentes conservados.`),
              onError: () => toast.error("No se pudo completar la carga. Tus partidos anteriores se conservan; podés reintentar."),
            })}>
            {importHistorical.isPending ? "Cargando resultados…" : `Agregar resultados reales de ${historical.name}`}
          </Button>
          <p className="text-xs text-muted-foreground">No inicies otra carga de esta edición desde otra pestaña mientras se guarda.</p>
        </section>
      )}

      <section className="surface-card mb-6 space-y-4 p-4">
        <h2 className="text-2xl">{competitionName} {label}</h2>
        {choice === NEW && (
          <p className="-mt-2 text-xs text-muted-foreground">
            Edición nueva: elegí la sede y las selecciones y tocá «Guardar grupos» para que quede en «Mis ediciones».
          </p>
        )}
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
        {isQualifier && (
          <p className="text-xs text-muted-foreground">
            En eliminatorias los grupos y rondas son libres. Para ida y vuelta en un grupo, cargá los dos partidos. En repechajes usá de dieciseisavos a semifinales: «Final» admite un solo cruce.
          </p>
        )}
        <fieldset className={isQualifier ? "hidden" : ""}>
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
              ? `${setup.groups.length} grupos para ${setup.teams} selecciones. Rondas: ${autoStages.map((s) => stageLabel(s)).join(", ")}.`
              : "Agregá los grupos y selecciones que quieras; en los partidos podés usar cualquier ronda."}
          </p>
        </fieldset>
        {!isQualifier && fromQualifiers.length > 0 && (
          <QualifiedSummary
            zones={zoneQualified}
            total={finalList.length}
            teams={setup.teams}
            onDistribute={() => {
              const r = fillGroups(setup.groups, finalList);
              updateSetup({ groups: r.groups });
              setOpenGroups({});
              if (r.leftover.length) toast.warning(`No entraron ${r.leftover.length} selecciones: agregá lugares en los grupos.`);
              else toast.success("Clasificados repartidos en los grupos. Podés moverlos con las flechas.");
            }}
          />
        )}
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
                    <TeamName name={t} />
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
        {renderGroups("group")}
      </section>

      <section className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-2xl">Segunda fase de grupos</h2>
          {setup.second.length === 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={() => updateSetup({ second: [{ name: "1", teams: ["", "", "", ""] }, { name: "2", teams: ["", "", "", ""] }] })}>
              <Plus /> Agregar segunda fase
            </Button>
          ) : (
            <>
              <Button type="button" size="sm" variant="outline" onClick={() => updateSetup({ second: [...setup.second, { name: String(setup.second.length + 1), teams: ["", "", "", ""] }] })}>
                <Plus /> Agregar grupo
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => {
                const slots = setup.second.reduce((n, g) => n + g.teams.length, 0);
                const r = fillGroups(setup.second, groupQualifiers(setup.groups, editionMatches, "group", slots));
                updateSetup({ second: r.groups });
                toast.success("Segunda fase completada con los mejores de cada grupo. Podés cambiarlos.");
              }}>
                Completar con clasificados
              </Button>
              <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => updateSetup({ second: [] })}>
                <Trash2 /> Quitar segunda fase
              </Button>
              <Button type="button" size="sm" onClick={() => void onSaveSetup()} disabled={saveSetup.isPending}>
                Guardar grupos{dirty ? " *" : ""}
              </Button>
            </>
          )}
        </div>
        <p className="mb-3 max-w-3xl text-xs text-muted-foreground">
          Para torneos como los Mundiales de 1974, 1978 y 1982, donde los mejores de la primera fase jugaron otra ronda de grupos.
          {setup.mode === "auto" && setup.second.length > 0 ? " Después siguen semifinales, tercer puesto y final (si no hubo semifinales, cargá directo la final)." : ""}
        </p>
        {setup.second.length > 0 && renderGroups("group2")}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form id="match-form" onSubmit={onSaveMatch} className="surface-card h-fit space-y-4 p-4">
          <h2 className="text-2xl">{form.id ? "Editar partido" : "Agregar partido"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="match-stage">Ronda</Label>
              <select id="match-stage" value={form.stage} onChange={(e) => { setForm({ ...form, stage: e.target.value as Stage, group_name: "", home: "", away: "", ...(isGroupStage(e.target.value) ? { leg: 0 as const } : {}) }); setFreeTeam({ home: false, away: false }); }} className={selectCls}>
                {stages.map((s) => <option key={s} value={s}>{stageLabel(s)}</option>)}
              </select>
            </div>
            {isGroupStage(form.stage) ? (
              <div>
                <Label htmlFor="match-group">Grupo</Label>
                <select id="match-group" value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value, home: "", away: "" })} className={selectCls}>
                  <option value="">Elegir…</option>
                  {groupsOf(form.stage).map((g) => <option key={g.name} value={g.name}>Grupo {g.name}</option>)}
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
          <div>
            <Label htmlFor="match-kind">Tipo de partido</Label>
            <select
              id="match-kind"
              className={selectCls}
              value={form.is_replay ? "replay" : String(form.leg)}
              onChange={(e) => {
                const v = e.target.value;
                setForm({ ...form, is_replay: v === "replay", leg: v === "1" ? 1 : v === "2" ? 2 : 0, ...(v === "1" ? { home_pens: "", away_pens: "", extra_time: false } : {}) });
              }}
            >
              <option value="0">Partido único</option>
              {!isGroupStage(form.stage) && <option value="1">Ida (cruce de ida y vuelta)</option>}
              {!isGroupStage(form.stage) && <option value="2">Vuelta (cruce de ida y vuelta)</option>}
              <option value="replay">Repechaje / desempate (vuelve a jugar un cruce empatado)</option>
            </select>
            {form.leg === 1 && !form.is_replay && <p className="mt-1 text-xs text-muted-foreground">La ida no define el cruce: lo define el global al cargar la vuelta.</p>}
            {form.leg === 2 && !form.is_replay && (
              <p className="mt-1 text-xs text-muted-foreground">
                {formAgg ? `Global: ${formAgg.home} ${formAgg.home_goals}-${formAgg.away_goals} ${formAgg.away}` : "Elegí las dos selecciones de una ida ya cargada."}
              </p>
            )}
          </div>
          {!isGroupStage(form.stage) && !(form.leg === 1 && !form.is_replay) && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.extra_time} onChange={(e) => setForm({ ...form, extra_time: e.target.checked })} />
                Hubo tiempo suplementario
              </label>
              {showPens && (
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="match-hp">Penales selección 1</Label><Input id="match-hp" type="number" min={0} value={form.home_pens} onChange={(e) => setForm({ ...form, home_pens: e.target.value })} /></div>
                  <div><Label htmlFor="match-ap">Penales selección 2</Label><Input id="match-ap" type="number" min={0} value={form.away_pens} onChange={(e) => setForm({ ...form, away_pens: e.target.value })} /></div>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={saveMatch.isPending}>{form.id ? "Guardar cambios" : "Agregar partido"}</Button>
            {form.id && <Button type="button" variant="outline" onClick={() => { setForm(emptyMatch(form.stage, form.group_name)); setFreeTeam({ home: false, away: false }); }}>Cancelar</Button>}
          </div>
        </form>

        <div className="space-y-6">
          {isQualifier ? (
            <QualifiedPicker
              participants={zoneParticipants}
              qualified={setup.qualified}
              slots={setup.slots}
              dirty={dirty}
              saving={saveSetup.isPending}
              warnings={result.warnings.filter((w) => !w.startsWith("La final"))}
              onSlots={(slots) => updateSetup({ slots })}
              onChange={(qualified) => updateSetup({ qualified })}
              onSuggest={() => updateSetup({ qualified: suggestQualified(setup.groups, setup.second, editionMatches, setup.slots) })}
              onSave={() => void onSaveSetup()}
            />
          ) : (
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
                      <TeamName name={p.team} className="flex-1" />
                      <span className="text-xs text-muted-foreground">{stageForPlace(p.place, Math.max(setup.teams, result.ranking.length))}</span>
                      <span className="w-14 text-right text-xs font-semibold">{editionPoints({ teams: Math.max(setup.teams, result.ranking.length) }, p.place)} pts</span>
                    </li>
                  ))}
                </ol>
                <Button className="mt-4 w-full" onClick={() => void applyToPalmares()} disabled={saveSim.isPending || !result.champion}>
                  Aplicar al palmarés
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  {!editionMatches.some((m) => !isGroupStage(m.stage)) && "Sin final: el campeón, el segundo, el tercero y el cuarto salen del orden de la tabla. "}
                  Guarda estos puestos como tu versión de {tournament?.shortName} {year}. Se ve en el palmarés, el medallero, la tabla histórica y los países cuando activás «Incluir mis simulaciones».
                </p>
              </>
            )}
          </section>
          )}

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
                            {view && <MatchLine match={view} showEdition={false} aggregate={aggregateOf(m)} />}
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
