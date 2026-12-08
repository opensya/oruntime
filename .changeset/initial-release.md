---
"oruntime": patch
---

Introduce oruntime, a lightweight compatibility layer for building portable
TypeScript applications across Node.js, Bun, Deno, workerd, and browsers.

This first public release includes runtime detection, capability inspection,
environment and process adapters, normalized errors, Fetch utilities,
abortable timers, promise timeouts, and immutable URL helpers.
