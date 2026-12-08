# ORuntime

Small runtime compatibility primitives for JavaScript applications that run on
Node.js, Bun, Deno, Cloudflare Workers, or in a browser.

`ORuntime` detects the current runtime, describes the APIs that are actually
available, and provides a small common interface for environment variables,
command-line arguments, the current working directory, timers, URLs, and
Fetch.

It intentionally does not replace specialized libraries for HTTP servers,
WebSocket servers, routing, storage, or framework integration.

## Installation

```sh
pnpm add oruntime
```

The package is ESM-only.

## Runtime support

| Runtime | Detection | Runtime adapter |
| --- | --- | --- |
| Node.js | Yes | Yes |
| Bun | Yes | Yes |
| Deno | Yes | Yes |
| Cloudflare Workers | Yes | Limited |
| Browser | Yes | Limited |
| Unknown environment | Fallback | Limited |

In Workers, browsers, and unknown environments, process-level adapter methods
return neutral values. Check `capabilities` before relying on an API.

## Runtime detection

```ts
import { detectRuntime } from "oruntime";

const runtime = detectRuntime();
// "node" | "bun" | "deno" | "workerd" | "browser" | "unknown"
```

By default, an unidentified environment returns `unknown`. Strict detection
throws `UnsupportedRuntimeError` instead:

```ts
const runtime = detectRuntime({ throwOnUnknown: true });
```

## Runtime adapter

```ts
import { createRuntimeAdapter } from "oruntime";

const runtime = createRuntimeAdapter({ throwOnUnknown: true });

console.log(runtime.name);
console.log(runtime.version);
console.log(runtime.cwd());
console.log(runtime.argv());
```

`argv()` returns only user-provided arguments. Under Node.js and Bun, the
executable and script paths are removed to match the semantics of `Deno.args`.

### Environment variables

Use the same method to read one variable or a copy of the complete environment:

```ts
const nodeEnvironment = runtime.getEnv("NODE_ENV");
const environment = runtime.getEnv();
```

Deno may require environment and current-working-directory permissions. Native
permission failures are converted to stable `PermissionDeniedError` instances.

## Capability detection

Every adapter contains an immutable capability map:

```ts
const runtime = createRuntimeAdapter();

if (runtime.capabilities.fetch) {
  // Fetch and AbortController are available.
}

if (runtime.capabilities.fileSystem) {
  // A server file system is expected to be available.
}
```

Capabilities can also be detected without creating an adapter:

```ts
import {
  detectRuntimeCapabilities,
  hasRuntimeCapability,
} from "oruntime";

const capabilities = detectRuntimeCapabilities();
const supportsStreams = hasRuntimeCapability("webStreams", capabilities);
```

Currently recognized capabilities are:

- `environmentVariables`
- `commandLineArguments`
- `currentWorkingDirectory`
- `fileSystem`
- `subprocess`
- `signals`
- `timers`
- `url`
- `fetch`
- `webSocket`
- `webStreams`

Capability detection reports API availability. It does not guarantee that a
permission system will allow a particular operation.

## Fetch

`runtimeFetch()` uses the global Fetch implementation and adds consistent
timeouts and cancellation errors:

```ts
import { runtimeFetch } from "oruntime";

const response = await runtimeFetch("https://example.com/api", {
  timeout: 5_000,
});
```

Convenience functions reject non-successful HTTP responses with
`HTTPResponseError`:

```ts
import { fetchJSON, fetchResponse, fetchText } from "oruntime";

const user = await fetchJSON<{ id: string }>(
  "https://example.com/api/user",
  { timeout: 5_000 },
);

const page = await fetchText("https://example.com");
const response = await fetchResponse("https://example.com/file");
```

An external `AbortSignal` can be passed through the standard `signal` option.

## Timers

```ts
import { sleep, withTimeout } from "oruntime";

await sleep(250);

const result = await withTimeout(loadData(), 5_000);
```

`sleep()` accepts an optional `AbortSignal`. Cancellation produces an
`OperationAbortedError`, while expired deadlines produce a `TimeoutError`.

## URL utilities

URL helpers always return a new `URL` and do not mutate the input:

```ts
import { resolveURL, toURL, withURLQuery } from "oruntime";

const base = toURL("https://example.com/api/");
const endpoint = resolveURL(base, "users");
const url = withURLQuery(endpoint, {
  page: 2,
  tag: ["runtime", "javascript"],
  unused: null,
});
```

`null` and `undefined` remove a query parameter. Arrays create repeated query
parameters.

## Errors

All normalized errors extend `RuntimeError` and include a stable `code`.

```ts
import { RuntimeError, runtimeFetch } from "oruntime";

try {
  await runtimeFetch("https://example.com", { timeout: 1 });
} catch (error) {
  if (error instanceof RuntimeError) {
    console.error(error.code, error.runtime, error.capability);
  }
}
```

Exported errors include:

- `UnsupportedRuntimeError`
- `UnsupportedCapabilityError`
- `PermissionDeniedError`
- `RuntimeOperationError`
- `TimeoutError`
- `OperationAbortedError`
- `HTTPResponseError`

`normalizeRuntimeError()` is available for integrations that need to convert a
runtime-specific failure into the common error model.

## Design principles

- Prefer existing Web standards and Node-compatible APIs.
- Detect actual capabilities instead of relying only on a runtime name.
- Keep the universal core separate from server-only entry points.
- Do not duplicate mature server, storage, or framework ecosystems.
- Preserve native namespaces when a wrapper would only increase maintenance.

See [COMPATIBILITY.md](./COMPATIBILITY.md) for the compatibility roadmap and
the intentionally deferred areas.

## Development

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

## License

[MIT](./LICENSE)
