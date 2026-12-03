import { describe, expect, it } from "vitest";
import { can, type Actor } from "./rbac";

const base = { id: "u", active: true };
const arr5: Actor = { ...base, role: "ARRONDISSEMENT_ADMIN", arrondissementId: "5" };
const svc: Actor = { ...base, role: "SERVICE_ADMIN", administrationId: "mairie5" };
const contrib: Actor = { ...base, role: "CONTRIBUTOR", administrationId: "mairie5" };
const root: Actor = { ...base, role: "SUPER_ADMIN" };

describe("rbac", () => {
  it("l'admin de l'arrondissement 5 lit tout mais ne modifie pas l'arrondissement 8", () => {
    expect(can(arr5, "read", { arrondissementId: "8" })).toBe(true);
    expect(can(arr5, "edit", { arrondissementId: "8" })).toBe(false);
    expect(can(arr5, "edit", { arrondissementId: "5" })).toBe(true);
    expect(can(arr5, "validate", { arrondissementId: "5" })).toBe(true);
  });
  it("les données globales ne sont modifiables que par le super admin", () => {
    expect(can(arr5, "edit", {})).toBe(false);
    expect(can(svc, "edit", {})).toBe(false);
    expect(can(root, "edit", {})).toBe(true);
  });
  it("admin de service limité à son administration", () => {
    expect(can(svc, "edit", { administrationId: "mairie5" })).toBe(true);
    expect(can(svc, "edit", { administrationId: "mairie8" })).toBe(false);
  });
  it("le contributeur propose dans son périmètre mais ne valide ni ne modifie", () => {
    expect(can(contrib, "propose", { administrationId: "mairie5" })).toBe(true);
    expect(can(contrib, "propose", { administrationId: "mairie8" })).toBe(false);
    expect(can(contrib, "validate", { administrationId: "mairie5" })).toBe(false);
    expect(can(contrib, "edit", { administrationId: "mairie5" })).toBe(false);
  });
  it("comptes et sources : super admin uniquement ; compte inactif ou absent refusé", () => {
    expect(can(svc, "manage_users")).toBe(false);
    expect(can(arr5, "manage_sources")).toBe(false);
    expect(can(root, "manage_users")).toBe(true);
    expect(can({ ...root, active: false }, "read")).toBe(false);
    expect(can(null, "read")).toBe(false);
  });
});
