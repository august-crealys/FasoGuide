import { describe, expect, it } from "vitest";
import { administrationPatch as P } from "./administration";
import { decideWrite } from "@/services/changes";

describe("validation administration", () => {
  it("accepte un patch partiel valide", () => {
    expect(P.safeParse({ phone: "+226 25 30 00 00", openingHours: "Lun-Ven 7h30-15h30" }).success).toBe(true);
    expect(P.safeParse({ latitude: 12.37, longitude: -1.52 }).success).toBe(true);
  });
  it("refuse le statut, les champs inconnus, les coordonnées partielles ou hors pays", () => {
    expect(P.safeParse({ status: "VALIDATED" }).success).toBe(false);
    expect(P.safeParse({ role: "SUPER_ADMIN" }).success).toBe(false);
    expect(P.safeParse({ latitude: 12.37 }).success).toBe(false);
    expect(P.safeParse({ latitude: 48.85, longitude: 2.35 }).success).toBe(false);
    expect(P.safeParse({ latitude: null, longitude: null }).success).toBe(true);
  });
  it("refuse e-mail, site et téléphone invalides", () => {
    expect(P.safeParse({ email: "pas-un-mail" }).success).toBe(false);
    expect(P.safeParse({ website: "javascript:alert(1)" }).success).toBe(false);
    expect(P.safeParse({ phone: "abc" }).success).toBe(false);
  });
});

describe("décision d'écriture", () => {
  const t = { administrationId: "m5", arrondissementId: "5" };
  const u = (role: any, extra = {}) => ({ id: "u", active: true, role, ...extra });
  it("applique, propose ou refuse selon le rôle et le périmètre", () => {
    expect(decideWrite(u("ARRONDISSEMENT_ADMIN", { arrondissementId: "5" }), t)).toBe("APPLY");
    expect(decideWrite(u("ARRONDISSEMENT_ADMIN", { arrondissementId: "8" }), t)).toBe("DENY");
    expect(decideWrite(u("CONTRIBUTOR", { administrationId: "m5" }), t)).toBe("PROPOSE");
    expect(decideWrite(u("CONTRIBUTOR", { administrationId: "m8" }), t)).toBe("DENY");
    expect(decideWrite(u("SUPER_ADMIN"), t)).toBe("APPLY");
  });
});
