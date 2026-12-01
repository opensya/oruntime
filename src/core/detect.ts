import { UnsupportedRuntimeError } from "./errors.js";
import type { Runtime } from "./types.js";

/** Minimal global markers used to identify a JavaScript runtime. */
export interface RuntimeDetectionGlobals {
  Bun?: unknown;
  Deno?: unknown;
  navigator?: { userAgent?: string };
  process?: {
    versions?: {
      node?: string;
    };
  };
  window?: unknown;
  document?: unknown;
}

/** Options for runtime detection. Custom globals are primarily useful in tests. */
export interface DetectRuntimeOptions {
  throwOnUnknown?: boolean;
  globals?: RuntimeDetectionGlobals;
}

/**
 * Detects the current JavaScript runtime without accessing privileged APIs.
 * Returns `unknown` unless `throwOnUnknown` requests a strict failure.
 */
export function detectRuntime({
  throwOnUnknown = false,
  globals = globalThis,
}: DetectRuntimeOptions = {}): Runtime {
  const g = globals;

  // Bun also exposes Node.js-compatible APIs.
  if (typeof g.Bun !== "undefined") {
    return "bun";
  }

  // Deno exposes its own global runtime API.
  if (typeof g.Deno !== "undefined") {
    return "deno";
  }

  // Detect Cloudflare Workers before Node.js because compatibility modes may
  // expose some Node-like globals. User-agent formats vary across deployments.
  if (
    typeof g.navigator?.userAgent === "string" &&
    /Cloudflare-Workers|workerd/i.test(g.navigator.userAgent)
  ) {
    return "workerd";
  }

  // A version marker is safer than checking for `process` alone because build
  // tools and browser polyfills may expose a partial process object.
  if (typeof g.process?.versions?.node === "string") {
    return "node";
  }

  // Requiring both globals avoids treating Web Workers as browser windows.
  if (typeof g.window !== "undefined" && typeof g.document !== "undefined") {
    return "browser";
  }

  if (throwOnUnknown) {
    throw new UnsupportedRuntimeError();
  }

  return "unknown";
}
