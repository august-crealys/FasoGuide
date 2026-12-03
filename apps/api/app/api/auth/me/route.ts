import { NextRequest } from "next/server";
import { getActor, json } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const a = await getActor(req);
  if (!a) return json(null);
  const u = await prisma.user.findUnique({ where: { id: a.id }, select: { id: true, fullName: true, email: true, role: true, administrationId: true, arrondissementId: true } });
  return json(u);
}
