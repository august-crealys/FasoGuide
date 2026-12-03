import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt) as (p: string, s: Buffer, k: number, o: object) => Promise<Buffer>;
const P = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw: string): Promise<string> {
  if (pw.length < 10) throw new Error("WEAK_PASSWORD");
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64, P);
  return `scrypt$${P.N}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, n, s, k] = stored.split("$");
  if (alg !== "scrypt" || !n || !s || !k) return false;
  const expected = Buffer.from(k, "base64");
  const key = await scrypt(pw, Buffer.from(s, "base64"), expected.length, { ...P, N: Number(n) });
  return key.length === expected.length && timingSafeEqual(key, expected);
}
