import { OperationAbortedError, TimeoutError } from "./errors.js";

/** Resolves after a delay and supports cancellation through AbortSignal. */
export function sleep(milliseconds: number, signal?: AbortSignal): Promise<void> {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) {
    throw new RangeError("The delay must be a finite, non-negative number.");
  }

  if (signal?.aborted) {
    return Promise.reject(new OperationAbortedError({ cause: signal.reason }));
  }

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);

    function abort(): void {
      clearTimeout(timeout);
      reject(new OperationAbortedError({ cause: signal?.reason }));
    }

    signal?.addEventListener("abort", abort, { once: true });
  });
}

/** Rejects if a promise does not settle within the supplied duration. */
export function withTimeout<T>(
  promise: PromiseLike<T>,
  milliseconds: number,
): Promise<T> {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) {
    throw new RangeError("The timeout must be a finite, non-negative number.");
  }

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new TimeoutError(milliseconds)),
      milliseconds,
    );

    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timeout);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timeout);
        reject(error);
      },
    );
  });
}

