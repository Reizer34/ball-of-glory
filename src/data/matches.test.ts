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

describe("eliminatorias, desempates y segunda fase", () => {
  it("octavos ofrece primero los 1º y luego los 2º de cada grupo", async () => {
    const { knockoutCandidates } = await import("./matches");
    const groups = Array.from({ length: 8 }, (_, i) => ({ name: String.fromCharCode(65 + i), teams: [`P${i}`, `S${i}`, `T${i}`, `C${i}`] }));
    const c = knockoutCandidates("r16", ["group", "r16", "qf", "sf", "third", "final"], groups, [], []);
    assert.equal(c.length, 16);
    assert.ok(c.slice(0, 8).every((t) => t.startsWith("P")));
    assert.ok(c.slice(8).every((t) => t.startsWith("S")));
  });
  it("la final ofrece a los ganadores de semifinales y el tercer puesto a los perdedores", async () => {
    const { knockoutCandidates } = await import("./matches");
    const sfs = [m("sf", "Argentina", "Croacia", 3, 0), m("sf", "Francia", "Marruecos", 2, 0)];
    const stages = ["group", "sf", "third", "final"] as Match["stage"][];
    assert.deepEqual(knockoutCandidates("final", stages, [], [], sfs), ["Argentina", "Francia"]);
    assert.deepEqual(knockoutCandidates("third", stages, [], [], sfs), ["Croacia", "Marruecos"]);
  });
  it("el desempate define al ganador de un cruce empatado", async () => {
    const { knockoutCandidates } = await import("./matches");
    const qf = [m("qf", "Italia", "España", 1, 1), { ...m("qf", "Italia", "España", 1, 0), is_replay: true }];
    assert.deepEqual(knockoutCandidates("sf", ["group", "qf", "sf", "third", "final"], [], [], qf), ["Italia"]);
    const r = computeEditionResult([], [m("final", "Italia", "Yugoslavia", 1, 1), { ...m("final", "Italia", "Yugoslavia", 2, 0), is_replay: true }]);
    assert.equal(r.champion, "Italia");
    assert.equal(r.warnings.length, 0);
  });
  it("quien jugó la segunda fase de grupos queda por encima de quien quedó en la primera", () => {
    const r = computeEditionResult(
      [{ name: "A", teams: ["Polonia", "Haití"] }],
      [m("final", "Alemania", "Países Bajos", 2, 1), m("group", "Polonia", "Haití", 7, 0, null, null, "A")],
      [{ name: "1", teams: ["Polonia", "Suecia"] }],
    );
    const pos = (t: string) => r.ranking.find((p) => p.team === t)?.place;
    assert.equal(pos("Polonia"), 3);
    assert.equal(pos("Suecia"), 4);
    assert.equal(pos("Haití"), 5);
  });
});

describe("cruces de ida y vuelta", () => {
  const leg = (match: Match, n: 1 | 2): Match => ({ ...match, leg: n });
  it("el global de ida y vuelta define quién pasa", async () => {
    const { knockoutCandidates } = await import("./matches");
    const qf = [leg(m("qf", "Francia", "Grecia", 7, 1), 1), leg(m("qf", "Grecia", "Francia", 1, 1), 2)];
    assert.deepEqual(knockoutCandidates("sf", ["qf", "sf", "third", "final"], [], [], qf), ["Francia"]);
  });
  it("la selección que pierde la ida puede pasar si gana el global", () => {
    const r = computeEditionResult([], [leg(m("final", "Uruguay", "Chile", 0, 1), 1), leg(m("final", "Chile", "Uruguay", 0, 2), 2)]);
    assert.equal(r.champion, "Uruguay");
    assert.equal(r.runnerUp, "Chile");
  });
  it("con el global empatado deciden los penales de la vuelta", () => {
    const r = computeEditionResult([], [leg(m("final", "España", "Rusia", 1, 0), 1), leg(m("final", "Rusia", "España", 1, 0, 3, 4), 2)]);
    assert.equal(r.champion, "España");
  });
  it("una ida sin vuelta no define el cruce y avisa", async () => {
    const { knockoutCandidates } = await import("./matches");
    const qf = [leg(m("qf", "Francia", "Grecia", 7, 1), 1)];
    assert.deepEqual(knockoutCandidates("sf", ["qf", "sf", "third", "final"], [], [], qf), []);
    const r = computeEditionResult([], qf);
    assert.ok(r.warnings.some((w) => w.includes("falta cargar la vuelta")));
  });
});

describe("ediciones sin final", () => {
  it("una liguilla sin final toma el podio del orden de la tabla", () => {
    const groups = [{ name: "A", teams: ["Uruguay", "Argentina", "Brasil", "Chile"] }];
    const r = computeEditionResult(groups, [m("group", "Uruguay", "Chile", 4, 0, null, null, "A"), m("group", "Argentina", "Brasil", 1, 1, null, null, "A")]);
    assert.equal(r.champion, "Uruguay");
    assert.equal(r.runnerUp, "Argentina");
    assert.deepEqual(r.third, ["Brasil"]);
    assert.deepEqual(r.fourth, ["Chile"]);
  });
  it("sin partido por el tercer puesto, el mejor semifinalista caído queda 3º y el otro 4º", () => {
    const groups = [{ name: "A", teams: ["Brasil", "Alemania", "Francia", "Inglaterra"] }];
    const matches = [
      m("group", "Francia", "Inglaterra", 5, 0, null, null, "A"),
      m("sf", "Brasil", "Francia", 1, 0),
      m("sf", "Alemania", "Inglaterra", 2, 1),
      m("final", "Brasil", "Alemania", 2, 0),
    ];
    const r = computeEditionResult(groups, matches);
    assert.deepEqual(r.third, ["Francia"]);
    assert.deepEqual(r.fourth, ["Inglaterra"]);
    assert.equal(r.ranking.find((p) => p.team === "Francia")?.place, 3);
    assert.equal(r.ranking.find((p) => p.team === "Inglaterra")?.place, 4);
  });
  it("con eliminatorias cargadas pero sin final no inventa un campeón", () => {
    const groups = [{ name: "A", teams: ["Uruguay", "Argentina", "Brasil", "Chile"] }];
    const r = computeEditionResult(groups, [m("sf", "Uruguay", "Chile", 2, 0)]);
    assert.equal(r.champion, null);
  });
});
