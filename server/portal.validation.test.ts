import { describe, expect, it } from "vitest";
import {
  category,
  customerStatus,
  deploymentEnv,
  deploymentStatus,
  deploymentMonitoringStatus,
  investigationStatus,
  monitoringMethod,
  operationalStatus,
  priority,
  productKind,
  productStatus,
  ticketStatus,
  validateMonitoringProfile,
  defaultCatalogCategories,
  deploymentCreateInput,
  isAllowedCustomerFileContentType,
  isAllowedDeploymentArtifactContentType,
} from "./portalRouter";

describe("portal enum validation", () => {
  it("accepts the product, customer and deployment vocabulary expected by the UI", () => {
    expect(productKind.safeParse("aplicativo").success).toBe(true);
    expect(productStatus.safeParse("em_desenvolvimento").success).toBe(true);
    expect(productStatus.safeParse("deployed").success).toBe(false);
    expect(customerStatus.safeParse("ativo").success).toBe(true);
    expect(deploymentEnv.safeParse("staging").success).toBe(true);
    expect(deploymentStatus.safeParse("ativa").success).toBe(true);
    expect(operationalStatus.safeParse("nao_monitorada").success).toBe(true);
  });
  it("accepts support and material categories without permitting unknown values", () => {
    expect(ticketStatus.safeParse("aguardando_cliente").success).toBe(true);
    expect(priority.safeParse("urgente").success).toBe(true);
    expect(category.safeParse("video_comercial").success).toBe(true);
    expect(category.safeParse("secreto").success).toBe(false);
  });

  it("keeps configured monitoring profiles pending and requires HTTPS for active sources", () => {
    expect(monitoringMethod.safeParse("health_endpoint").success).toBe(true);
    expect(monitoringMethod.safeParse("ftp").success).toBe(false);
    expect(deploymentMonitoringStatus.safeParse("pendente").success).toBe(true);
    expect(investigationStatus.safeParse("pendente_integracao").success).toBe(true);
    expect(validateMonitoringProfile({ monitoringMethod: "desativado" })).toBe(true);
    expect(validateMonitoringProfile({ monitoringMethod: "health_endpoint" })).toBe(false);
    expect(validateMonitoringProfile({ monitoringMethod: "health_endpoint", monitoringEndpoint: "http://example.com/health" })).toBe(false);
    expect(validateMonitoringProfile({ monitoringMethod: "webhook", monitoringEndpoint: "https://example.com/hooks/health" })).toBe(true);
  });

  it("defines the seven initial catalog categories in the requested order", () => {
    expect(defaultCatalogCategories).toEqual([
      "Sistemas de gestão CEO IA - FUTURE TECH",
      "Sites (arquivos completos)",
      "Plataformas",
      "Aplicativos mobile",
      "Aplicativos desktop",
      "Desenvolvimentos específicos",
      "Outros",
    ]);
  });

  it("requires exactly one existing or new customer when creating a deployment", () => {
    const base = { productId: 1, environment: "producao" as const };
    expect(deploymentCreateInput.safeParse({ ...base, customerId: 2 }).success).toBe(true);
    expect(deploymentCreateInput.safeParse({ ...base, customer: { name: "Cliente real" } }).success).toBe(true);
    expect(deploymentCreateInput.safeParse({ ...base, customerId: 2, customer: { name: "Cliente real" } }).success).toBe(false);
    expect(deploymentCreateInput.safeParse(base).success).toBe(false);
    expect(deploymentCreateInput.safeParse({ ...base, customerId: 2, url: "ftp://example.com" }).success).toBe(true);
  });

  it("accepts only the documented customer document MIME families", () => {
    for (const type of ["application/pdf", "application/json", "text/plain", "image/png", "video/webm"]) {
      expect(isAllowedCustomerFileContentType(type)).toBe(true);
    }
    for (const type of ["text/html", "image/svg+xml", "application/octet-stream"]) {
      expect(isAllowedCustomerFileContentType(type)).toBe(false);
    }
  });

  it("allows private deployment packages while rejecting active web content and unknown MIME values", () => {
    for (const type of ["application/zip", "application/octet-stream", "application/vnd.android.package-archive", "application/x-msdownload", "text/html", "text/css"]) {
      expect(isAllowedDeploymentArtifactContentType(type)).toBe(true);
    }
    for (const type of ["image/svg+xml", "application/x-sh", "text/javascript; charset=utf-8", "application/x-unknown"]) {
      expect(isAllowedDeploymentArtifactContentType(type)).toBe(false);
    }
  });
});
