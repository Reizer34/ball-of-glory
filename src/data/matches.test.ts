import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { autoGroups, computeEditionResult, knockoutStagesFor, matchWinner, type Match } from "./matches";
import { officialFinals } from "./finals";

const m = (stage: Match["stage"], home: string, away: string, hg: number, ag: number, hp: number | null = null, ap: number | null = null, group: string | null = null): Match => ({
  stage, group_name: group, home, away, home_goals: hg, away_goals: ag, home_pens: hp, away_pens: ap, extra_time: false,
});

describe("formato de torneo", () => {
  it("48 selecciones: 12 grupos y desde dieciseisavos", () => {
    assert.equal(autoGroups(48).length, 12);
    assert.equal(knockoutStagesFor(48)[0], "r32");
  });
  it("32 y 24 selecciones arrancan en octavos", () => {
    assert.equal(autoGroups(32).length, 8);
    assert.equal(knockoutStagesFor(32)[0], "r16");
    assert.equal(knockoutStagesFor(24)[0], "r16");
  });
  it("10 selecciones: 2 grupos de 5 y desde cuartos", () => {
    assert.deepEqual(autoGroups(10).map((g) => g.teams.length), [5, 5]);
    assert.equal(knockoutStagesFor(10)[0], "qf");
  });
});

describe("puestos desde partidos", () => {
  it("los penales definen al ganador", () => {
    assert.equal(matchWinner(m("final", "Argentina", "Francia", 3, 3, 4, 2)), "Argentina");
  });
  it("final y tercer puesto asignan 1º a 4º", () => {
    const r = computeEditionResult([], [
      m("sf", "Argentina", "Croacia", 3, 0),
      m("sf", "Francia", "Marruecos", 2, 0),
      m("third", "Croacia", "Marruecos", 2, 1),
      m("final", "Argentina", "Francia", 3, 3, 4, 2),
    ]);
    assert.equal(r.champion, "Argentina");
    assert.equal(r.runnerUp, "Francia");
    assert.deepEqual(r.third, ["Croacia"]);
    assert.deepEqual(r.fourth, ["Marruecos"]);
  });
});

describe("finales oficiales", () => {
  it("no duplica finales de una misma edición", () => {
    const keys = officialFinals.map((f) => `${f.tournamentId}|${f.label}`);
    assert.equal(new Set(keys).size, keys.length);
  });
});

describe("selecciones de una edición", () => {
  it("toma campeón, podio y demás puestos sin repetir", async () => {
    const { editionParticipants } = await import("./matches");
    assert.deepEqual(
      editionParticipants({ champion: "España", runnerUp: "Argentina", third: ["Inglaterra"], fourth: ["Francia"], placements: [{ team: "Mali", place: 6 }, { team: "Brasil", place: 5 }] }),
      ["España", "Argentina", "Inglaterra", "Francia", "Brasil", "Malí"],
    );
  });
  it("reparte en los lugares vacíos de a uno por grupo y respeta los ya ubicados", async () => {
    const { fillGroups } = await import("./matches");
    const r = fillGroups([{ name: "A", teams: ["Chile", ""] }, { name: "B", teams: ["", ""] }], ["Chile", "Perú", "Bolivia", "Ecuador", "Uruguay"]);
    assert.deepEqual(r.groups.map((g) => g.teams), [["Chile", "Bolivia"], ["Perú", "Ecuador"]]);
    assert.deepEqual(r.leftover, ["Uruguay"]);
  });
});
