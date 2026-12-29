import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { TeamName } from "@/components/CountryFlag";

export function Medal({ place }: { place: 1 | 2 | 3 | 4 }) {
  const map = {
    1: { bg: "bg-gold/20 text-gold border-gold/40", label: "1º" },
    2: { bg: "bg-silver/15 text-silver border-silver/40", label: "2º" },
    3: { bg: "bg-bronze/20 text-bronze border-bronze/40", label: "3º" },
    4: { bg: "bg-muted text-muted-foreground border-border", label: "4º" },
  } as const;
  const s = map[place];
  return (
    <span
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${s.bg}`}
    >
      {s.label}
    </span>
  );
}

export function TeamLink({ name }: { name: string }) {
  if (!name) return null;
  return (
    <Link
      to="/paises/$country"
      params={{ country: name }}
      className="transition-colors hover:text-primary"
    >
      <TeamName name={name} />
    </Link>
  );
}

export function SectionTitle({ title, kicker }: { title: ReactNode; kicker?: string }) {
  return (
    <div className="mb-6">
      {kicker && (
        <p className="text-xs uppercase tracking-[0.25em] text-primary/80">{kicker}</p>
      )}
      <h1 className="text-4xl text-gradient-gold md:text-5xl">{title}</h1>
      <div className="gold-rule mt-3 w-24" />
    </div>
  );
}
