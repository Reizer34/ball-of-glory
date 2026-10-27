import { it } from "node:test";
import assert from "node:assert/strict";
import { mergeEditions } from "./merge-editions";

it("replaces a real historical edition before 2019 without duplicating it", () => {
  assert.deepEqual(mergeEditions([{ year: 1930, champion: "Uruguay" }, { year: 1934, champion: "Italia" }], [{ year: 1930, champion: "Argentina" }], null), [{ year: 1930, champion: "Argentina" }, { year: 1934, champion: "Italia" }]);
});
it("restores the official edition when the private edit is removed", () => {
  assert.deepEqual(mergeEditions([{ year: 1930, champion: "Uruguay" }], [], null), [{ year: 1930, champion: "Uruguay" }]);
});
it("keeps historical edits when hiding official editions from 2019", () => {
  assert.deepEqual(mergeEditions([{ year: 1930 }, { year: 2022 }], [{ year: 1930 }, { year: 2030 }], 2019), [{ year: 1930 }, { year: 2030 }]);
});