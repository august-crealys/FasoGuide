import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { json, withActor } from "@/lib/http";
import { can } from "@/policies/rbac";
import { administrationPatch } from "@/validation/administration";

type Ctx = { params: Promise<{ id: string }> };
const body = z.object({ decision: z.enum(["APPROVE", "REJECT"]), comment: z.string().trim().max(1000).optional() });

// Approuver = le relecteur a vu l'avant/après : la modification est appliquée ET l'entité passe VALIDATED.
export const POST = withActor<Ctx>(async (req, actor, { params }) => {
  const { id } = await params;
  const b = body.safeParse(await req.json().catch(() => null));
  if (!b.success) return json({ error: "INVALID" }, 422);
  if (b.data.decision === "REJECT" && !b.data.comment) return json({ error: "COMMENT_REQUIRED" }, 422);

  const rev = await prisma.revision.findUnique({ where: { id } });
  if (!rev || rev.status !== "PENDING") return json({ error: "NOT_FOUND" }, 404);
  if (rev.entityType !== "Administration") return json({ error: "UNSUPPORTED_ENTITY" }, 422); // autres entités : étape suivante
  const adm = await prisma.administration.findUnique({ where: { id: rev.entityId } });
  if (!adm) return json({ error: "NOT_FOUND" }, 404);
  if (rev.authorId === actor.id) return json({ error: "SELF_REVIEW" }, 403); // on ne valide pas sa propre proposition
  if (!can(actor, "validate", { administrationId: adm.id, arrondissementId: adm.arrondissementId })) return json({ error: "FORBIDDEN" }, 403);

  const now = new Date();
  if (b.data.decision === "REJECT") {
    await prisma.$transaction([
      prisma.revision.update({ where: { id }, data: { status: "REJECTED", reviewerId: actor.id, comment: b.data.comment, decidedAt: now } }),
      prisma.auditLog.create({ data: { userId: actor.id, action: "REJECT_REVISION", entity: "Administration", entityId: adm.id, after: { revisionId: id } } }),
    ]);
    return json({ outcome: "REJECTED" });
  }
  const patch = administrationPatch.safeParse(rev.after); // on ne fait jamais confiance au contenu stocké
  if (!patch.success) return json({ error: "STORED_PATCH_INVALID" }, 422);
  await prisma.$transaction([
    prisma.administration.update({ where: { id: adm.id }, data: { ...patch.data, status: "VALIDATED", lastVerifiedAt: now } }),
    prisma.revision.update({ where: { id }, data: { status: "APPROVED", reviewerId: actor.id, comment: b.data.comment, decidedAt: now } }),
    prisma.auditLog.create({ data: { userId: actor.id, action: "APPROVE_REVISION", entity: "Administration", entityId: adm.id, before: rev.before ?? undefined, after: patch.data } }),
  ]);
  return json({ outcome: "APPROVED" });
});
