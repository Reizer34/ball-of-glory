import { test } from "node:test";
import assert from "node:assert/strict";
import { createAuthSessionSync } from "./auth-session-sync";

test("a late empty initial read cannot sign out a recovered session", () => {
  const values: (string | null)[] = [];
  const sync = createAuthSessionSync<string>((value) => values.push(value));
  sync.event("google-session");
  sync.initial(null);
  assert.deepEqual(values, ["google-session"]);
});
test("explicit sign-out remains authoritative over a stale initial session", () => {
  const values: (string | null)[] = [];
  const sync = createAuthSessionSync<string>((value) => values.push(value));
  sync.event(null);
  sync.initial("old-session");
  assert.deepEqual(values, [null]);
});
test("stopped auth subscriptions cannot update state", () => {
  const values: (string | null)[] = [];
  const sync = createAuthSessionSync<string>((value) => values.push(value));
  sync.stop();
  sync.initial("session");
  sync.event(null);
  assert.deepEqual(values, []);
});