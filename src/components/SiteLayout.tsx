import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Inicio" },
  { to: "/torneos", label: "Torneos" },
  { to: "/medallero", label: "Medallero" },
  { to: "/ranking", label: "Tabla histórica" },
  { to: "/paises", label: "Países" },
  { to: "/premios", label: "Premios" },
  { to: "/clubes", label: "Clubes" },
  { to: "/simulaciones", label: "Simulaciones" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <Link to="/" className="font-display text-2xl tracking-wide text-gradient-gold">
            PALMARÉS MUNDIAL
          </Link>
          <nav className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            {nav.slice(1).map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`transition-colors hover:text-primary ${n.to === "/simulaciones" && (pathname === "/partidos" || pathname.startsWith("/partidos/")) ? "text-primary font-semibold" : "text-muted-foreground"}`}
                activeProps={{ className: "text-primary font-semibold" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          {user ? (
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Salir
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Entrar</Link>
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>

      <footer className="mt-16 border-t border-border/70 py-8 text-center text-xs text-muted-foreground">
        Datos históricos hasta 2026. Las ediciones marcadas como “por confirmar” se pueden completar
        desde tus simulaciones.
      </footer>
    </div>
  );
}
