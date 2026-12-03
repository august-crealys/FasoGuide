import { NextRequest, NextResponse } from "next/server";
import { prisma } from "./prisma";
import { COOKIE, verifySession } from "./session";
import { isAllowedOrigin } from "./origin";
import type { Actor } from "@/policies/rbac";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export async function getActor(req: NextRequest): Promise<Actor | null> {
  const token = req.cookies.get(COOKIE)?.value;
  const s = token ? verifySession(token, process.env.SESSION_SECRET ?? "") : null;
  if (!s) return null;
  const u = await prisma.user.findUnique({ where: { id: s.uid } });
  return u && u.active ? { id: u.id, role: u.role, active: u.active, administrationId: u.administrationId, arrondissementId: u.arrondissementId } : null;
}

/** Enveloppe de toute route admin : origine (CSRF) → session → permissions dans le handler. Erreurs sans détail technique. */
export function withActor<C = unknown>(h: (req: NextRequest, actor: Actor, ctx: C) => Promise<Response>) {
  return async (req: NextRequest, ctx: C) => {
    if (!isAllowedOrigin(req.method, req.headers.get("origin"), process.env.WEB_ORIGIN ?? "")) return json({ error: "ORIGIN" }, 403);
    const actor = await getActor(req);
    if (!actor) return json({ error: "UNAUTHENTICATED" }, 401);
    try { return await h(req, actor, ctx); } catch (e) { console.error(e); return json({ error: "SERVER" }, 500); }
  };
}
