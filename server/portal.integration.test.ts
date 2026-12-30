import { readFileSync } from "node:fs";
import { validateHomologationConfig } from "../scripts/homologation-safety.mjs";
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import { describe, expect, it } from "vitest";

const isolated = process.env.MANUS_WEBDEV_TEST_ACTIVE === "1";
const suite = isolated ? describe : describe.skip;
const baseUrl = process.env.MANUS_WEBDEV_TEST_BASE_URL;
const adminHeader = process.env.MANUS_E2E_AUTH_HEADER;

// This suite creates and archives records. Refuse to run unless the operator
// explicitly confirms an isolated, non-production environment.
if (isolated) {
  const errors = validateHomologationConfig(process.env);
  if (errors.length) {
    throw new Error(`Testes E2E bloqueados por configuração insegura:\n- ${errors.join("\n- ")}`);
  }
}

function clientFor(authorization: string) {
  if (!baseUrl) throw new Error("MANUS_WEBDEV_TEST_BASE_URL ausente.");
  return (createTRPCProxyClient as any)({
    links: [
      httpBatchLink({
        url: `${baseUrl}/api/trpc`,
        transformer: superjson,
        headers: () => ({ Authorization: authorization }),
      }),
    ],
  }) as any;
}

async function expectTrpcCode(operation: Promise<unknown>, code: string) {
  try {
    await operation;
    throw new Error(`Era esperado erro tRPC ${code}.`);
  } catch (error: any) {
    expect(error?.data?.code).toBe(code);
    return error;
  }
}

suite("fluxo Portal cliente + implantação isolado", () => {
  it("semeia categorias, cria cliente e implantação juntos, reutiliza cliente e restringe a pasta", async () => {
    if (!adminHeader) throw new Error("MANUS_E2E_AUTH_HEADER ausente.");
    const admin = clientFor(adminHeader.replace(/^Authorization:\s*/i, ""));
    const categories = await admin.portal.catalog.list.query();
    expect(categories.map((row: any) => row.name)).toEqual([
      "Sistemas de gestão CEO IA - FUTURE TECH",
      "Sites (arquivos completos)",
      "Plataformas",
      "Aplicativos mobile",
      "Aplicativos desktop",
      "Desenvolvimentos específicos",
      "Outros",
    ]);

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const product = await admin.portal.products.create.mutate({
      name: `Produto isolado ${suffix}`,
      kind: "aplicativo",
      categoryId: categories[0].id,
      status: "implantado",
      monitoringMethod: "health_endpoint",
      monitoringEndpoint: "https://status.example.invalid/health",
      monitoringIntervalMinutes: 5,
      monitoringFailureThreshold: 2,
      alertRepeatMinutes: 30,
    });
    const customerName = `Cliente isolado ${suffix}`;
    const created = await admin.portal.deployments.create.mutate({
      productId: product.id,
      customer: {
        name: customerName,
        company: "Empresa isolada",
        contactName: "Contato de teste",
        email: `portal-${suffix}@example.test`,
        phone: "+550000000000",
        notes: "Registro efêmero criado somente no banco isolado de teste.",
      },
      environment: "producao",
      url: "https://cliente.example.invalid",
      installedVersion: "0.0-test",
      status: "ativa",
      operationalStatus: "nao_monitorada",
    });

    const customers = await admin.portal.customers.list.query({ search: customerName });
    expect(customers).toHaveLength(1);
    expect(customers[0].id).toBe(created.customerId);
    const files = await admin.portal.customers.files.list.query({ customerId: created.customerId });
    expect(files).toEqual([]);
    expect(await admin.portal.deployments.artifacts.listForCustomer.query({ customerId: created.customerId })).toEqual([]);
    expect(await admin.portal.deployments.artifacts.list.query({ deploymentId: created.id })).toEqual([]);

    const deployments = await admin.portal.deployments.list.query({});
    const first = deployments.find((row: any) => row.id === created.id);
    expect(first).toMatchObject({
      productId: product.id,
      customerId: created.customerId,
      monitoringMethod: "health_endpoint",
      monitoringStatus: "pendente",
      operationalStatus: "nao_monitorada",
    });

    const reused = await admin.portal.deployments.create.mutate({
      productId: product.id,
      customerId: created.customerId,
      environment: "staging",
      status: "planejada",
    });
    expect(reused.customerId).toBe(created.customerId);
    expect(await admin.portal.customers.list.query({ search: customerName })).toHaveLength(1);
    await expectTrpcCode(
      admin.portal.deployments.create.mutate({ productId: product.id, environment: "producao" }),
      "BAD_REQUEST",
    );
    await expectTrpcCode(
      admin.portal.deployments.create.mutate({
        productId: product.id,
        customerId: created.customerId,
        customer: { name: "Cliente duplicado inválido" },
        environment: "producao",
      }),
      "BAD_REQUEST",
    );
    await expectTrpcCode(
      admin.portal.customers.files.createUploadTarget.mutate({
        customerId: created.customerId,
        fileName: "pagina.html",
        contentType: "text/html",
        fileSize: 10,
      }),
      "BAD_REQUEST",
    );
    const storageUnavailable = await expectTrpcCode(
      admin.portal.customers.files.createUploadTarget.mutate({
        customerId: created.customerId,
        fileName: "documento.pdf",
        contentType: "application/pdf",
        fileSize: 10,
      }),
      "PRECONDITION_FAILED",
    );
    expect(storageUnavailable.message).toContain("Armazenamento indisponível: configure MANUS_API_URL e MANUS_API_KEY");
    expect(await admin.portal.customers.files.list.query({ customerId: created.customerId })).toEqual([]);

    await expectTrpcCode(
      admin.portal.deployments.artifacts.createUploadTarget.mutate({
        deploymentId: created.id,
        versionLabel: "1.0.1",
        fileName: "payload.svg",
        contentType: "image/svg+xml",
        fileSize: 10,
        source: "teste isolado",
      }),
      "BAD_REQUEST",
    );
    const artifactStorageUnavailable = await expectTrpcCode(
      admin.portal.deployments.artifacts.createUploadTarget.mutate({
        deploymentId: created.id,
        versionLabel: "1.0.1",
        fileName: "release.zip",
        contentType: "application/zip",
        fileSize: 10,
        source: "build de teste isolado",
      }),
      "PRECONDITION_FAILED",
    );
    expect(artifactStorageUnavailable.message).toContain("Armazenamento indisponível: configure MANUS_API_URL e MANUS_API_KEY");
    expect(await admin.portal.deployments.artifacts.list.query({ deploymentId: created.id })).toEqual([]);

    const userTokenPath = process.env.MANUS_E2E_USER_TOKEN_FILE;
    if (!userTokenPath) throw new Error("Token isolado da conta não administrativa ausente.");
    const user = clientFor(`Bearer ${readFileSync(userTokenPath, "utf8").trim()}`);
    await expectTrpcCode(user.portal.customers.files.list.query({ customerId: created.customerId }), "FORBIDDEN");
    await expectTrpcCode(user.portal.deployments.artifacts.list.query({ deploymentId: created.id }), "FORBIDDEN");

    const after = await admin.portal.deployments.list.query({});
    expect(after.some((row: any) => row.id === reused.id && row.customerId === created.customerId)).toBe(true);
    await admin.portal.customers.archive.mutate({ id: created.customerId });
    const allCustomers = await admin.portal.customers.listAll.query({ search: customerName });
    expect(allCustomers).toHaveLength(1);
    expect(allCustomers[0]).toMatchObject({ id: created.customerId, status: "arquivado", company: "Empresa isolada" });
    expect((await admin.portal.deployments.list.query({})).some((row: any) => row.id === created.id)).toBe(true);
  }, 120_000);
});
