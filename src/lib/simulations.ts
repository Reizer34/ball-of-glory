import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { nationalTournaments } from "@/data/nations";
import type { Edition, Tournament } from "@/data/parse";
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
};

export type SimulationInput = Omit<SimulationRow, "id">;

export function useSimulations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["simulations", user?.id ?? "anon"],
    enabled: !!user,
    queryFn: async (): Promise<SimulationRow[]> => {
      const { data, error } = await supabase
        .from("simulations")
        .select("id, tournament_id, year, hosts, teams, champion, runner_up, third, fourth, note")
        .order("year", { ascending: true });
      if (error) throw error;
      return (data ?? []) as SimulationRow[];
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
  } as Edition & { simulated: boolean };
}

/** Torneos reales + las ediciones simuladas del usuario (si las activa). */
export function useTournaments(includeSimulations: boolean): Tournament[] {
  const { data } = useSimulations();
  if (!includeSimulations || !data?.length) return nationalTournaments;
  return nationalTournaments.map((t) => {
    const extra = data.filter((s) => s.tournament_id === t.id).map(toEdition);
    if (!extra.length) return t;
    return { ...t, editions: [...t.editions, ...extra].sort((a, b) => a.year - b.year) };
  });
}
