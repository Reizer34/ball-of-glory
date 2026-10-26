import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { nationalTournaments } from "@/data/nations";
import { clubCompetitions, type ClubCompetition, type ClubEdition } from "@/data/clubs";
import { awardIds, ballonDOr, goldenShoe, type AwardWinner } from "@/data/awards";
import type { Edition, Tournament } from "@/data/parse";
import { readPlacements, type Placement } from "@/data/placements";
import { useAuth } from "./auth";

export type SimulationRow = {
  id: string;
  tournament_id: string;
  year: number;
  hosts: string[];
  teams: number;
  champion: string | null;
  runner_up: string | null;
  third: string[];
  fourth: string[];
  note: string | null;
  placements: Placement[];
};

export type SimulationInput = Omit<SimulationRow, "id">;

/** Año desde el cual se puede reemplazar u ocultar lo oficial. */
export const EDITABLE_FROM = 2019;

export type SimKind = "nation" | "club" | "award";
export function kindOf(tournamentId: string): SimKind {
  if (tournamentId === awardIds.ballon || tournamentId === awardIds.shoe) return "award";
  if (clubCompetitions.some((c) => c.id === tournamentId)) return "club";
  return "nation";
}

export function useSimulations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["simulations", user?.id ?? "anon"],
    enabled: !!user,
    queryFn: async (): Promise<SimulationRow[]> => {
      const { data, error } = await supabase
        .from("simulations")
        .select("id, tournament_id, year, hosts, teams, champion, runner_up, third, fourth, note, placements")
        .order("year", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({ ...row, placements: readPlacements(row.placements) }));
    },
  });
}

export function useSaveSimulation() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SimulationInput & { id?: string }) => {
      if (!user) throw new Error("Necesitás iniciar sesión");
      const payload = { ...input, user_id: user.id };
      const { error } = input.id
        ? await supabase.from("simulations").update(payload).eq("id", input.id)
        : await supabase.from("simulations").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["simulations"] }),
  });
}

export function useDeleteSimulation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("simulations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["simulations"] }),
  });
}

/* ---------- Año de corte (ocultar datos oficiales desde X) ---------- */
const CUTOFF_KEY = "palmares-sim-cutoff";
const listeners = new Set<(v: number | null) => void>();

export function useSimCutoff(): [number | null, (v: number | null) => void] {
  const [cutoff, setLocal] = useState<number | null>(null);
  useEffect(() => {
    const raw = window.localStorage.getItem(CUTOFF_KEY);
    setLocal(raw ? Number(raw) : null);
    listeners.add(setLocal);
    return () => {
      listeners.delete(setLocal);
    };
  }, []);
  const set = (v: number | null) => {
    if (v == null) window.localStorage.removeItem(CUTOFF_KEY);
    else window.localStorage.setItem(CUTOFF_KEY, String(v));
    listeners.forEach((l) => l(v));
  };
  return [cutoff, set];
}

/** Combina oficiales + simuladas: oculta oficiales desde el corte y reemplaza años repetidos (>= 2019). */
function merge<T extends { year: number; simulated?: boolean | undefined }>(
  official: T[],
  sims: T[],
  cutoff: number | null,
): T[] {
  const simYears = new Set(sims.map((s) => s.year));
  const kept = official.filter(
    (e) =>
      !(cutoff != null && e.year >= cutoff) && !(e.year >= EDITABLE_FROM && simYears.has(e.year)),
  );
  return [...kept, ...sims].sort((a, b) => a.year - b.year);
}

function toEdition(row: SimulationRow): Edition {
  return {
    year: row.year,
    label: String(row.year),
    hosts: row.hosts ?? [],
    teams: row.teams ?? 0,
    champion: row.champion,
    runnerUp: row.runner_up,
    third: row.third ?? [],
    fourth: row.fourth ?? [],
    pending: !row.champion,
    note: row.note ?? "Simulación",
    simulated: true,
    placements: row.placements,
  };
}

function toClubEdition(row: SimulationRow): ClubEdition {
  return {
    year: row.year,
    label: String(row.year),
    champion: row.champion,
    runnerUp: row.runner_up,
    third: row.third ?? [],
    fourth: row.fourth ?? [],
    note: row.note ?? "Simulación",
    simulated: true,
  };
}

function toAward(row: SimulationRow): AwardWinner {
  return {
    year: row.year,
    player: row.champion ?? "—",
    country: row.hosts?.[0] ?? "",
    detail: row.note ?? "",
    second: row.runner_up ?? undefined,
    third: row.third?.[0],
    simulated: true,
  };
}

/** Torneos reales + las ediciones simuladas del usuario (si las activa). */
export function useTournaments(includeSimulations: boolean): Tournament[] {
  const { data } = useSimulations();
  const [cutoff] = useSimCutoff();
  if (!includeSimulations) return nationalTournaments;
  return nationalTournaments.map((t) => {
    const extra = (data ?? []).filter((s) => s.tournament_id === t.id).map(toEdition);
    return { ...t, editions: merge(t.editions, extra, cutoff) };
  });
}

export function useClubCompetitions(includeSimulations: boolean): ClubCompetition[] {
  const { data } = useSimulations();
  const [cutoff] = useSimCutoff();
  if (!includeSimulations) return clubCompetitions;
  return clubCompetitions.map((c) => {
    const extra = (data ?? []).filter((s) => s.tournament_id === c.id).map(toClubEdition);
    return { ...c, editions: merge(c.editions, extra, cutoff) };
  });
}

export function useAwards(includeSimulations: boolean) {
  const { data } = useSimulations();
  const [cutoff] = useSimCutoff();
  if (!includeSimulations) return { ballon: ballonDOr, shoe: goldenShoe };
  const pick = (id: string) => (data ?? []).filter((s) => s.tournament_id === id).map(toAward);
  return {
    ballon: merge(ballonDOr, pick(awardIds.ballon), cutoff),
    shoe: merge(goldenShoe, pick(awardIds.shoe), cutoff),
  };
}
