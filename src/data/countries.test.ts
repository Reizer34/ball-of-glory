import { describe, expect, test } from "bun:test";
import { countries, findCountry, searchCountries } from "./countries";

describe("country autocomplete", () => {
  test("Ken resolves to Kenia with its ISO code and flag", () => {
    expect(searchCountries("Ken")[0]).toEqual({ name: "Kenia", code: "KE", flag: "🇰🇪" });
  });
  test("country names match regardless of accents and case", () => {
    expect(findCountry("MEXICO")?.code).toBe("MX");
  });
  test("catalog covers every ISO country and territory and football teams", () => {
    expect(countries.filter((country) => country.code.length === 2 && country.code !== "XK")).toHaveLength(249);
    expect(new Set(countries.map((country) => country.code)).size).toBe(countries.length);
    expect(findCountry("Inglaterra")?.code).toBe("GB-ENG");
  });
});