import { test } from "node:test";
import assert from "node:assert/strict";
import { draftKey, parseSimulationDraft, type SimulationDraft } from "./simulation-draft";

test("an interrupted draft retains every field, extra place and editing target", () => {
  const draft: SimulationDraft = {
    form: { tournament_id: "mundial", year: 1930, hostsText: "Uruguay", teams: 13,
      champion: "Uruguay", runner_up: "Argentina", thirdText: "Estados Unidos",
      fourthText: "Serbia", note: "En edición", placements: [{ team: "Chile", place: 5 }] },
    editingId: "private-edit", officialLabel: "1930",
  };
  assert.deepEqual(parseSimulationDraft(JSON.stringify(draft)), draft);
});
test("drafts for different accounts never use the same storage key", () => {
  assert.notEqual(draftKey("account-a"), draftKey("account-b"));
});
test("invalid or partial draft storage is ignored safely", () => {
  assert.equal(parseSimulationDraft("invalid"), null);
  assert.equal(parseSimulationDraft('{"form":{"year":2030}}'), null);
});