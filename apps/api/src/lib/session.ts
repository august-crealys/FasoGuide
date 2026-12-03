import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "ff_session";
export const TTL_SEC = 60 * 60 * 8;
const mac = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

export function signSession(uid: string, secret: string, now = Date.now(), ttl = TTL_SEC): string {
  if (secret.length < 32) throw new Error("SESSION_SECRET trop court (32 caractères minimum)");
  const body = Buffer.from(JSON.stringify({ uid, exp: Math.floor(now / 1000) + ttl })).toString("base64url");
  return `${body}.${mac(body, secret)}`;
}

export function verifySession(token: string, secret: string, now = Date.now()): { uid: string } | null {
  const [body, sig] = token.split(".");
  if (!body || !sig || secret.length < 32) return null;
  const good = Buffer.from(mac(body, secret)), got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(body, "base64url").toString());
    return typeof uid === "string" && typeof exp === "number" && exp * 1000 > now ? { uid } : null;
  } catch { return null; }
}

export const cookieOptions = (maxAge = TTL_SEC) =>
  ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge });
