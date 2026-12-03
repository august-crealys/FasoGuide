/** Limiteur en mémoire (par instance). En production serverless : le remplacer par Redis/Upstash ou une table. */
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return {
    hit(key: string, now = Date.now()): { ok: boolean; retryAfterSec: number } {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max) { hits.set(key, recent); return { ok: false, retryAfterSec: Math.ceil((windowMs - (now - recent[0])) / 1000) }; }
      recent.push(now); hits.set(key, recent);
      return { ok: true, retryAfterSec: 0 };
    },
  };
}
