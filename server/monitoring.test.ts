import { afterEach, describe, expect, it, vi } from "vitest";
import { performHttpCheck } from "./monitoring";

afterEach(() => vi.unstubAllGlobals());

describe("HTTP health checks", () => {
  it("records successful 2xx responses and latency", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await performHttpCheck("https://1.1.1.1/health");
    expect(result.success).toBe(true);
    expect(result.httpStatus).toBe(200);
    expect(result.responseTimeMs).toBeGreaterThanOrEqual(0);
    expect(fetchMock).toHaveBeenCalledWith("https://1.1.1.1/health", expect.objectContaining({ method: "GET", redirect: "manual" }));
  });

  it("does not follow redirects", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 302, headers: { location: "https://example.com/next" } }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await performHttpCheck("https://1.1.1.1/health");
    expect(result.success).toBe(false);
    expect(result.httpStatus).toBe(302);
    expect(result.errorMessage).toContain("Redirecionamento");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects endpoint URLs containing query strings or fragments", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const queryResult = await performHttpCheck("https://1.1.1.1/health?token=secret");
    const fragmentResult = await performHttpCheck("https://1.1.1.1/health#status");
    expect(queryResult.success).toBe(false);
    expect(fragmentResult.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects private and local destinations before making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const privateResult = await performHttpCheck("https://127.0.0.1/health");
    const localResult = await performHttpCheck("https://localhost/health");
    expect(privateResult.success).toBe(false);
    expect(localResult.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
