import { findCountry } from "@/data/countries";
import englandFlag from "@/assets/flag-england.svg";

export function CountryFlag({ country }: { country: string }) {
  const entry = findCountry(country);
  if (entry?.code === "GB-ENG") {
    return <img src={englandFlag} alt="" aria-hidden="true" className="inline-block h-[0.7em] w-[1em] shrink-0 object-contain align-middle" />;
  }
  return <>{entry?.flag ?? "🌐"}</>;
}