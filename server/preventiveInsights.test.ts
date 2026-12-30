import { describe, expect, it } from "vitest";
import { buildPreventiveInsights } from "./preventiveInsights";

const now = new Date("2026-12-29T12:00:00Z");
const base = { deploymentId: 7, customerName: "Cliente A", productName: "Produto A", environment: "producao" };

describe("buildPreventiveInsights", () => {
  it("identifica aumento relevante de falhas sem chamar isso de previsão", () => {
    const checks = [
      ...Array.from({ length: 10 }, (_, i) => ({ ...base, success: 1, responseTimeMs: 100, checkedAt: new Date(now.getTime() - 40 * 86400000 + i * 1000) })),
      ...Array.from({ length: 10 }, (_, i) => ({ ...base, success: i < 5 ? 0 : 1, responseTimeMs: 120, checkedAt: new Date(now.getTime() - 5 * 86400000 + i * 1000) })),
    ];
    const result = buildPreventiveInsights(checks, [], now);
    expect(result.insights[0].level).toBe("prioridade_alta");
    expect(result.insights[0].signals.some(signal => signal.includes("aumentou"))).toBe(true);
    expect(result.methodology).toContain("Não é previsão");
  });

  it("marca amostra insuficiente e não inventa comparação", () => {
    const checks = [{ ...base, success: 0, responseTimeMs: null, checkedAt: new Date(now.getTime() - 1000) }];
    const result = buildPreventiveInsights(checks, [], now);
    expect(result.insights[0].sampleSufficient).toBe(false);
    expect(result.insights[0].previous.failureRate).toBeNull();
  });
});
