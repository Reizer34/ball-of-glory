type GoogleOptions = {
  redirect_uri: string;
  extraParams?: Record<string, string>;
};

type OAuthResult = { error?: unknown; redirected?: boolean };

export async function requestGoogleSignIn(
  origin: string,
  recovery: boolean,
  signIn: (provider: "google", options: GoogleOptions) => Promise<OAuthResult>,
  hasSession: () => Promise<boolean>,
): Promise<"redirected" | "authenticated"> {
  const result = await signIn("google", {
    redirect_uri: origin,
    ...(recovery ? { extraParams: { prompt: "select_account" } } : {}),
  });
  if (result.error) throw result.error;
  if (result.redirected) return "redirected";
  if (!(await hasSession())) throw new Error("No se pudo confirmar el acceso con Google.");
  return "authenticated";
}