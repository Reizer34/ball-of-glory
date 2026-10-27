import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stageForPlace, validatePlacements } from "./placements";
import { buildMedalTable, editionPoints, resultsForCountry } from "./compute";
import type { Edition, Tournament } from "./parse";

describe("national simulation placements", () => {
  it("awards 48, 47, 46, 45, 44 down to 1 in a 48-team edition", () => {
    const edition = { teams: 48 } as Edition;
    assert.deepEqual([1, 2, 3, 4, 5, 48].map((place) => editionPoints(edition, place)), [48, 47, 46, 45, 44, 1]);
  });
  it("uses each competition's participant count, not a fixed third-place score", () => {
    for (const teams of [8, 10, 16, 24, 32, 48]) {
      const edition = { teams } as Edition;
      assert.equal(editionPoints(edition, 3), teams - 2);
      assert.deepEqual(Array.from({ length: teams }, (_, i) => editionPoints(edition, i + 1)), Array.from({ length: teams }, (_, i) => teams - i));
    }
  });
  it("48 teams reach round of 32 before groups", () => {
    assert.deepEqual([1, 2, 3, 4, 5, 8, 9, 16, 17, 32, 33, 48].map((p) => stageForPlace(p, 48)), ["Campeón", "Subcampeón", "Tercer lugar", "Cuarto lugar", "Cuartos de final", "Cuartos de final", "Octavos de final", "Octavos de final", "Dieciseisavos de final", "Dieciseisavos de final", "Fase de grupos", "Fase de grupos"]);
  });
  it("32-team groups start at 17", () => { assert.equal(stageForPlace(16, 32), "Octavos de final"); assert.equal(stageForPlace(17, 32), "Fase de grupos"); });
  it("16-team groups start at 9", () => { assert.equal(stageForPlace(8, 16), "Cuartos de final"); assert.equal(stageForPlace(9, 16), "Fase de grupos"); });
  it("10-team Copa America puts last two in groups", () => { assert.equal(stageForPlace(8, 10), "Cuartos de final"); assert.equal(stageForPlace(9, 10), "Fase de grupos"); assert.equal(stageForPlace(10, 10), "Fase de grupos"); });
  it("24-team groups start at 17", () => { assert.equal(stageForPlace(16, 24), "Octavos de final"); assert.equal(stageForPlace(17, 24), "Fase de grupos"); });
  it("uses all placements for country histories and points, not fourth-place medals", () => {
    const e: Edition = { year: 2030, label: "2030", hosts: [], teams: 48, champion: "España", runnerUp: null, third: [], fourth: ["Francia"], pending: false, placements: [{ team: "Kenia", place: 32 }, { team: "Tahití", place: 48 }] };
    const t: Tournament = { id: "mundial", name: "Mundial", shortName: "Mundial", scope: "seleccion", since: 1930, blurb: "", editions: [e] };
    assert.equal(resultsForCountry([t], "Kenia")[0]?.place, 32);
    assert.equal(editionPoints(e, 32), 17);
    assert.equal(editionPoints(e, 48), 1);
    assert.equal(buildMedalTable([t]).find((r) => r.team === "Kenia")?.fourth, 0);
    assert.equal(buildMedalTable([t]).find((r) => r.team === "Francia")?.fourth, 1);
  });
  it("rejects repeated teams and positions outside the participant count", () => {
    assert.throws(() => validatePlacements(10, [{ team: "Brasil", place: 1 }, { team: "Brasil", place: 9 }]));
    assert.throws(() => validatePlacements(10, [{ team: "Brasil", place: 11 }]));
    assert.doesNotThrow(() => validatePlacements(10, [{ team: "Brasil", place: 10 }]));
  });
});