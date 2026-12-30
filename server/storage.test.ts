import { afterEach, describe, expect, it, vi } from "vitest";
import { storagePutPrivate, storagePutPublic } from "./storage";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("integração de armazenamento", () => {
  it("não chama o serviço quando faltam credenciais", async () => {
    vi.stubEnv("MANUS_API_URL", "");
    vi.stubEnv("MANUS_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(storagePutPublic("docs/file.txt", "conteúdo", "text/plain"))
      .rejects.toThrow("Storage config missing");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("interrompe o upload quando o provedor retorna URL sem HTTPS", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "server-test-key");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: "http://storage.example.test/upload" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(storagePutPublic("docs/file.txt", "conteúdo", "text/plain"))
      .rejects.toThrow("safe HTTPS upload URL");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("envia o arquivo ao destino assinado e retorna URL pública interna", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test/");
    vi.stubEnv("MANUS_API_KEY", "server-test-key");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ url: "https://storage.example.test/upload" }) })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await storagePutPublic("docs/file.txt", "conteúdo", "text/plain");

    expect(result.url).toBe(`/manus-storage/${result.key}`);
    expect(result.key).toMatch(/^public\/docs\/file_[a-f0-9]{8}\.txt$/);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: "PUT", headers: { "Content-Type": "text/plain" } });
  });

  it("não envia o arquivo quando a emissão da URL assinada falha", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "server-test-key");
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 502 });
    vi.stubGlobal("fetch", fetchMock);

    await expect(storagePutPrivate("customers/contract.pdf", "arquivo", "application/pdf"))
      .rejects.toThrow("Storage presign failed (502)");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("retorna erro quando o destino assinado rejeita o upload", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "server-test-key");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ url: "https://storage.example.test/upload" }) })
      .mockResolvedValueOnce({ ok: false, status: 413 });
    vi.stubGlobal("fetch", fetchMock);

    await expect(storagePutPrivate("customers/contract.pdf", "arquivo", "application/pdf"))
      .rejects.toThrow("Storage upload failed (413)");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("mantém o retorno privado sem URL pública", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "server-test-key");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ url: "https://storage.example.test/upload" }) })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await storagePutPrivate("customers/contract.pdf", "arquivo", "application/pdf");

    expect(result).toEqual({ key: expect.stringMatching(/^private\/customers\/contract_[a-f0-9]{8}\.pdf$/) });
    expect(result).not.toHaveProperty("url");
  });
});
