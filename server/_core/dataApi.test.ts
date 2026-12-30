import { afterEach, describe, expect, it, vi } from "vitest";
import { callDataApi } from "./dataApi";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("callDataApi", () => {
  it("rejeita apiId vazio antes de acessar a integração", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "integration-test-key");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(callDataApi("   ")).rejects.toThrow(
      "Data API apiId must be a non-empty string",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("bloqueia a chamada quando a URL da integração não está configurada", async () => {
    vi.stubEnv("MANUS_API_URL", "");
    vi.stubEnv("MANUS_API_KEY", "test-key");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(callDataApi("Example/list")).rejects.toThrow("MANUS_API_URL is not configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("bloqueia a chamada quando a chave da integração não está configurada", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(callDataApi("Example/list")).rejects.toThrow("MANUS_API_KEY is not configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envia os parâmetros no contrato esperado e interpreta jsonData", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test/");
    vi.stubEnv("MANUS_API_KEY", "integration-test-key");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ jsonData: JSON.stringify({ items: [{ id: 7 }] }) }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await callDataApi("Example/list", {
      query: { page: 2 },
      body: { active: true },
      pathParams: { accountId: "acct-7" },
      formData: { source: "portal" },
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.example.test/webdevtoken.v1.WebDevService/CallApi");
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer integration-test-key");
    expect(JSON.parse(String(init.body))).toEqual({
      apiId: "Example/list",
      query: { page: 2 },
      body: { active: true },
      path_params: { accountId: "acct-7" },
      multipart_form_data: { source: "portal" },
    });
    expect(result).toEqual({ items: [{ id: 7 }] });
  });

  it("preserva jsonData não JSON sem derrubar a resposta", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "integration-test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ jsonData: "plain response" }),
    }));

    await expect(callDataApi("Example/status")).resolves.toBe("plain response");
  });

  it("informa o status HTTP quando o serviço externo recusa a chamada", async () => {
    vi.stubEnv("MANUS_API_URL", "https://api.example.test");
    vi.stubEnv("MANUS_API_KEY", "integration-test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      text: async () => "temporarily unavailable",
    }));

    await expect(callDataApi("Example/status")).rejects.toThrow(
      "Data API request failed (503 Service Unavailable): temporarily unavailable",
    );
  });
});
