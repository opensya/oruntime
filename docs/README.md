# oruntime documentation

This directory contains the official `oruntime` documentation site. It uses [Nuxt](https://nuxt.com), [Nuxt UI](https://ui.nuxt.com), and [Nuxt Content](https://content.nuxt.com).

## Content organization

Markdown pages live in [`content`](./content) and are grouped by topic:

- `1.getting-started`: installation, first use, and supported runtimes;
- `2.core-concepts`: detection, adapter, capabilities, and errors;
- `3.utilities`: Fetch, timers, and URLs;
- `4.guides`: Deno permissions, conditional code, and testing;
- `5.reference`: complete API, scope, and roadmap.

Numeric prefixes control the order of sections and pages. They are not part of public URLs.

## Local development

From the repository root:

```bash
pnpm install
pnpm --filter docs dev
```

The site is then available at `http://localhost:3000`.

## Validation

```bash
pnpm --filter docs typecheck
pnpm --filter docs build
```

The first command checks Nuxt project types. The second builds and prerenders the site to catch invalid links or content.

## Add a page

1. Create a Markdown file in the appropriate section.
2. Give it a numeric prefix matching its position.
3. Add at least `title` and `description` to the frontmatter.
4. Link the page to related topics when this improves navigation.
5. Run the validation commands before publishing.

Documentation must describe only the currently exported API. Planned but unavailable features belong in the roadmap.
