import { describe, expect, it } from "vitest";

import { detectRuntime, UnsupportedRuntimeError } from "../src/core/index.js";

describe("detectRuntime", () => {
  it.each([
    ["bun", { Bun: {} }],
    ["deno", { Deno: {} }],
    ["workerd", { navigator: { userAgent: "workerd/1.0" } }],
    ["workerd", { navigator: { userAgent: "Cloudflare-Workers" } }],
    ["node", { process: { versions: { node: "26" } } }],
    ["browser", { window: {}, document: {} }],
    ["unknown", {}],
  ] as const)("detects %s", (expected, globals) => {
    expect(detectRuntime({ globals })).toBe(expected);
  });

  it("prioritizes Bun and Deno over Node-compatible globals", () => {
    const process = { versions: { node: "26" } };

    expect(detectRuntime({ globals: { Bun: {}, process } })).toBe("bun");
    expect(detectRuntime({ globals: { Deno: {}, process } })).toBe("deno");
  });

  it("prioritizes workerd over Node.js", () => {
    expect(
      detectRuntime({
        globals: {
          navigator: { userAgent: "workerd" },
          process: { versions: { node: "26" } },
        },
      }),
    ).toBe("workerd");
  });

  it("does not classify a worker without document as a browser", () => {
    expect(detectRuntime({ globals: { window: {} } })).toBe("unknown");
  });

  it("throws a stable error in strict mode", () => {
    expect(() =>
      detectRuntime({ globals: {}, throwOnUnknown: true }),
    ).toThrowError(UnsupportedRuntimeError);

    try {
      detectRuntime({ globals: {}, throwOnUnknown: true });
    } catch (error) {
      expect(error).toMatchObject({
        code: "ERR_UNKNOWN_RUNTIME",
        runtime: "unknown",
      });
    }
  });
});
