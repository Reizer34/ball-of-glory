import { useEffect, useRef, useState } from "react";
import { LoaderCircle, RotateCw } from "lucide-react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionTitle } from "@/components/PodiumBits";
import { requestGoogleSignIn } from "@/lib/google-sign-in";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Entrar — Palmarés Mundial" },
      {
        name: "description",
        content: "Iniciá sesión para guardar tus simulaciones de torneos futuros de forma privada.",
      },
      { property: "og:title", content: "Entrar — Palmarés Mundial" },
      {
        property: "og:description",
        content: "Accedé a tu cuenta para crear y guardar torneos ficticios.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const googlePending = useRef(false);

  useEffect(() => {
    if (user) void navigate({ to: "/simulaciones" });
  }, [user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Cuenta creada. Revisá tu correo para confirmarla.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo completar la operación");
    } finally {
      setBusy(false);
    }
  }

  async function google(recovery = false) {
    if (googlePending.current) return;
    googlePending.current = true;
    setGoogleBusy(true);
    setGoogleError("");
    try {
      const state = await requestGoogleSignIn(
        window.location.origin,
        recovery,
        (provider, options) => lovable.auth.signInWithOAuth(provider, options),
        async () => {
          const { data, error } = await supabase.auth.getSession();
          return !error && Boolean(data.session);
        },
      );
      if (state === "authenticated") void navigate({ to: "/simulaciones" });
    } catch {
      const message = "No se pudo entrar con Google. Podés reintentar con Reactivación de Google. Si Lovable Cloud está pausado, debe reactivarse desde el proyecto.";
      setGoogleError(message);
      toast.error("No se pudo entrar con Google");
    } finally {
      googlePending.current = false;
      setGoogleBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <SectionTitle
        kicker="Tu cuenta"
        title={mode === "login" ? "Entrar" : "Crear cuenta"}
      />
      <div className="surface-card p-6">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={busy || googleBusy}>
            {mode === "login" ? "Entrar" : "Crear cuenta"}
          </Button>
        </form>

        <div className="my-4 text-center text-xs uppercase tracking-widest text-muted-foreground">
          o
        </div>
        <Button variant="outline" className="google-sign-in w-full" disabled={busy || googleBusy} onClick={() => void google()}>
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="!size-[18px]">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          Continuar con Google
        </Button>
        <Button variant="outline" className="mt-3 w-full" disabled={busy || googleBusy} aria-busy={googleBusy} onClick={() => void google(true)}>
          {googleBusy ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <RotateCw aria-hidden="true" />}
          Reactivación de Google
        </Button>
        {googleError && <p role="alert" className="mt-3 text-sm text-destructive">{googleError}</p>}

        <Button
          type="button"
          variant="link"
          disabled={busy || googleBusy}
          className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-primary"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login" ? "No tengo cuenta" : "Ya tengo cuenta"}
        </Button>
      </div>
    </div>
  );
}
