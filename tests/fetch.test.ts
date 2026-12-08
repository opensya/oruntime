import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchJSON,
  fetchResponse,
  fetchText,
  HTTPResponseError,
  OperationAbortedError,
  RuntimeOperationError,
  runtimeFetch,
  TimeoutError,
  UnsupportedCapabilityError,
} from "../src/core/index.js";

describe("Fetch utilities", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("forwards the request and returns the native response", async () => {
    const response = new Response("ok", { status: 200 });
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      runtimeFetch("https://example.com", {
        method: "POST",
        headers: { "x-test": "yes" },
      }),
    ).resolves.toBe(response);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.com",
      expect.objectContaining({
        method: "POST",
        headers: { "x-test": "yes" },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("throws when Fetch is unavailable", async () => {
    vi.stubGlobal("fetch", undefined);

    await expect(runtimeFetch("https://example.com")).rejects.toBeInstanceOf(
      UnsupportedCapabilityError,
    );
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects the invalid timeout %s",
    async (timeout) => {
      await expect(
        runtimeFetch("https://example.com", { timeout }),
      ).rejects.toBeInstanceOf(RangeError);
    },
  );

  it("normalizes an already-aborted signal", async () => {
    const controller = new AbortController();
    controller.abort("cancelled");

    await expect(
      runtimeFetch("https://example.com", { signal: controller.signal }),
    ).rejects.toMatchObject({
      code: "ERR_OPERATION_ABORTED",
      cause: "cancelled",
    });
  });

  it("normalizes cancellation while a request is pending", async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
      ),
    );

    const request = runtimeFetch("https://example.com", {
      signal: controller.signal,
    });
    controller.abort("stopped");

    await expect(request).rejects.toBeInstanceOf(OperationAbortedError);
    await expect(request).rejects.toMatchObject({ cause: "stopped" });
  });

  it("normalizes timeouts", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
        }),
      ),
    );

    const request = runtimeFetch("https://example.com", { timeout: 100 });
    const assertion = expect(request).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
    await expect(request).rejects.toMatchObject({ timeout: 100 });
  });

  it("normalizes other network errors and preserves their cause", async () => {
    const cause = new TypeError("network failed");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(cause));

    await expect(runtimeFetch("https://example.com")).rejects.toMatchObject({
      code: "ERR_RUNTIME_OPERATION",
      capability: "fetch",
      cause,
    });
    await expect(runtimeFetch("https://example.com")).rejects.toBeInstanceOf(
      RuntimeOperationError,
    );
  });

  it("throws HTTPResponseError for non-success responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })),
    );

    await expect(fetchResponse("https://example.com")).rejects.toMatchObject({
      code: "ERR_HTTP_RESPONSE",
      response: expect.objectContaining({ status: 503 }),
    });
    await expect(fetchResponse("https://example.com")).rejects.toBeInstanceOf(
      HTTPResponseError,
    );
  });

  it("decodes successful JSON and text responses", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ compatible: true }), {
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(new Response("oruntime"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchJSON("https://example.com/json")).resolves.toEqual({
      compatible: true,
    });
    await expect(fetchText("https://example.com/text")).resolves.toBe(
      "oruntime",
    );
  });
});
