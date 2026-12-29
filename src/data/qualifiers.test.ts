import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Match, Stage } from "./matches";
import { baseTournament, joinQualifierState, parseQualifierId, qualifiedByZone, qualifierId, splitQualifierState, suggestQualified, zonesFor } from "./qualifiers";
import { upcomingYears } from "./schedule";

const m = (stage: Stage, group: string | null, home: string, away: string, hg: number, ag: number): Match => ({
  stage, group_name: group, home, away, home_goals: hg, away_goals: ag, home_pens: null, away_pens: null, extra_time: false,
});

describe("eliminatorias", () => {
  it("identifica zonas sin mezclarlas con el torneo final", () => {
    const id = qualifierId("mundial", "uefa");
    assert.deepEqual(parseQualifierId(id), { base: "mundial", zone: "uefa" });
    assert.equal(parseQualifierId("mundial"), null);
    assert.equal(baseTournament(id), "mundial");
  });

  it("reparte 48 cupos del Mundial y no inventa zonas para la Confederaciones", () => {
    assert.equal(zonesFor("mundial").reduce((n, z) => n + z.slots, 0), 48);
    assert.deepEqual(zonesFor("confederaciones"), []);
  });

  it("guarda clasificados sin convertirlos en una segunda fase", () => {
    const stored = joinQualifierState([], ["Brasil"], 6);
    assert.deepEqual(splitQualifierState(stored), { second: [], qualified: ["Brasil"], slots: 6 });
    assert.deepEqual(splitQualifierState([]), { second: [], qualified: [], slots: null });
    const setups = [{ tournament_id: "mundial.elim.conmebol", edition_label: "2030", second_groups: stored }];
    assert.deepEqual(qualifiedByZone(setups, "mundial", "2030").find((z) => z.zone.id === "conmebol")?.teams, ["Brasil"]);
    assert.ok(qualifiedByZone(setups, "mundial", "2034").every((z) => z.teams.length === 0));
  });

  it("propone los primeros de cada grupo y el ganador del repechaje", () => {
    const groups = [
      { name: "A", teams: ["Francia", "Italia", "Malta"] },
      { name: "B", teams: ["España", "Grecia", "Andorra"] },
    ];
    const matches = [
      m("group", "A", "Francia", "Italia", 1, 0), m("group", "A", "Italia", "Malta", 2, 0),
      m("group", "B", "España", "Grecia", 3, 0), m("group", "B", "Grecia", "Andorra", 1, 0),
      m("sf", null, "Italia", "Grecia", 0, 1),
    ];
    assert.deepEqual(suggestQualified(groups, [], matches, 3), ["España", "Francia", "Grecia"]);
  });

  it("sugiere años cada cuatro sin repetir los ya creados", () => {
    assert.deepEqual(upcomingYears("mundial"), [2030, 2034, 2038]);
    assert.deepEqual(upcomingYears("mundial", ["2030"]), [2034, 2038, 2042]);
    assert.deepEqual(upcomingYears("copa-africa"), [2027, 2028, 2032]);
  });
});
