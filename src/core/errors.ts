import type { Runtime } from "./types.js";

/** Stable error codes that callers can handle across all runtimes. */
export type RuntimeErrorCode =
  | "ERR_UNKNOWN_RUNTIME"
  | "ERR_UNSUPPORTED_CAPABILITY"
  | "ERR_PERMISSION_DENIED"
  | "ERR_RUNTIME_OPERATION"
  | "ERR_TIMEOUT"
  | "ERR_OPERATION_ABORTED"
  | "ERR_HTTP_RESPONSE";

/** Additional context attached to a runtime error. */
export interface RuntimeErrorOptions extends ErrorOptions {
  runtime?: Runtime;
  capability?: string;
}

/** Base class for every normalized error emitted by oruntime. */
export class RuntimeError extends Error {
  readonly code: RuntimeErrorCode;
  readonly runtime?: Runtime;
  readonly capability?: string;

  constructor(
    message: string,
    code: RuntimeErrorCode,
    options: RuntimeErrorOptions = {},
  ) {
    super(message, { cause: options.cause });
    this.name = new.target.name;
    this.code = code;
    this.runtime = options.runtime;
    this.capability = options.capability;
  }
}

/** Raised when the current JavaScript runtime cannot be identified. */
export class UnsupportedRuntimeError extends RuntimeError {
  constructor(options: RuntimeErrorOptions = {}) {
    super(
      "Unsupported runtime: unable to detect the current JavaScript environment.",
      "ERR_UNKNOWN_RUNTIME",
      { ...options, runtime: "unknown" },
    );
  }
}

/** Raised when a runtime cannot provide a requested capability. */
export class UnsupportedCapabilityError extends RuntimeError {
  constructor(capability: string, runtime: Runtime, options: ErrorOptions = {}) {
    super(
      `Capability "${capability}" is not supported by the ${runtime} runtime.`,
      "ERR_UNSUPPORTED_CAPABILITY",
      { ...options, runtime, capability },
    );
  }
}

/** Raised when the runtime exposes a capability but denies access to it. */
export class PermissionDeniedError extends RuntimeError {
  constructor(
    capability: string,
    runtime: Runtime,
    options: ErrorOptions = {},
  ) {
    super(
      `Permission denied for capability "${capability}" in the ${runtime} runtime.`,
      "ERR_PERMISSION_DENIED",
      { ...options, runtime, capability },
    );
  }
}

/** Raised when a supported runtime operation fails for a non-permission reason. */
export class RuntimeOperationError extends RuntimeError {
  constructor(
    capability: string,
    runtime: Runtime,
    options: ErrorOptions = {},
  ) {
    super(
      `The ${runtime} runtime failed while using capability "${capability}".`,
      "ERR_RUNTIME_OPERATION",
      { ...options, runtime, capability },
    );
  }
}

/** Raised when an operation does not complete before its deadline. */
export class TimeoutError extends RuntimeError {
  readonly timeout: number;

  constructor(timeout: number, options: ErrorOptions = {}) {
    super(`Operation timed out after ${timeout} ms.`, "ERR_TIMEOUT", options);
    this.timeout = timeout;
  }
}

/** Raised when an operation is cancelled through an AbortSignal. */
export class OperationAbortedError extends RuntimeError {
  constructor(options: ErrorOptions = {}) {
    super("Operation was aborted.", "ERR_OPERATION_ABORTED", options);
  }
}

function isPermissionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const candidate = error as Error & { code?: unknown };

  // Deno uses error names while Node.js and Bun commonly expose POSIX codes.
  return (
    error.name === "NotCapable" ||
    error.name === "PermissionDenied" ||
    candidate.code === "EACCES" ||
    candidate.code === "EPERM"
  );
}

/**
 * Converts a runtime-specific failure into a stable oruntime error.
 * Existing RuntimeError instances are returned unchanged to preserve context.
 */
export function normalizeRuntimeError(
  error: unknown,
  capability: string,
  runtime: Runtime,
): RuntimeError {
  if (error instanceof RuntimeError) return error;

  const options = { cause: error };
  if (isPermissionError(error)) {
    return new PermissionDeniedError(capability, runtime, options);
  }
  return new RuntimeOperationError(capability, runtime, options);
}
