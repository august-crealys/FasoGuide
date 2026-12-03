const BASE = import.meta.env.VITE_API_URL ?? "";
export class ApiError extends Error {
  constructor(public status: number, public code: string, public data?: unknown) { super(code); }
}
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const r = await fetch(`${BASE}/api${path}`, {
    method: init.method ?? "GET", credentials: "include",
    headers: init.body ? { "Content-Type": "application/json" } : undefined, body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, (d as { error?: string } | null)?.error ?? "ERROR", d);
  return d as T;
}
export const API_BASE = BASE;
