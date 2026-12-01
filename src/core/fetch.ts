import { detectRuntime } from "./detect.js";
import {
  OperationAbortedError,
  RuntimeError,
  RuntimeOperationError,
  TimeoutError,
  UnsupportedCapabilityError,
} from "./errors.js";

export interface RuntimeFetchOptions extends RequestInit {
  /** Maximum request duration in milliseconds. No timeout is used by default. */
  timeout?: number;
}

/** Error returned when an HTTP response is received with a non-success status. */
export class HTTPResponseError extends RuntimeError {
  readonly response: Response;

  constructor(response: Response) {
    super(
      `HTTP request failed with status ${response.status} ${response.statusText}.`,
      "ERR_HTTP_RESPONSE",
      { runtime: detectRuntime(), capability: "fetch" },
    );
    this.response = response;
  }
}

/** Performs a Fetch request with normalized timeout and cancellation errors. */
export async function runtimeFetch(
  input: RequestInfo | URL,
  { timeout, signal, ...init }: RuntimeFetchOptions = {},
): Promise<Response> {
  if (typeof globalThis.fetch !== "function") {
    throw new UnsupportedCapabilityError("fetch", detectRuntime());
  }
  if (timeout !== undefined && (!Number.isFinite(timeout) || timeout < 0)) {
    throw new RangeError("The timeout must be a finite, non-negative number.");
  }
  if (signal?.aborted) {
    throw new OperationAbortedError({ cause: signal.reason });
  }

  const controller = new AbortController();
  let timedOut = false;
  const abort = (): void => controller.abort(signal?.reason);
  signal?.addEventListener("abort", abort, { once: true });
  const timer =
    timeout === undefined
      ? undefined
      : setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeout);

  try {
    return await globalThis.fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (timedOut) throw new TimeoutError(timeout!, { cause: error });
    if (signal?.aborted) {
      throw new OperationAbortedError({ cause: signal.reason ?? error });
    }
    throw new RuntimeOperationError("fetch", detectRuntime(), { cause: error });
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

/** Fetches a response and throws HTTPResponseError for non-2xx statuses. */
export async function fetchResponse(
  input: RequestInfo | URL,
  options?: RuntimeFetchOptions,
): Promise<Response> {
  const response = await runtimeFetch(input, options);
  if (!response.ok) throw new HTTPResponseError(response);
  return response;
}

/** Fetches and decodes a successful response body as JSON. */
export async function fetchJSON<T = unknown>(
  input: RequestInfo | URL,
  options?: RuntimeFetchOptions,
): Promise<T> {
  const response = await fetchResponse(input, options);
  return (await response.json()) as T;
}

/** Fetches and decodes a successful response body as text. */
export async function fetchText(
  input: RequestInfo | URL,
  options?: RuntimeFetchOptions,
): Promise<string> {
  return (await fetchResponse(input, options)).text();
}

