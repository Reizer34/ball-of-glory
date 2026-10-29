import { findCountry } from "@/data/countries";
import englandFlag from "@/assets/flag-england.svg";
import scotlandFlag from "@/assets/flag-scotland.svg.asset.json";
import walesFlag from "@/assets/flag-wales.svg.asset.json";

const flagImages: Record<string, string> = {
  "GB-ENG": englandFlag,
  "GB-SCT": scotlandFlag.url,
  "GB-WLS": walesFlag.url,
};

export function CountryFlag({ country }: { country: string }) {
  const entry = findCountry(country);
  const image = entry ? flagImages[entry.code] : undefined;
  if (image) {
    return <img src={image} alt="" aria-hidden="true" className="inline-block h-[0.7em] w-[1em] shrink-0 object-contain align-middle" />;
  }
  return <>{entry?.flag ?? "🌐"}</>;
}