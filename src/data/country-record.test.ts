import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countryRecord, type RecordMatch } from "./country-record";

const m = (tournamentId: string, home: string, away: string, hg: number, ag: number, pens?: [number, number]): RecordMatch => ({
  tournamentId, tournamentName: tournamentId, stage: "group", group_name: null, home, away,
  home_goals: hg, away_goals: ag, home_pens: pens?.[0] ?? null, away_pens: pens?.[1] ?? null, extra_time: false,
});

describe("countryRecord", () => {
  const matches = [
    m("mundial", "Chile", "Suecia", 2, 1),
    m("mundial", "Brasil", "Chile", 4, 2),
    m("copa-america", "Chile", "Argentina", 0, 0, [4, 2]),
    m("copa-america", "Perú", "Chile", 0, 3),
    m("mundial", "Brasil", "Suecia", 5, 2),
  ];

  it("suma ganados, empatados, perdidos y goles en total", () => {
    const { total } = countryRecord(matches, "Chile");
    assert.deepEqual([total.played, total.won, total.drawn, total.lost, total.gf, total.ga], [4, 2, 1, 1, 7, 5]);
  });

  it("separa el balance por competición", () => {
    const { byCompetition } = countryRecord(matches, "Chile");
    const mundial = byCompetition.find((r) => r.tournamentId === "mundial")!;
    const copa = byCompetition.find((r) => r.tournamentId === "copa-america")!;
    assert.deepEqual([mundial.won, mundial.drawn, mundial.lost, mundial.gf, mundial.ga], [1, 0, 1, 4, 5]);
    assert.deepEqual([copa.won, copa.drawn, copa.lost, copa.gf, copa.ga], [1, 1, 0, 3, 0]);
  });

  it("omite competiciones donde la selección no jugó", () => {
    const { byCompetition } = countryRecord([m("eurocopa", "España", "Italia", 1, 0)], "Chile");
    assert.equal(byCompetition.length, 0);
  });
});
