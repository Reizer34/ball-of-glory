import { z } from "zod";

export const simulationDraftSchema = z.object({
  form: z.object({
    tournament_id: z.string(), year: z.number(), hostsText: z.string(),
    teams: z.number(), champion: z.string(), runner_up: z.string(),
    thirdText: z.string(), fourthText: z.string(), note: z.string(),
    placements: z.array(z.object({ team: z.string(), place: z.number() })),
  }),
  editingId: z.string().optional(),
  officialLabel: z.string(),
});
export type SimulationDraft = z.infer<typeof simulationDraftSchema>;
export const draftKey = (userId: string) => `palmares:simulation-draft:${userId}`;
export function parseSimulationDraft(raw: string | null): SimulationDraft | null {
  if (!raw) return null;
  try {
    const result = simulationDraftSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch { return null; }
}