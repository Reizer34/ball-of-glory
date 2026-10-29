/** Initial storage reads must never replace a newer authentication event. */
export function createAuthSessionSync<T>(apply: (session: T | null) => void) {
  let active = true;
  let receivedEvent = false;
  return {
    event(session: T | null) {
      receivedEvent = true;
      if (active) apply(session);
    },
    initial(session: T | null) {
      if (active && !receivedEvent) apply(session);
    },
    stop() { active = false; },
  };
}