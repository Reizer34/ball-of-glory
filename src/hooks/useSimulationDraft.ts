import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { draftKey, parseSimulationDraft, type SimulationDraft } from "@/lib/simulation-draft";

export function useSimulationDraft(userId: string | undefined, initialForm: SimulationDraft["form"]) {
  const [draft, setDraft] = useState<SimulationDraft>({ form: initialForm, officialLabel: "" });
  const [owner, setOwner] = useState<string>();
  useEffect(() => {
    if (!userId) return;
    let restored: SimulationDraft | null = null;
    try { restored = parseSimulationDraft(window.localStorage.getItem(draftKey(userId))); } catch { /* unavailable */ }
    setDraft(restored ?? { form: initialForm, officialLabel: "" });
    setOwner(userId);
  }, [userId, initialForm]);

  useEffect(() => {
    if (!userId || owner !== userId) return;
    try { window.localStorage.setItem(draftKey(userId), JSON.stringify(draft)); } catch { /* keep in-memory draft */ }
  }, [draft, owner, userId]);

  function fieldSetter<K extends keyof SimulationDraft>(key: K): Dispatch<SetStateAction<SimulationDraft[K]>> {
    return (value) => setDraft((current) => ({
      ...current,
      [key]: typeof value === "function" ? (value as (previous: SimulationDraft[K]) => SimulationDraft[K])(current[key]) : value,
    }));
  }
  return {
    ...draft,
    ready: !!userId && owner === userId,
    setForm: fieldSetter("form"),
    setEditingId: fieldSetter("editingId"),
    setOfficialLabel: fieldSetter("officialLabel"),
  };
}