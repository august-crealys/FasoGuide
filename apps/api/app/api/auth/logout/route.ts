import { NextRequest } from "next/server";
import { COOKIE, cookieOptions } from "@/lib/session";
import { isAllowedOrigin } from "@/lib/origin";
import { json } from "@/lib/http";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin("POST", req.headers.get("origin"), process.env.WEB_ORIGIN ?? "")) return json({ error: "ORIGIN" }, 403);
  const res = json({ ok: true });
  res.cookies.set(COOKIE, "", cookieOptions(0));
  return res;
}
