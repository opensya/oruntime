import { detectRuntime } from "./detect.js";
import { detectRuntimeCapabilities } from "./capabilities.js";
import {
  normalizeRuntimeError,
  UnsupportedCapabilityError,
} from "./errors.js";
import type { RuntimeCapabilities } from "./capabilities.js";
import type { Runtime } from "./types.js";

export type { Runtime } from "./types.js";

/**
 * Common runtime operations. Unsupported environments return neutral values
 * for these initial APIs; the capability map lets callers check beforehand.
 */
export interface RuntimeAdapter {
  readonly name: Runtime;
  /** Runtime version when the environment exposes a reliable version string. */
  readonly version: string | undefined;
  readonly capabilities: RuntimeCapabilities;

  /** Returns one environment variable, or a copy of all variables without a key. */
  getEnv(): Record<string, string | undefined>;
  getEnv(key: string): string | undefined;

  cwd(): string | undefined;
  /** Returns user-provided arguments without the executable and script paths. */
  argv(): string[];
}

type RuntimeGlobals = typeof globalThis & {
  Bun?: {
    env: Record<string, string | undefined>;
    version?: string;
  };

  Deno?: {
    version?: {
      deno?: string;
    };
    env: {
      get(key: string): string | undefined;
      toObject(): Record<string, string>;
    };
    cwd(): string;
    args: string[];
  };

  process?: {
    versions?: {
      node?: string;
    };
    env: Record<string, string | undefined>;
    cwd(): string;
    argv: string[];
  };
};

type Environment = Record<string, string | undefined>;

/** Builds the overloaded environment accessor shared by server adapters. */
function createEnvironmentAccessor(
  getOne: (key: string) => string | undefined,
  getAll: () => Environment,
): RuntimeAdapter["getEnv"] {
  function getEnv(): Environment;
  function getEnv(key: string): string | undefined;
  function getEnv(key?: string): string | undefined | Environment {
    return key === undefined ? getAll() : getOne(key);
  }

  return getEnv;
}

/** Environment accessor used where process-level variables do not exist. */
const emptyEnvironmentAccessor: RuntimeAdapter["getEnv"] =
  createEnvironmentAccessor(
    () => undefined,
    () => ({}),
  );

/**
 * Creates an adapter for the current runtime.
 *
 * The adapter reads globals lazily through its methods so environment changes
 * remain visible. Returned collections are copied to prevent accidental
 * mutation of native runtime state.
 */
export function createRuntimeAdapter({
  throwOnUnknown = false,
}: { throwOnUnknown?: boolean } = {}): RuntimeAdapter {
  const globals = globalThis as RuntimeGlobals;
  const name = detectRuntime({ throwOnUnknown });
  const capabilities = detectRuntimeCapabilities({ runtime: name });

  switch (name) {
    case "bun": {
      const bun = globals.Bun;
      const process = globals.process;

      if (!bun || !process) {
        throw new UnsupportedCapabilityError("runtimeAdapter", name);
      }

      return {
        name,
        version: bun.version,
        capabilities,

        getEnv: createEnvironmentAccessor(
          (key) => bun.env[key],
          () => ({ ...bun.env }),
        ),

        cwd: () => process.cwd(),
        argv: () => process.argv.slice(2),
      };
    }

    case "deno": {
      const deno = globals.Deno;

      if (!deno) {
        throw new UnsupportedCapabilityError("runtimeAdapter", name);
      }

      return {
        name,
        version: deno.version?.deno,
        capabilities,

        // Deno guards environment and working-directory access with explicit
        // permissions, so native failures must be normalized at call time.
        getEnv: createEnvironmentAccessor(
          (key) => {
            try {
              return deno.env.get(key);
            } catch (error) {
              throw normalizeRuntimeError(error, "environmentVariables", name);
            }
          },
          () => {
            try {
              return deno.env.toObject();
            } catch (error) {
              throw normalizeRuntimeError(error, "environmentVariables", name);
            }
          },
        ),

        cwd: () => {
          try {
            return deno.cwd();
          } catch (error) {
            throw normalizeRuntimeError(error, "currentWorkingDirectory", name);
          }
        },
        argv: () => [...deno.args],
      };
    }

    case "node": {
      const process = globals.process;

      if (!process) {
        throw new UnsupportedCapabilityError("runtimeAdapter", name);
      }

      return {
        name,
        version: process.versions?.node,
        capabilities,

        getEnv: createEnvironmentAccessor(
          (key) => process.env[key],
          () => ({ ...process.env }),
        ),

        cwd: () => process.cwd(),
        argv: () => process.argv.slice(2),
      };
    }

    case "workerd":
      // Sandboxed runtimes do not expose process-level state. Neutral values
      // preserve the adapter contract while `capabilities` reports the limit.
      return {
        name,
        version: undefined,
        capabilities,

        getEnv: emptyEnvironmentAccessor,

        cwd: () => undefined,
        argv: () => [],
      };

    case "browser":
      return {
        name,
        version: undefined,
        capabilities,

        getEnv: emptyEnvironmentAccessor,

        cwd: () => undefined,
        argv: () => [],
      };

    case "unknown":
      return {
        name,
        version: undefined,
        capabilities,

        getEnv: emptyEnvironmentAccessor,

        cwd: () => undefined,
        argv: () => [],
      };
  }
}
