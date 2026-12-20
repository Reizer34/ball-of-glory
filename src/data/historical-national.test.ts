import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { historicalEditionFor, historicalEditions, historicalImportFor, missingEditionMatches } from "./historical-national";
import { computeEditionResult, matchWinner } from "./matches";

const expected = [
  ["copa-africa-2004", 32, 24, 16],
  ["copa-africa-2006", 32, 24, 16],
  ["mundial-2006", 64, 48, 32],
  ["concacaf-2007", 25, 18, 12],
  ["copa-america-2007", 26, 18, 12],
  ["copa-asiatica-2007", 32, 24, 16],
  ["copa-africa-2008", 32, 24, 16],
  ["eurocopa-2008", 31, 24, 16],
  ["copa-oceania-2008", 12, 12, 4],
  ["confederaciones-2009", 16, 12, 8],
  ["concacaf-2009", 25, 18, 12],
] as const;

describe("catálogo de partidos históricos", () => {
  it("excluye el Mundial de la importación y mantiene las nueve ediciones regionales 2006–2009", () => {
    assert.equal(historicalImportFor("mundial", "2006"), undefined);
    const regional = historicalEditions.filter(e => Number(e.label) >= 2006 && historicalImportFor(e.tournamentId, e.label));
    assert.equal(regional.length, 9);
    assert.equal(regional.reduce((sum, e) => sum + e.matches.length, 0), 231);
  });
  it("contiene las once ediciones con todos sus partidos, grupos y participantes", () => {
    assert.equal(historicalEditions.length, expected.length);
    assert.equal(historicalEditions.reduce((sum, edition) => sum + edition.matches.length, 0), 327);
    for (const [id, total, groupMatches, teams] of expected) {
      const edition = historicalEditions.find((item) => item.id === id);
      assert.ok(edition, id);
      assert.equal(edition.matches.length, total, id);
      assert.equal(edition.matches.filter((match) => match.stage === "group").length, groupMatches, id);
      assert.equal(new Set(edition.groups.flatMap((group) => group.teams)).size, teams, id);
      for (const group of edition.groups) {
        assert.equal(edition.matches.filter((match) => match.group_name === group.name).length, group.teams.length * (group.teams.length - 1) / 2 * (id === "copa-oceania-2008" ? 2 : 1), `${id} grupo ${group.name}`);
      }
    }
  });

  it("encuentra cada edición por copa y label, sin confundir torneos del mismo año", () => {
    assert.equal(historicalEditionFor("copa-africa", "2006")?.name, "África 2006");
    assert.equal(historicalEditionFor("mundial", "2006")?.name, "Mundial 2006");
    assert.equal(historicalEditionFor("concacaf", "2009")?.name, "Copa Oro 2009");
    assert.equal(historicalEditionFor("confederaciones", "2009")?.name, "Confederaciones 2009");
    assert.equal(historicalEditionFor("mundial", "2038"), undefined);
  });

  it("conserva marcadores propios y no duplica una carga repetida", () => {
    const edition = historicalEditionFor("copa-africa", "2006")!;
    const changed = { ...edition.matches[0]!, home: "Libia", away: "Egipto", home_goals: 9, away_goals: 8 };
    const missing = missingEditionMatches([changed], edition.matches);
    assert.equal(missing.length, 31);
    assert.equal(changed.home_goals, 9);
    assert.deepEqual(missingEditionMatches(edition.matches, edition.matches), []);
  });

  it("distingue los dos cruces de cada pareja en la liguilla de Oceanía", () => {
    const edition = historicalEditionFor("copa-oceania", "2008")!;
    const pair = edition.matches.filter((match) => [match.home, match.away].includes("Nueva Zelanda") && [match.home, match.away].includes("Fiyi"));
    assert.equal(pair.length, 2);
    assert.equal(missingEditionMatches([pair[0]!], edition.matches).length, 11);
    const bothChanged = pair.map((match, index) => ({ ...match, home_goals: 8 + index }));
    assert.equal(missingEditionMatches(bothChanged, edition.matches).length, 10);
  });

  it("mantiene una única final y un único tercer puesto aunque sean otros equipos", () => {
    const edition = historicalEditionFor("mundial", "2006")!;
    const ownFinal = { ...edition.matches.at(-1)!, home: "Chile", away: "Suecia" };
    const ownThird = { ...edition.matches.at(-2)!, home: "Argentina", away: "Brasil" };
    const missing = missingEditionMatches([ownFinal, ownThird], edition.matches);
    assert.equal(missing.length, 62);
    assert.equal(missing.some((match) => match.stage === "final" || match.stage === "third"), false);
  });
});

describe("podiums derivados de los resultados reales", () => {
  const podiums = [
    ["copa-africa", "2006", "Egipto", "Costa de Marfil", "Nigeria", "Senegal"],
    ["mundial", "2006", "Italia", "Francia", "Alemania", "Portugal"],
    ["copa-america", "2007", "Brasil", "Argentina", "México", "Uruguay"],
    ["copa-asiatica", "2007", "Irak", "Arabia Saudita", "Corea del Sur", "Japón"],
    ["copa-africa", "2008", "Egipto", "Camerún", "Ghana", "Costa de Marfil"],
    ["eurocopa", "2008", "España", "Alemania"],
    ["copa-oceania", "2008", "Nueva Zelanda", "Nueva Caledonia", "Fiyi", "Vanuatu"],
    ["concacaf", "2007", "Estados Unidos", "México"],
    ["concacaf", "2009", "México", "Estados Unidos"],
    ["confederaciones", "2009", "Brasil", "Estados Unidos", "España", "Sudáfrica"],
  ] as const;

  for (const [tournamentId, label, champion, runnerUp, third, fourth] of podiums) {
    it(`${tournamentId} ${label}: ${champion} campeón`, () => {
      const edition = historicalEditionFor(tournamentId, label)!;
      const result = computeEditionResult(edition.groups, edition.matches);
      assert.equal(result.champion, champion);
      assert.equal(result.runnerUp, runnerUp);
      if (third) assert.deepEqual(result.third, [third]);
      if (fourth) assert.deepEqual(result.fourth, [fourth]);
      assert.equal(result.ranking.length, edition.groups.flatMap((group) => group.teams).length);
      assert.deepEqual(result.warnings, []);
    });
  }

  it("conserva los penales de la final del Mundial 2006", () => {
    const edition = historicalEditionFor("mundial", "2006")!;
    const final = edition.matches.find((match) => match.stage === "final")!;
    assert.equal(final.extra_time, true);
    assert.equal(final.home_pens, 5);
    assert.equal(final.away_pens, 3);
    assert.equal(matchWinner(final), "Italia");
  });
});
