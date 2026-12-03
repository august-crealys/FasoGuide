import type { Role } from "@FasoGuide/shared";

export interface Actor { id: string; role: Role; active: boolean; administrationId?: string | null; arrondissementId?: string | null }
/** Périmètre de la donnée visée. Donnée globale = ni administration ni arrondissement. */
export interface Target { administrationId?: string | null; arrondissementId?: string | null }
export type Action = "read" | "propose" | "edit" | "validate" | "view_audit" | "manage_users" | "manage_sources";

const inScope = (a: Actor, t: Target): boolean => {
  if (a.role === "ARRONDISSEMENT_ADMIN") return !!a.arrondissementId && t.arrondissementId === a.arrondissementId;
  if (a.role === "SERVICE_ADMIN") return !!a.administrationId && t.administrationId === a.administrationId;
  if (a.role === "CONTRIBUTOR")
    return (!!a.administrationId && t.administrationId === a.administrationId) || (!!a.arrondissementId && t.arrondissementId === a.arrondissementId);
  return false;
};

/** Point unique de décision. Chaque service API DOIT l'appeler ; ne jamais se fier au frontend. */
export function can(actor: Actor | null | undefined, action: Action, target: Target = {}): boolean {
  if (!actor || !actor.active) return false;
  if (actor.role === "SUPER_ADMIN") return true;
  if (action === "read") return true;
  if (action === "manage_users" || action === "manage_sources") return false;
  if (action === "propose") return inScope(actor, target);
  if (actor.role === "CONTRIBUTOR") return false;
  return inScope(actor, target); // edit, validate, view_audit
}
