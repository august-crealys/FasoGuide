import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { COOKIE, cookieOptions, signSession, TTL_SEC } from "@/lib/session";
import { createLimiter } from "@/lib/ratelimit";
import { isAllowedOrigin } from "@/lib/origin";
import { json } from "@/lib/http";

const limiter = createLimiter(5, 15 * 60 * 1000);
const body = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });
// Hash factice : on vérifie quand même un mot de passe si l'e-mail n'existe pas (temps de réponse identique).
const DUMMY = "scrypt$32768$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64");

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin("POST", req.headers.get("origin"), process.env.WEB_ORIGIN ?? "")) return json({ error: "ORIGIN" }, 403);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: "INVALID" }, 422);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "?";
  const rl = limiter.hit(`${ip}|${p.data.email}`);
  if (!rl.ok) return Response.json({ error: "TOO_MANY_ATTEMPTS", retryAfterSec: rl.retryAfterSec }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } });

  const user = await prisma.user.findUnique({ where: { email: p.data.email } });
  const ok = await verifyPassword(p.data.password, user?.passwordHash ?? DUMMY);
  if (!user || !user.active || !ok) return json({ error: "BAD_CREDENTIALS" }, 401);

  const res = json({ id: user.id, fullName: user.fullName, role: user.role });
  res.cookies.set(COOKIE, signSession(user.id, process.env.SESSION_SECRET ?? ""), cookieOptions(TTL_SEC));
  await prisma.auditLog.create({ data: { userId: user.id, action: "LOGIN", entity: "User", entityId: user.id } });
  return res;
}
