import { can, type Actor, type Target } from "@/policies/rbac";

export type WriteDecision = "APPLY" | "PROPOSE" | "DENY";

/** APPLY : modification directe (statut → TO_VERIFY). PROPOSE : révision à valider. DENY : 403. */
export function decideWrite(actor: Actor, target: Target): WriteDecision {
  if (can(actor, "edit", target)) return "APPLY";
  if (can(actor, "propose", target)) return "PROPOSE";
  return "DENY";
}
