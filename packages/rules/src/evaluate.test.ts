import { describe, expect, it } from "vitest";
import { evaluate, type Rule } from "./index";

const r = (o: Partial<Rule>): Rule => ({ id: "r", name: "r", conditions: { all: [{ field: "arrondissement", op: "eq", value: 5 }] }, priority: 0, status: "VALIDATED", sourceId: "s", ...o });

describe("moteur de règles", () => {
  it("ne confirme rien sans règle validée", () => {
    expect(evaluate([r({ status: "IMPORTED" }), r({ status: "DRAFT" })], { arrondissement: 5 })).toEqual({ confirmed: false, reason: "NO_VALIDATED_RULE" });
  });
  it("ignore une règle sans source", () => {
    expect(evaluate([r({ sourceId: "" })], { arrondissement: 5 }).confirmed).toBe(false);
  });
  it("ne suppose jamais une réponse absente ou inconnue", () => {
    expect(evaluate([r({})], {})).toEqual({ confirmed: false, reason: "NO_MATCH" });
    expect(evaluate([r({})], { arrondissement: "unknown" }).confirmed).toBe(false);
  });
  it("ne généralise pas une règle d'un arrondissement à un autre", () => {
    expect(evaluate([r({})], { arrondissement: 8 }).confirmed).toBe(false);
    expect(evaluate([r({})], { arrondissement: 5 }).confirmed).toBe(true);
  });
  it("priorité et période de validité", () => {
    const o = evaluate([r({ id: "a", priority: 1 }), r({ id: "b", priority: 9 })], { arrondissement: 5 });
    expect(o.confirmed && o.rule.id).toBe("b");
    expect(evaluate([r({ validUntil: new Date("2020-01-01") })], { arrondissement: 5 }).confirmed).toBe(false);
  });
  it("opérateur in / any", () => {
    expect(evaluate([r({ conditions: { any: [{ field: "t", op: "in", value: ["x", "y"] }] } })], { t: "y" }).confirmed).toBe(true);
  });
});
