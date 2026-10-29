import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { countries, findCountry, searchCountries } from "./countries";

describe("country autocomplete", () => {
  test("Birmania resolves to Myanmar and its flag", () => {
    assert.equal(findCountry("Birmania")?.flag, "🇲🇲");
    assert.equal(findCountry("Myanmar")?.code, "MM");
    assert.equal(findCountry("Birmania"), findCountry("Myanmar (Birmania)"));
  });
  test("Arabia Saudita resolves to its Saudi flag under both Spanish names", () => {
    assert.equal(findCountry("Arabia Saudita")?.flag, "🇸🇦");
    assert.equal(findCountry("Arabia Saudita"), findCountry("Arabia Saudí"));
    assert.equal(searchCountries("Arabia Saudita")[0]?.code, "SA");
  });
  test("British football flags contain their full subdivision sequence", () => {
    for (const [name, tag] of [["Inglaterra", "gbeng"], ["Escocia", "gbsct"], ["Gales", "gbwls"]]) {
      const expected = String.fromCodePoint(0x1f3f4, ...Array.from(tag ?? "", (c) => 0xe0000 + c.charCodeAt(0)), 0xe007f);
      assert.equal(findCountry(name ?? "")?.flag, expected);
    }
  });
  test("Tahití is searchable by its football name and territory name", () => {
    assert.equal(searchCountries("tahiti")[0]?.name, "Tahití");
    assert.equal(findCountry("Polinesia Francesa")?.code, "PF");
    assert.equal(findCountry("Tahití")?.flag, "🇵🇫");
  });
  test("Irlanda del Norte is a separate football selection", () => {
    assert.equal(searchCountries("irlanda del norte")[0]?.code, "GB-NIR");
    assert.equal(findCountry("NIR")?.name, "Irlanda del Norte");
  });
  test("football territories have searchable team names", () => {
    assert.equal(searchCountries("Bonaire")[0]?.code, "BQ");
    assert.equal(findCountry("Caribe neerlandés")?.name, "Bonaire");
    for (const [name, code] of [["Hong Kong", "HK"], ["Macao", "MO"], ["China Taipei", "TW"], ["Islas Vírgenes Estadounidenses", "VI"], ["Nueva Caledonia", "NC"], ["Gibraltar", "GI"], ["Islas Marianas del Norte", "MP"], ["Guadalupe", "GP"], ["Guayana Francesa", "GF"], ["Tuvalu", "TV"], ["Kiribati", "KI"]]) {
      assert.equal(findCountry(name ?? "")?.code, code);
    }
  });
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