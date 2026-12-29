import { useState } from "react";
import { findCountry } from "@/data/countries";

/** Nombres históricos cuya bandera coincide con la de un país del catálogo. */
const flagCodes: Record<string, string> = { "Alemania Federal": "DE" };

/** URL de la bandera (imagen, porque Windows no dibuja los emojis de banderas). */
function flagUrl(country: string): string | null {
  const code = flagCodes[country] ?? findCountry(country)?.code;
  return code ? `https://flagcdn.com/${code.toLowerCase()}.svg` : null;
}

export function CountryFlag({ country }: { country: string }) {
  const src = flagUrl(country);
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) return <span aria-hidden="true">🌐</span>;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(src)}
      className="inline-block h-[0.8em] w-[1.2em] shrink-0 object-contain align-middle"
    />
  );
}

/** Bandera y nombre alineados. */
export function TeamName({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2 align-middle ${className}`}>
      <CountryFlag country={name} />
      <span className="min-w-0 break-words">{name}</span>
    </span>
  );
}

/** Varias selecciones separadas por comas, cada una con su bandera (sedes, semifinalistas). */
export function TeamList({ names, empty = "—" }: { names: string[]; empty?: string }) {
  if (!names.length) return <>{empty}</>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 align-middle">
      {names.map((n) => <TeamName key={n} name={n} />)}
    </span>
  );
}
