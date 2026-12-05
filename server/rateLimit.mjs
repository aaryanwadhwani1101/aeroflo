// In-memory rate limiting for the paid AI and voice endpoints.
//
// Each limiter keeps a sliding window of request times per client, plus one
// shared window across all clients, so a single visitor cannot drain the Groq
// or ElevenLabs credits and many visitors together are still capped.
//
// Limits live in the memory of one server instance. On Vercel, warm instances
// are reused, so this stops casual abuse; a shared store (such as Redis) would
// be needed for strict limits across every instance.

const MAX_TRACKED_CLIENTS = 5_000;

export function createRateLimiter({ perClient, global, windowMs, now = () => Date.now() }) {
  const clients = new Map();
  let all = [];

  function prune(times, current) {
    let start = 0;
    while (start < times.length && current - times[start] >= windowMs) start += 1;
    return start ? times.slice(start) : times;
  }

  return {
    /** Returns { ok: true } or { ok: false, retryAfterSeconds }. Counts the request when ok. */
    check(clientId) {
      const current = now();
      all = prune(all, current);
      const mine = prune(clients.get(clientId) ?? [], current);
      const blockedBy = mine.length >= perClient ? mine : all.length >= global ? all : null;
      if (blockedBy) {
        clients.set(clientId, mine);
        return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((blockedBy[0] + windowMs - current) / 1000)) };
      }
      mine.push(current);
      all.push(current);
      clients.delete(clientId); // re-insert so the Map stays in least-recently-used order
      clients.set(clientId, mine);
      if (clients.size > MAX_TRACKED_CLIENTS) clients.delete(clients.keys().next().value);
      return { ok: true };
    },
  };
}

/** Best-effort client id: Vercel and most proxies put the visitor's address first in x-forwarded-for. */
export function clientIdOf(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
  const real = req.headers?.["x-real-ip"];
  return (first || (Array.isArray(real) ? real[0] : real) || req.socket?.remoteAddress || "unknown").slice(0, 64);
}

// AI questions: 8 per minute per visitor, 60 per minute across everyone on this instance.
export const assistantLimiter = createRateLimiter({ perClient: 8, global: 60, windowMs: 60_000 });
// Spoken alerts: 20 per minute per visitor, 60 per minute across everyone on this instance.
export const speechLimiter = createRateLimiter({ perClient: 20, global: 60, windowMs: 60_000 });
