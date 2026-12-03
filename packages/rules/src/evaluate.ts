import type { ValidationStatus } from "@FasoGuide/shared";

export type Cond = { field: string; op: "eq" | "ne" | "in"; value: unknown };
export type Conditions = { all: Cond[] } | { any: Cond[] };
export interface Rule {
  id: string; name: string; conditions: Conditions; priority: number; status: ValidationStatus;
  administrationId?: string | null; serviceId?: string | null; sourceId: string;
  validFrom?: Date | null; validUntil?: Date | null;
}
export type Answers = Record<string, string | number | null | undefined>;
export type Outcome = { confirmed: true; rule: Rule } | { confirmed: false; reason: "NO_VALIDATED_RULE" | "NO_MATCH" };

function test(c: Cond, a: Answers): boolean {
  const v = a[c.field];
  if (v === undefined || v === null || v === "unknown") return false; // réponse absente = jamais de supposition
  if (c.op === "eq") return v === c.value;
  if (c.op === "ne") return v !== c.value;
  return Array.isArray(c.value) && c.value.includes(v);
}
const matches = (c: Conditions, a: Answers) => ("all" in c ? c.all.every((x) => test(x, a)) : c.any.some((x) => test(x, a)));

/** Seules les règles VALIDÉES, avec source, et dans leur période de validité, peuvent orienter. */
export function evaluate(rules: Rule[], answers: Answers, now = new Date()): Outcome {
  const live = rules.filter((r) => r.status === "VALIDATED" && r.sourceId && (!r.validFrom || r.validFrom <= now) && (!r.validUntil || r.validUntil >= now));
  if (!live.length) return { confirmed: false, reason: "NO_VALIDATED_RULE" };
  const hit = live.filter((r) => matches(r.conditions, answers)).sort((x, y) => y.priority - x.priority)[0];
  return hit ? { confirmed: true, rule: hit } : { confirmed: false, reason: "NO_MATCH" };
}
