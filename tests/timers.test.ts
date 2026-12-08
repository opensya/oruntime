import { afterEach, describe, expect, it, vi } from "vitest";

import {
  OperationAbortedError,
  sleep,
  TimeoutError,
  withTimeout,
} from "../src/core/index.js";

describe("timer utilities", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects the invalid duration %s",
    (duration) => {
      expect(() => sleep(duration)).toThrow(RangeError);
      expect(() => withTimeout(Promise.resolve(), duration)).toThrow(
        RangeError,
      );
    },
  );

  it("resolves sleep after the requested duration", async () => {
    vi.useFakeTimers();
    const waiting = sleep(100);
    const resolved = vi.fn();
    void waiting.then(resolved);

    await vi.advanceTimersByTimeAsync(99);
    expect(resolved).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await expect(waiting).resolves.toBeUndefined();
  });

  it("rejects sleep when its signal is aborted", async () => {
    const controller = new AbortController();
    controller.abort("cancelled");

    await expect(sleep(1, controller.signal)).rejects.toMatchObject({
      code: "ERR_OPERATION_ABORTED",
      cause: "cancelled",
    });
    await expect(sleep(1, controller.signal)).rejects.toBeInstanceOf(
      OperationAbortedError,
    );
  });

  it("forwards a promise result and its original rejection", async () => {
    const failure = new Error("failure");

    await expect(withTimeout(Promise.resolve("done"), 10)).resolves.toBe(
      "done",
    );
    await expect(withTimeout(Promise.reject(failure), 10)).rejects.toBe(
      failure,
    );
  });

  it("rejects with TimeoutError after the deadline", async () => {
    vi.useFakeTimers();
    const result = withTimeout(new Promise(() => {}), 100);

    const assertion = expect(result).rejects.toMatchObject({
      code: "ERR_TIMEOUT",
      timeout: 100,
    });
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
    await expect(result).rejects.toBeInstanceOf(TimeoutError);
  });
});
