import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { countries, findCountry, searchCountries } from "./countries";

describe("country autocomplete", () => {
  test("Ken resolves to Kenia with its ISO code and flag", () => {
    assert.deepEqual(searchCountries("Ken")[0], { name: "Kenia", code: "KE", flag: "🇰🇪" });
  });
  test("country names match regardless of accents and case", () => {
    assert.equal(findCountry("MEXICO")?.code, "MX");
  });
  test("catalog covers every ISO country and territory and football teams", () => {
    assert.equal(countries.filter((country) => country.code.length === 2 && country.code !== "XK").length, 249);
    assert.equal(new Set(countries.map((country) => country.code)).size, countries.length);
    assert.equal(findCountry("Inglaterra")?.code, "GB-ENG");
  });
});