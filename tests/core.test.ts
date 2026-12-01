import assert from "node:assert/strict";
import test from "node:test";

import {
  createRuntimeAdapter,
  detectRuntime,
  detectRuntimeCapabilities,
  fetchJSON,
  fetchText,
  hasRuntimeCapability,
  HTTPResponseError,
  normalizeRuntimeError,
  OperationAbortedError,
  PermissionDeniedError,
  runtimeFetch,
  sleep,
  TimeoutError,
  toURL,
  UnsupportedRuntimeError,
  withTimeout,
  withURLQuery,
} from "../src/core/index.js";

test("detects all supported runtime families", () => {
  assert.equal(detectRuntime({ globals: { Bun: {} } }), "bun");
  assert.equal(detectRuntime({ globals: { Deno: {} } }), "deno");
  assert.equal(
    detectRuntime({ globals: { navigator: { userAgent: "workerd/1.0" } } }),
    "workerd",
  );
  assert.equal(
    detectRuntime({ globals: { process: { versions: { node: "26" } } } }),
    "node",
  );
  assert.equal(
    detectRuntime({ globals: { window: {}, document: {} } }),
    "browser",
  );
  assert.equal(detectRuntime({ globals: {} }), "unknown");
});

test("prioritizes Bun and Deno over their Node-compatible globals", () => {
  const process = { versions: { node: "26" } };

  assert.equal(detectRuntime({ globals: { Bun: {}, process } }), "bun");
  assert.equal(detectRuntime({ globals: { Deno: {}, process } }), "deno");
});

test("throws a stable error for an unknown runtime", () => {
  assert.throws(
    () => detectRuntime({ globals: {}, throwOnUnknown: true }),
    (error: unknown) =>
      error instanceof UnsupportedRuntimeError &&
      error.code === "ERR_UNKNOWN_RUNTIME",
  );
});

test("combines runtime and global API capability detection", () => {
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

  assert.equal(capabilities.fileSystem, true);
  assert.equal(capabilities.fetch, true);
  assert.equal(capabilities.webStreams, true);
  assert.equal(capabilities.timers, true);
  assert.equal(capabilities.url, true);
  assert.equal(capabilities.webSocket, false);
  assert.equal(hasRuntimeCapability("fileSystem", capabilities), true);
  assert.equal(Object.isFrozen(capabilities), true);
});

test("normalizes permission failures", () => {
  const cause = Object.assign(new Error("denied"), { name: "NotCapable" });
  const error = normalizeRuntimeError(cause, "environmentVariables", "deno");

  assert.ok(error instanceof PermissionDeniedError);
  assert.equal(error.code, "ERR_PERMISSION_DENIED");
  assert.equal(error.runtime, "deno");
  assert.equal(error.capability, "environmentVariables");
  assert.equal(error.cause, cause);
});

test("creates an adapter describing the current Node.js runtime", () => {
  const adapter = createRuntimeAdapter({ throwOnUnknown: true });

  assert.equal(adapter.name, "node");
  assert.equal(adapter.version, process.versions.node);
  assert.equal(adapter.capabilities.fileSystem, true);
  assert.deepEqual(adapter.argv(), process.argv.slice(2));
  assert.equal(adapter.cwd(), process.cwd());
});

test("reads one environment variable or a copy of the complete environment", () => {
  const adapter = createRuntimeAdapter({ throwOnUnknown: true });
  const variables = adapter.getEnv();

  assert.equal(adapter.getEnv("PATH"), process.env.PATH);
  assert.deepEqual(variables, { ...process.env });
  assert.notEqual(variables, process.env);
});

test("supports cancellable delays and promise deadlines", async () => {
  await sleep(1);
  assert.equal(await withTimeout(Promise.resolve("done"), 10), "done");
  await assert.rejects(withTimeout(sleep(20), 1), TimeoutError);

  const controller = new AbortController();
  controller.abort("cancelled");
  await assert.rejects(sleep(1, controller.signal), OperationAbortedError);
});

test("creates and updates URLs without mutating the input", () => {
  const original = toURL("https://example.com/items?keep=yes");
  const updated = withURLQuery(original, {
    page: 2,
    tag: ["runtime", "web"],
    keep: null,
  });

  assert.equal(original.search, "?keep=yes");
  assert.equal(updated.searchParams.get("page"), "2");
  assert.deepEqual(updated.searchParams.getAll("tag"), ["runtime", "web"]);
  assert.equal(updated.searchParams.has("keep"), false);
});

test("fetches local data URLs and normalizes Fetch errors", async () => {
  assert.equal(await fetchText("data:text/plain,oruntime"), "oruntime");
  assert.deepEqual(
    await fetchJSON<{ compatible: boolean }>(
      "data:application/json,%7B%22compatible%22%3Atrue%7D",
    ),
    { compatible: true },
  );

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    runtimeFetch("data:text/plain,test", { signal: controller.signal }),
    OperationAbortedError,
  );

  const error = new HTTPResponseError(new Response(null, { status: 503 }));
  assert.equal(error.code, "ERR_HTTP_RESPONSE");
  assert.equal(error.response.status, 503);
});
