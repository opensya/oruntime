---
title: ORuntime
description: A predictable compatibility layer for modern JavaScript runtimes.
navigation: false
---

# ORuntime

Write code around the capabilities it needs, not around the runtime that executes it.

ORuntime detects the current JavaScript environment and provides a typed,
consistent API for inspecting its capabilities, reading environment variables,
accessing arguments, finding the current working directory, and using portable
primitives for Fetch, timers, and URLs.

Framework-agnostic and built on Web standards, the library lets you share the
same code across Node.js, Bun, Deno, Cloudflare Workers, and browsers without
hiding the important differences between those environments.

::u-page-grid
---
class: gap-3 mt-16
---

::u-page-card
---
title: Get started
description: Install ORuntime, detect your runtime, and use your first adapter.
icon: i-lucide-rocket
to: /getting-started
spotlight: true
class: shadow-lg
ui:
  leading: h-38 flex items-start
---
::

::u-page-card
---
title: Detection and capabilities
description: Learn how runtimes are identified and what each environment supports.
icon: i-lucide-radar
to: /core-concepts/runtime-detection
spotlight: true
class: shadow-lg
ui:
  leading: h-38 flex items-start
---
::

::u-page-card
---
title: Runtime adapter
description: Use a stable interface for runtime-specific information and operations.
icon: i-lucide-plug
to: /core-concepts/runtime-adapter
spotlight: true
class: shadow-lg
ui:
  leading: h-38 flex items-start
---
::

::

## Runtime features

::u-page-grid
---
class: gap-3
---

::u-page-card{title="Detection" description="Identify Node.js, Bun, Deno, workerd, and browsers." icon="i-lucide-scan-search" to="/core-concepts/runtime-detection"}
::

::u-page-card{title="Capabilities" description="Check which APIs are available before using them." icon="i-lucide-list-checks" to="/core-concepts/capabilities"}
::

::u-page-card{title="Environment" description="Read one variable or the complete environment." icon="i-lucide-square-terminal" to="/core-concepts/runtime-adapter"}
::

::u-page-card{title="Fetch" description="Make requests and validate responses consistently." icon="i-lucide-cloud-download" to="/utilities/fetch"}
::

::u-page-card{title="Timers" description="Wait or enforce a deadline with AbortSignal." icon="i-lucide-timer" to="/utilities/timers"}
::

::u-page-card{title="URL" description="Create, resolve, and enrich URLs with portable functions." icon="i-lucide-link" to="/utilities/url"}
::

::

## What the library supports

- ordered runtime detection and runtime versions when available;
- a typed description of the capabilities that are actually present;
- a common interface for environment variables, arguments, and the current directory;
- Fetch utilities with response validation and JSON or text readers;
- abortable timers and explicit timeouts;
- URL creation, resolution, and modification;
- common errors with stable codes and preserved causes;
- extension points for injecting globals in tests.

::callout
---
icon: i-lucide-info
color: neutral
variant: subtle
---
ORuntime does not reimplement file systems, paths, HTTP or WebSocket servers,
cryptography, or encoding. Those responsibilities remain with native APIs and
specialized libraries. See the [project scope](/reference/scope) to understand
these decisions.
::
