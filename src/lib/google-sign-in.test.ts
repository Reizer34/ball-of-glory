import { test } from "node:test";
import assert from "node:assert/strict";
import { requestGoogleSignIn } from "./google-sign-in";

test("Google recovery starts a fresh account selection at a public same-origin URL", async () => {
  const state = await requestGoogleSignIn("https://ball-of-glory.lovable.app", true, async (provider, options) => {
    assert.equal(provider, "google");
    assert.deepEqual(options, {
      redirect_uri: "https://ball-of-glory.lovable.app",
      extraParams: { prompt: "select_account" },
    });
    return {};
  }, async () => true);
  assert.equal(state, "authenticated");
});

test("ordinary Google sign-in preserves the default account flow", async () => {
  await requestGoogleSignIn("https://ball-of-glory.lovable.app", false, async (_provider, options) => {
    assert.deepEqual(options, { redirect_uri: "https://ball-of-glory.lovable.app" });
    return {};
  }, async () => true);
});

test("provider redirects do not navigate before the returned session exists", async () => {
  let checked = false;
  const state = await requestGoogleSignIn("https://ball-of-glory.lovable.app", true,
    async () => ({ redirected: true }), async () => { checked = true; return false; });
  assert.equal(state, "redirected");
  assert.equal(checked, false);
});

test("missing sessions cannot be reported as successful recovery", async () => {
  await assert.rejects(requestGoogleSignIn("https://ball-of-glory.lovable.app", true,
    async () => ({}), async () => false), /confirmar el acceso/);
});

test("Google errors propagate so recovery remains retryable", async () => {
  const error = new Error("unavailable");
  await assert.rejects(requestGoogleSignIn("https://ball-of-glory.lovable.app", true,
    async () => ({ error }), async () => true), error);
});