import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { africa2004Groups, africa2004Matches, missingHistoricalMatches } from "./africa-2004";
import { computeEditionResult, matchWinner } from "./matches";

describe("carga real de África 2004", () => {
  it("incluye 24 partidos de grupos y 8 de eliminatorias para 16 países", () => {
    assert.equal(africa2004Matches.length, 32);
    assert.equal(africa2004Matches.filter(m => m.stage === "group").length, 24);
    assert.equal(new Set(africa2004Groups.flatMap(g => g.teams)).size, 16);
    for (const g of africa2004Groups) {
      assert.equal(africa2004Matches.filter(m => m.group_name === g.name).length, 6);
    }
  });
  it("conserva penales y prórroga: Túnez supera a Nigeria 5–3", () => {
    const semi = africa2004Matches.find(m => m.stage === "sf" && m.home === "Túnez");
    assert.ok(semi);
    assert.equal(semi.extra_time, true);
    assert.equal(semi.home_pens, 5);
    assert.equal(semi.away_pens, 3);
    assert.equal(matchWinner(semi), "Túnez");
  });
  it("no sustituye un partido existente aunque tenga otro marcador o localía", () => {
    const saved = { ...africa2004Matches[0]!, home: "Ruanda", away: "Túnez", home_goals: 9, away_goals: 8 };
    assert.equal(missingHistoricalMatches([saved]).length, 31);
    assert.equal(saved.home_goals, 9);
  });
  it("respeta alias de países y la final que el usuario ya cargó", () => {
    const saved = { ...africa2004Matches.find(m => m.home === "Kenia")!, away: "Mali" };
    assert.equal(missingHistoricalMatches([saved]).length, 31);
    const final = { ...africa2004Matches[31]!, home: "Chile", away: "Suecia" };
    assert.equal(missingHistoricalMatches([final]).length, 31);
  });
  it("repetir la carga no agrega duplicados", () => {
    assert.deepEqual(missingHistoricalMatches(africa2004Matches), []);
  });
  it("genera el podio real: Túnez, Marruecos, Nigeria y Malí", () => {
    const result = computeEditionResult(africa2004Groups, africa2004Matches);
    assert.equal(result.champion, "Túnez");
    assert.equal(result.runnerUp, "Marruecos");
    assert.deepEqual(result.third, ["Nigeria"]);
    assert.deepEqual(result.fourth, ["Malí"]);
    assert.equal(result.ranking.length, 16);
  });
});