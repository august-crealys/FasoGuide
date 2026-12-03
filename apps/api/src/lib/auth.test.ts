import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { signSession, verifySession } from "./session";
import { createLimiter } from "./ratelimit";
import { isAllowedOrigin } from "./origin";

const SECRET = "x".repeat(40);

describe("mot de passe", () => {
  it("hash/verify, sel différent à chaque fois, refus des mots de passe courts", async () => {
    const h = await hashPassword("un-mot-de-passe-solide");
    expect(await verifyPassword("un-mot-de-passe-solide", h)).toBe(true);
    expect(await verifyPassword("autre-mot-de-passe", h)).toBe(false);
    expect(h).not.toBe(await hashPassword("un-mot-de-passe-solide"));
    await expect(hashPassword("court")).rejects.toThrow("WEAK_PASSWORD");
    expect(await verifyPassword("x", "n'importe quoi")).toBe(false);
  });
});

describe("session", () => {
  it("aller-retour, expiration, falsification, mauvais secret", () => {
    const t = signSession("u1", SECRET, 1_000_000, 60);
    expect(verifySession(t, SECRET, 1_000_000 + 30_000)).toEqual({ uid: "u1" });
    expect(verifySession(t, SECRET, 1_000_000 + 61_000)).toBeNull();
    expect(verifySession(t, "y".repeat(40), 1_000_000)).toBeNull();
    const [b, s] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "root", exp: 9999999999 })).toString("base64url");
    expect(verifySession(`${forged}.${s}`, SECRET, 1_000_000)).toBeNull();
    expect(verifySession(b, SECRET)).toBeNull();
    expect(() => signSession("u", "court")).toThrow();
  });
});

describe("limiteur", () => {
  it("bloque après le maximum puis libère", () => {
    const l = createLimiter(3, 1000);
    expect([1, 2, 3].map(() => l.hit("k", 0).ok)).toEqual([true, true, true]);
    const r = l.hit("k", 500);
    expect(r.ok).toBe(false);
    expect(r.retryAfterSec).toBe(1);
    expect(l.hit("autre", 500).ok).toBe(true);
    expect(l.hit("k", 1500).ok).toBe(true);
  });
});

describe("origine (CSRF)", () => {
  it("GET libre ; écriture seulement depuis l'origine du front", () => {
    expect(isAllowedOrigin("GET", null, "https://app")).toBe(true);
    expect(isAllowedOrigin("POST", "https://app", "https://app")).toBe(true);
    expect(isAllowedOrigin("POST", "https://evil", "https://app")).toBe(false);
    expect(isAllowedOrigin("PATCH", null, "https://app")).toBe(false);
    expect(isAllowedOrigin("POST", "", "")).toBe(false);
  });
});
