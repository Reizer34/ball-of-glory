import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { summarizeByCompetition, totalStageCounts } from "./country-summary";
import { resultsForCountry } from "./compute";
import type { Edition, Tournament } from "./parse";

const ed = (year: number, teams: number, extra: Partial<Edition>): Edition => ({
  year, label: String(year), hosts: [], teams, champion: null, runnerUp: null, third: [], fourth: [], pending: false, ...extra,
});

const mundial: Tournament = {
  id: "mundial", name: "Mundial", shortName: "Mundial", scope: "seleccion", since: 1930, blurb: "",
  editions: [
    ed(2030, 48, { champion: "Chile" }),
    ed(2034, 48, { third: ["Chile"] }),
    ed(2038, 48, { placements: [{ team: "Chile", place: 40 }] }),
    ed(2042, 48, { placements: [{ team: "Chile", place: 36 }] }),
  ],
};
const copa: Tournament = {
  id: "america", name: "Copa América", shortName: "Copa América", scope: "seleccion", since: 1916, blurb: "",
  editions: [ed(2021, 10, { third: ["Chile"] }), ed(2024, 16, { placements: [{ team: "Chile", place: 6 }] })],
};

describe("country stage summary", () => {
  const results = resultsForCountry([mundial, copa], "Chile");
  it("best Mundial result is champion with its edition", () => {
    const m = summarizeByCompetition(results).find((s) => s.tournamentId === "mundial");
    assert.equal(m?.bestStage, "Campeón");
    assert.deepEqual(m?.bestEditions, ["2030"]);
    assert.equal(m?.appearances, 4);
  });
  it("counts group stage twice in the Mundial", () => {
    const m = summarizeByCompetition(results).find((s) => s.tournamentId === "mundial");
    assert.equal(m?.stages.find((s) => s.stage === "Fase de grupos")?.count, 2);
  });
  it("totals third places across competitions", () => {
    assert.equal(totalStageCounts(results).find((s) => s.stage === "Tercer lugar")?.count, 2);
    assert.equal(totalStageCounts(results).find((s) => s.stage === "Cuartos de final")?.count, 1);
  });
});
