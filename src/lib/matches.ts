import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { GroupDef, Match, Stage } from "@/data/matches";
import { useAuth } from "./auth";
import { historicalImportFor, missingEditionMatches } from "@/data/historical-national";

export type MatchRow = Match & { id: string; tournament_id: string; edition_label: string; year: number };
export type SetupRow = {
  id: string;
  tournament_id: string;
  edition_label: string;
  year: number;
  teams: number;
  hosts: string[];
  group_mode: "auto" | "libre";
  groups: GroupDef[];
  second_groups: GroupDef[];
};

function readGroups(value: unknown): GroupDef[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((g: unknown) => {
    if (!g || typeof g !== "object" || !("name" in g) || !("teams" in g)) return [];
    const { name, teams } = g as { name: unknown; teams: unknown };
    if (typeof name !== "string" || !Array.isArray(teams)) return [];
    return [{ name, teams: teams.filter((t): t is string => typeof t === "string") }];
  });
}

export function useMatches() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["matches", user?.id ?? "anon"],
    enabled: !!user,
    queryFn: async (): Promise<MatchRow[]> => {
      // El servidor devuelve como máximo 1000 filas por consulta: se leen por páginas hasta traer todas.
      const PAGE = 1000;
      const rows: MatchRow[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("tournament_matches")
          .select("id, tournament_id, edition_label, year, stage, group_name, home, away, home_goals, away_goals, home_pens, away_pens, extra_time, played_on, is_replay, leg")
          .order("year", { ascending: true })
          .order("created_at", { ascending: true })
          .order("id", { ascending: true })
          .range(from, from + PAGE - 1);
        if (error) throw error;
        const page = data ?? [];
        rows.push(...page.map((m) => ({ ...m, stage: m.stage as Stage, leg: m.leg === 1 ? (1 as const) : m.leg === 2 ? (2 as const) : null })));
        if (page.length < PAGE) break;
      }
      return rows;
    },
  });
}

export function useSetups() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["setups", user?.id ?? "anon"],
    enabled: !!user,
    queryFn: async (): Promise<SetupRow[]> => {
      const { data, error } = await supabase
        .from("tournament_setups")
        .select("id, tournament_id, edition_label, year, teams, hosts, group_mode, groups, second_groups")
        .order("year", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((s) => ({ ...s, group_mode: s.group_mode === "libre" ? "libre" : "auto", groups: readGroups(s.groups), second_groups: readGroups(s.second_groups) }));
    },
  });
}

export function useSaveSetup() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<SetupRow, "id">) => {
      if (!user) throw new Error("Necesitás iniciar sesión");
      const { error } = await supabase
        .from("tournament_setups")
        .upsert({ ...input, user_id: user.id }, { onConflict: "user_id,tournament_id,edition_label" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["setups"] }),
  });
}

export function useSaveMatch() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<MatchRow, "id"> & { id?: string | undefined }) => {
      if (!user) throw new Error("Necesitás iniciar sesión");
      const { id, ...rest } = input;
      const payload = { ...rest, played_on: rest.played_on || null, is_replay: !!rest.is_replay, leg: rest.leg ?? null, user_id: user.id };
      const { error } = id
        ? await supabase.from("tournament_matches").update(payload).eq("id", id)
        : await supabase.from("tournament_matches").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["matches"] }),
  });
}

export function useDeleteMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tournament_matches").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["matches"] }),
  });
}

/** Explicit opt-in only: never edits matches, simulations or a saved setup. */
export function useImportHistoricalEdition() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { tournamentId: string; label: string }) => {
      if (!user) throw new Error("Necesitás iniciar sesión");
      const edition = historicalImportFor(input.tournamentId, input.label);
      if (!edition || edition.tournamentId === "mundial") throw new Error("Esta edición no está incluida en la carga histórica");
      const year = Number(edition.label);
      const existing: Match[] = [];
      for (let from = 0; ; ) {
        const { data, error } = await supabase.from("tournament_matches")
          .select("*").eq("user_id", user.id).eq("tournament_id", edition.tournamentId).eq("edition_label", edition.label)
          .order("id").range(from, from + 999);
        if (error) throw error;
        if (!data?.length) break;
        existing.push(...data.map(m => ({ ...m, stage: m.stage as Stage, leg: m.leg === 1 ? 1 as const : m.leg === 2 ? 2 as const : null })));
        from += data.length;
      }
      // Insert only a missing setup. The conflict policy preserves every existing field.
      const { error: setupError } = await supabase.from("tournament_setups").upsert({
        user_id: user.id, tournament_id: edition.tournamentId, edition_label: edition.label, year,
        teams: new Set(edition.groups.flatMap(g => g.teams)).size, hosts: edition.hosts, group_mode: "auto", groups: edition.groups, second_groups: [],
      }, { onConflict: "user_id,tournament_id,edition_label", ignoreDuplicates: true });
      if (setupError) throw setupError;
      const missing = missingEditionMatches(existing, edition.matches);
      if (missing.length) {
        const { error } = await supabase.from("tournament_matches").insert(missing.map(m => ({
          ...m, user_id: user.id, tournament_id: edition.tournamentId, edition_label: edition.label, year,
          is_replay: false, leg: null,
        })));
        if (error) throw error;
      }
      return { added: missing.length, kept: edition.matches.length - missing.length };
    },
    onSettled: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["matches"] }),
        qc.invalidateQueries({ queryKey: ["setups"] }),
      ]);
    },
  });
}
