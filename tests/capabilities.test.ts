import { describe, expect, it } from "vitest";

import {
  detectRuntimeCapabilities,
  hasRuntimeCapability,
  runtimeCapabilities,
} from "../src/core/index.js";

describe("runtime capabilities", () => {
  it("detects server and Web API capabilities", () => {
    const capabilities = detectRuntimeCapabilities({
      runtime: "node",
      globals: {
        fetch() {},
        AbortController: class {},
        ReadableStream: class {},
        WritableStream: class {},
        URL: class {},
        setTimeout() {},
        clearTimeout() {},
      },
    });

    expect(capabilities).toMatchObject({
      environmentVariables: true,
      commandLineArguments: true,
      currentWorkingDirectory: true,
      fileSystem: true,
      subprocess: true,
      signals: true,
      timers: true,
      url: true,
      fetch: true,
      webSocket: false,
      webStreams: true,
    });
    expect(Object.isFrozen(capabilities)).toBe(true);
  });

  it("requires both APIs that make up compound capabilities", () => {
    const capabilities = detectRuntimeCapabilities({
      runtime: "browser",
      globals: {
        fetch() {},
        ReadableStream: class {},
        setTimeout() {},
      },
    });

    expect(capabilities.fetch).toBe(false);
    expect(capabilities.webStreams).toBe(false);
    expect(capabilities.timers).toBe(false);
  });

  it("reports WebSocket support for workerd without a constructor", () => {
    expect(
      detectRuntimeCapabilities({ runtime: "workerd", globals: {} }).webSocket,
    ).toBe(true);
  });

  it("exposes every capability through the helper", () => {
    const capabilities = detectRuntimeCapabilities({
      runtime: "unknown",
      globals: {},
    });

    expect(runtimeCapabilities).toHaveLength(11);
    for (const capability of runtimeCapabilities) {
      expect(hasRuntimeCapability(capability, capabilities)).toBe(
        capabilities[capability],
      );
    }
  });
});
