import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { championTitles, titleFormat } from "./champion-titles";
import { nationalTournaments } from "./nations";
import { mergeEditions } from "./merge-editions";

describe("country champion badges", () => {
  it("creates one badge per title, including repeated opponents", () => {
    const titles = championTitles(nationalTournaments, "Brasil").filter((t) => t.tournamentId === "mundial");
    assert.equal(titles.length, 5);
    assert.deepEqual(titles.map((t) => t.opponent), ["Suecia", "Checoslovaquia", "Italia", "Italia", "Alemania"]);
  });
  it("includes predecessor titles", () => {
    assert.equal(championTitles(nationalTournaments, "Alemania").filter((t) => t.tournamentId === "mundial").length, 4);
  });
  it("does not describe 1950 or early continental league winners as final victories", () => {
    const title = championTitles(nationalTournaments, "Uruguay").find((t) => t.tournamentId === "mundial" && t.edition.year === 1950);
    assert.equal(title?.opponent, "Brasil");
    assert.equal(title?.format, "league");
    const ecuador = championTitles(nationalTournaments, "Uruguay").find((t) => t.edition.label === "1959 Ecuador");
    assert.equal(ecuador?.format, "league");
  });
  it("rebuilds badges from private replacements without double counting", () => {
    const mundial = nationalTournaments.find((t) => t.id === "mundial");
    assert.ok(mundial);
    const official = mundial.editions.find((e) => e.year === 2022);
    assert.ok(official);
    const replacement = { ...official, champion: "Brasil", runnerUp: "Kenia", simulated: true };
    const merged = { ...mundial, editions: mergeEditions(mundial.editions, [replacement], null) };
    assert.equal(championTitles([merged], "Brasil").find((t) => t.edition.year === 2022)?.opponent, "Kenia");
    assert.equal(championTitles([merged], "Argentina").some((t) => t.edition.year === 2022), false);
    assert.equal(titleFormat("mundial", replacement), "simulation");
  });
});