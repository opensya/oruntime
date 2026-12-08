import { describe, expect, it } from "vitest";

import { resolveURL, toURL, withURLQuery } from "../src/core/index.js";

describe("URL utilities", () => {
  it("creates absolute and relative URLs", () => {
    expect(toURL("https://example.com/docs").href).toBe(
      "https://example.com/docs",
    );
    expect(toURL("users", "https://example.com/api/").href).toBe(
      "https://example.com/api/users",
    );
  });

  it("copies URL inputs instead of returning the same instance", () => {
    const original = new URL("https://example.com");
    const copy = toURL(original);

    expect(copy).toEqual(original);
    expect(copy).not.toBe(original);
  });

  it("resolves references according to URL semantics", () => {
    expect(resolveURL("https://example.com/api/", "users").href).toBe(
      "https://example.com/api/users",
    );
  });

  it("sets, repeats, converts, and removes query values immutably", () => {
    const original = toURL("https://example.com/items?keep=yes&replace=old");
    const updated = withURLQuery(original, {
      page: 2,
      exact: true,
      tag: ["runtime", "web"],
      keep: null,
      replace: undefined,
    });

    expect(original.search).toBe("?keep=yes&replace=old");
    expect(updated.searchParams.get("page")).toBe("2");
    expect(updated.searchParams.get("exact")).toBe("true");
    expect(updated.searchParams.getAll("tag")).toEqual(["runtime", "web"]);
    expect(updated.searchParams.has("keep")).toBe(false);
    expect(updated.searchParams.has("replace")).toBe(false);
  });

  it("preserves native URL errors", () => {
    expect(() => toURL("relative-without-base")).toThrow(TypeError);
  });
});
