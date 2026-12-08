import { describe, expect, it } from "vitest";

import {
  normalizeRuntimeError,
  PermissionDeniedError,
  RuntimeError,
  RuntimeOperationError,
  TimeoutError,
  UnsupportedCapabilityError,
} from "../src/core/index.js";

describe("runtime errors", () => {
  it.each([
    [Object.assign(new Error("denied"), { name: "NotCapable" })],
    [Object.assign(new Error("denied"), { name: "PermissionDenied" })],
    [Object.assign(new Error("denied"), { code: "EACCES" })],
    [Object.assign(new Error("denied"), { code: "EPERM" })],
  ])("normalizes permission failures", (cause) => {
    const error = normalizeRuntimeError(
      cause,
      "environmentVariables",
      "deno",
    );

    expect(error).toBeInstanceOf(PermissionDeniedError);
    expect(error).toMatchObject({
      code: "ERR_PERMISSION_DENIED",
      runtime: "deno",
      capability: "environmentVariables",
      cause,
    });
  });

  it("normalizes other failures as runtime operation errors", () => {
    const cause = new Error("failed");
    const error = normalizeRuntimeError(cause, "fetch", "node");

    expect(error).toBeInstanceOf(RuntimeOperationError);
    expect(error.cause).toBe(cause);
  });

  it("preserves an existing RuntimeError", () => {
    const error = new UnsupportedCapabilityError("fetch", "unknown");

    expect(normalizeRuntimeError(error, "url", "node")).toBe(error);
  });

  it("sets stable names, codes, context, and timeout values", () => {
    const cause = new Error("slow");
    const error = new TimeoutError(250, { cause });

    expect(error).toBeInstanceOf(RuntimeError);
    expect(error).toMatchObject({
      name: "TimeoutError",
      code: "ERR_TIMEOUT",
      timeout: 250,
      cause,
    });
  });
});
