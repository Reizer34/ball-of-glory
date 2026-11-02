import { describe, expect, it } from "bun:test";
import { autoGroups, computeEditionResult, knockoutStagesFor, matchWinner, type Match } from "./matches";
import { officialFinals } from "./finals";

const m = (stage: Match["stage"], home: string, away: string, hg: number, ag: number, hp: number | null = null, ap: number | null = null, group: string | null = null): Match => ({
  stage, group_name: group, home, away, home_goals: hg, away_goals: ag, home_pens: hp, away_pens: ap, extra_time: false,
});

describe("formato de torneo", () => {
  it("48 selecciones: 12 grupos y desde dieciseisavos", () => {
    expect(autoGroups(48)).toHaveLength(12);
    expect(knockoutStagesFor(48)[0]).toBe("r32");
  });
  it("32 y 24 selecciones arrancan en octavos", () => {
    expect(autoGroups(32)).toHaveLength(8);
    expect(knockoutStagesFor(32)[0]).toBe("r16");
    expect(knockoutStagesFor(24)[0]).toBe("r16");
  });
  it("10 selecciones: 2 grupos de 5 y desde cuartos", () => {
    expect(autoGroups(10).map((g) => g.teams.length)).toEqual([5, 5]);
    expect(knockoutStagesFor(10)[0]).toBe("qf");
  });
});

describe("puestos desde partidos", () => {
  it("los penales definen al ganador", () => {
    expect(matchWinner(m("final", "Argentina", "Francia", 3, 3, 4, 2))).toBe("Argentina");
  });
  it("final y tercer puesto asignan 1º a 4º", () => {
    const r = computeEditionResult([], [
      m("sf", "Argentina", "Croacia", 3, 0),
      m("sf", "Francia", "Marruecos", 2, 0),
      m("third", "Croacia", "Marruecos", 2, 1),
      m("final", "Argentina", "Francia", 3, 3, 4, 2),
    ]);
    expect(r.champion).toBe("Argentina");
    expect(r.runnerUp).toBe("Francia");
    expect(r.third).toEqual(["Croacia"]);
    expect(r.fourth).toEqual(["Marruecos"]);
  });
});

describe("finales oficiales", () => {
  it("no duplica finales de una misma edición", () => {
    const keys = officialFinals.map((f) => `${f.tournamentId}|${f.label}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
