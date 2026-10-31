import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { buildMedalTable, canonicalTeam } from "./compute";
import { nationalTournaments } from "./nations";
import { countries } from "./countries";

describe("canonical team names", () => {
  test("Mali from the country picker counts as the official Malí", () => {
    assert.equal(canonicalTeam("Mali"), "Malí");
    assert.equal(canonicalTeam("MALI"), "Malí");
  });
  test("every catalog name joins its official table row", () => {
    const official = new Set(buildMedalTable(nationalTournaments).map((r) => r.team));
    for (const c of countries) {
      const canon = canonicalTeam(c.name);
      if (official.has(canon)) continue;
      assert.ok(![...official].some((o) => o.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === c.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()), c.name);
    }
  });
  test("successors still merge", () => {
    assert.equal(canonicalTeam("Alemania Federal"), "Alemania");
    assert.equal(canonicalTeam("Arabia Saudita"), canonicalTeam("Arabia Saudí"));
  });
});
