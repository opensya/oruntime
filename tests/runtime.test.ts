import { afterEach, describe, expect, it, vi } from "vitest";

import { createRuntimeAdapter } from "../src/core/index.js";

describe("createRuntimeAdapter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("describes Node.js and returns defensive collection copies", () => {
    const adapter = createRuntimeAdapter({ throwOnUnknown: true });

    expect(adapter.name).toBe("node");
    expect(adapter.version).toBe(process.versions.node);
    expect(adapter.capabilities.fileSystem).toBe(true);
    expect(adapter.argv()).toEqual(process.argv.slice(2));
    expect(adapter.argv()).not.toBe(process.argv);
    expect(adapter.cwd()).toBe(process.cwd());

    const environment = adapter.getEnv();
    expect(adapter.getEnv("PATH")).toBe(process.env.PATH);
    expect(environment).toEqual({ ...process.env });
    expect(environment).not.toBe(process.env);
  });

  it("reads environment values lazily", () => {
    const adapter = createRuntimeAdapter();
    const key = "ORUNTIME_VITEST_LAZY_ENV";
    const previous = process.env[key];

    try {
      process.env[key] = "visible";
      expect(adapter.getEnv(key)).toBe("visible");
    } finally {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    }
  });

  it("creates a Bun adapter with its runtime version", () => {
    vi.stubGlobal("Bun", {
      version: "1.2.3",
      env: { MODE: "test" },
    });

    const adapter = createRuntimeAdapter();

    expect(adapter.name).toBe("bun");
    expect(adapter.version).toBe("1.2.3");
    expect(adapter.getEnv("MODE")).toBe("test");
  });

  it("creates a neutral adapter for browser-like environments", () => {
    vi.stubGlobal("process", undefined);
    vi.stubGlobal("window", {});
    vi.stubGlobal("document", {});

    const adapter = createRuntimeAdapter();

    expect(adapter.name).toBe("browser");
    expect(adapter.version).toBeUndefined();
    expect(adapter.getEnv("MODE")).toBeUndefined();
    expect(adapter.getEnv()).toEqual({});
    expect(adapter.cwd()).toBeUndefined();
    expect(adapter.argv()).toEqual([]);
  });
});
