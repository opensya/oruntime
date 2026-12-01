import type { Runtime } from "./types.js";
import { detectRuntime } from "./detect.js";

/** Capabilities that can be queried without invoking the underlying API. */
export const runtimeCapabilities = [
  "environmentVariables",
  "commandLineArguments",
  "currentWorkingDirectory",
  "fileSystem",
  "subprocess",
  "signals",
  "timers",
  "url",
  "fetch",
  "webSocket",
  "webStreams",
] as const;

/** Name of a capability understood by the runtime adapter. */
export type RuntimeCapability = (typeof runtimeCapabilities)[number];

/** Immutable availability map for every known runtime capability. */
export type RuntimeCapabilities = Readonly<Record<RuntimeCapability, boolean>>;

/** Minimal global APIs inspected during capability detection. */
export interface CapabilityGlobals {
  fetch?: unknown;
  WebSocket?: unknown;
  ReadableStream?: unknown;
  WritableStream?: unknown;
  URL?: unknown;
  AbortController?: unknown;
  setTimeout?: unknown;
  clearTimeout?: unknown;
}

/** Options used to make capability detection deterministic and testable. */
export interface DetectRuntimeCapabilitiesOptions {
  runtime?: Runtime;
  globals?: CapabilityGlobals;
}

/**
 * Detects capabilities from both the runtime family and the APIs that are
 * actually present. The returned map is frozen so it can be shared safely.
 */
export function detectRuntimeCapabilities({
  runtime = detectRuntime(),
  globals = globalThis,
}: DetectRuntimeCapabilitiesOptions = {}): RuntimeCapabilities {
  const serverRuntime =
    runtime === "node" || runtime === "bun" || runtime === "deno";

  return Object.freeze({
    // These capabilities exist on server runtimes, although access may still
    // be restricted by a permission system such as Deno's.
    environmentVariables: serverRuntime,
    commandLineArguments: serverRuntime,
    currentWorkingDirectory: serverRuntime,
    fileSystem: serverRuntime,
    subprocess: serverRuntime,
    signals: serverRuntime,
    // Web-standard APIs are checked directly because their availability can
    // vary between runtime versions and execution contexts.
    timers:
      typeof globals.setTimeout === "function" &&
      typeof globals.clearTimeout === "function",
    url: typeof globals.URL === "function",
    fetch:
      typeof globals.fetch === "function" &&
      typeof globals.AbortController === "function",
    webSocket: typeof globals.WebSocket === "function" || runtime === "workerd",
    webStreams:
      typeof globals.ReadableStream === "function" &&
      typeof globals.WritableStream === "function",
  });
}

/** Checks one capability against a supplied or freshly detected map. */
export function hasRuntimeCapability(
  capability: RuntimeCapability,
  capabilities: RuntimeCapabilities = detectRuntimeCapabilities(),
): boolean {
  return capabilities[capability];
}
