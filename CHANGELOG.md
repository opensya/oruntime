# oruntime

## 0.27.0

### Minor Changes

- 2c70ff4: Migrate the package build pipeline from TypeScript to tsdown.
  
  Publish optimized ESM and CommonJS outputs with their corresponding TypeScript declarations to improve compatibility across module systems.

## 0.26.1

### Patch Changes

- f5b4026: Introduce oruntime, a lightweight compatibility layer for building portable
  TypeScript applications across Node.js, Bun, Deno, workerd, and browsers.
  
  This first public release includes runtime detection, capability inspection,
  environment and process adapters, normalized errors, Fetch utilities,
  abortable timers, promise timeouts, and immutable URL helpers.
