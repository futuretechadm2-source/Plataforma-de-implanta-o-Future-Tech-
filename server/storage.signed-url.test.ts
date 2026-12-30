import { afterEach, describe, expect, it, vi } from "vitest";
import { createPrivateUploadUrl, storageGetSignedUrl, verifyPrivateObject } from "./storage";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function configureStorage() {
  vi.stubEnv("MANUS_API_URL", "https://api.example.test/");
  vi.stubEnv("MANUS_API_KEY", "server-test-key");
}

describe("URLs assinadas do armazenamento privado", () => {
  it("rejeita chave privada inválida antes de chamar o provedor", async () => {
    configureStorage();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(createPrivateUploadUrl("../outside.txt")).rejects.toThrow("Invalid private storage key");
    await expect(storageGetSignedUrl("public/file.txt")).rejects.toThrow("Valid private key required");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("solicita URL de upload para chave privada válida", async () => {
    configureStorage();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: "https://storage.example.test/upload" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(createPrivateUploadUrl("private/customer/document.pdf"))
      .resolves.toBe("https://storage.example.test/upload");
    const requested = new URL(String(fetchMock.mock.calls[0][0]));
    expect(requested.searchParams.get("path")).toBe("private/customer/document.pdf");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      headers: { Authorization: "Bearer server-test-key" },
    });
  });

  it("limita a validade da URL assinada de download entre 60 e 3600 segundos", async () => {
    configureStorage();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: "https://storage.example.test/download" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await storageGetSignedUrl("private/customer/document.pdf", 10);
    await storageGetSignedUrl("private/customer/document.pdf", 9000);

    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get("expires")).toBe("60");
    expect(new URL(String(fetchMock.mock.calls[1][0])).searchParams.get("expires")).toBe("3600");
  });

  it("confirma o tamanho do objeto usando uma requisição parcial", async () => {
    configureStorage();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ url: "https://storage.example.test/download" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 206,
        headers: new Headers({ "content-range": "bytes 0-0/2048" }),
        body: { cancel: vi.fn().mockResolvedValue(undefined) },
      });
    vi.stubGlobal("fetch", fetchMock);

    await expect(verifyPrivateObject("private/customer/backup.zip", 2048)).resolves.toBe(true);
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ headers: { Range: "bytes=0-0" } });
  });

  it("não confirma tamanho inválido nem chama o armazenamento", async () => {
    configureStorage();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(verifyPrivateObject("private/customer/backup.zip", 0)).resolves.toBe(false);
    await expect(verifyPrivateObject("private/customer/backup.zip", Number.NaN)).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
