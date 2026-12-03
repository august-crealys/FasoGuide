import { z } from "zod";
import { isValidCoord } from "@FasoGuide/shared";

/** `.strict()` : le statut n'est PAS modifiable ici (il passe par validate / approbation de révision). */
export const administrationPatch = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  address: z.string().trim().max(300).nullable().optional(),
  phone: z.string().trim().regex(/^[+0-9 ().-]{6,25}$/, "Numéro invalide").nullable().optional(),
  email: z.string().trim().email().nullable().optional(),
  website: z.string().trim().url().refine((u) => /^https?:\/\//i.test(u), "Seuls http et https sont autorisés").nullable().optional(),
  openingHours: z.string().trim().max(500).nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
}).strict().superRefine((v, ctx) => {
  const a = v.latitude, b = v.longitude;
  if ((a === undefined) !== (b === undefined) || ((a === null) !== (b === null))) {
    ctx.addIssue({ code: "custom", path: ["latitude"], message: "Latitude et longitude vont ensemble" });
  } else if (a != null && !isValidCoord(a, b)) {
    ctx.addIssue({ code: "custom", path: ["latitude"], message: "Coordonnées hors du Burkina Faso" });
  }
});
export type AdministrationPatch = z.infer<typeof administrationPatch>;
