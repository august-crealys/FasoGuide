import { prisma } from "@/lib/prisma";
import { json, withActor } from "@/lib/http";
import { can } from "@/policies/rbac";

type Ctx = { params: Promise<{ id: string }> };

export const POST = withActor<Ctx>(async (_req, actor, { params }) => {
  const { id } = await params;
  const cur = await prisma.administration.findUnique({ where: { id } });
  if (!cur) return json({ error: "NOT_FOUND" }, 404);
  if (!can(actor, "validate", { administrationId: cur.id, arrondissementId: cur.arrondissementId })) return json({ error: "FORBIDDEN" }, 403);
  await prisma.$transaction([
    prisma.administration.update({ where: { id }, data: { status: "VALIDATED", lastVerifiedAt: new Date() } }),
    prisma.auditLog.create({ data: { userId: actor.id, action: "VALIDATE", entity: "Administration", entityId: id, before: { status: cur.status }, after: { status: "VALIDATED" } } }),
  ]);
  return json({ outcome: "VALIDATED" });
});
