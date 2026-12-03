import { prisma } from "@/lib/prisma";
import { json, withActor } from "@/lib/http";
import { administrationPatch } from "@/validation/administration";
import { decideWrite } from "@/services/changes";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = withActor<Ctx>(async (req, actor, { params }) => {
  const { id } = await params;
  const parsed = administrationPatch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "INVALID", issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) }, 422);

  const cur = await prisma.administration.findUnique({ where: { id } });
  if (!cur) return json({ error: "NOT_FOUND" }, 404);
  const decision = decideWrite(actor, { administrationId: cur.id, arrondissementId: cur.arrondissementId });
  if (decision === "DENY") return json({ error: "FORBIDDEN" }, 403);

  const before = Object.fromEntries(Object.keys(parsed.data).map((k) => [k, (cur as Record<string, unknown>)[k] ?? null]));
  if (decision === "PROPOSE") {
    const rev = await prisma.revision.create({ data: { entityType: "Administration", entityId: id, before, after: parsed.data, authorId: actor.id } });
    return json({ outcome: "PROPOSED", revisionId: rev.id }, 202);
  }
  await prisma.$transaction([
    prisma.administration.update({ where: { id }, data: { ...parsed.data, status: "TO_VERIFY" } }),
    prisma.auditLog.create({ data: { userId: actor.id, action: "UPDATE", entity: "Administration", entityId: id, before, after: parsed.data } }),
  ]);
  return json({ outcome: "APPLIED", status: "TO_VERIFY" });
});
