// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    "@nuxt/eslint",
    "@nuxt/image",
    "@nuxt/ui",
    "@nuxt/content",
    "nuxt-og-image",
    "nuxt-llms",
    "nuxt-agent-discovery",
    "@nuxtjs/mcp-toolkit",
  ],

  devtools: {
    enabled: true,
  },

  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title:
        "ORuntime — Small runtime compatibility primitives for modern JavaScript runtimes.",
      script: [
        {
          src: "https://analytics.runablejs.com/script.js",
          "data-website-id": "613d412f-d975-42a7-82a7-8fefddea90de",
        },
        {
          src: "https://analytics.runablejs.com/recorder.js",
          "data-website-id": "613d412f-d975-42a7-82a7-8fefddea90de",
        },
      ],

      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ic" }],
    },
  },

  css: ["~/assets/css/main.css"],

  content: {
    build: {
      markdown: {
        toc: {
          searchDepth: 1,
        },
      },
    },
    experimental: {
      sqliteConnector: "native",
    },
  },

  ui: {
    eslint: {
      ignore: ["^stars$", "^star-layer$", "^star$"],
      rules: {
        "no-unknown-classes": "error",
        "no-conflicting-classes": "error",
        "no-palette-colors": "error",
      },
    },
  },

  experimental: {
    asyncContext: true,
  },

  compatibilityDate: "2026-06-30",

  eslint: {
    config: {
      stylistic: {
        commaDangle: "never",
        braceStyle: "1tbs",
      },
    },
  },

  llms: {
    domain: "http://localhost:3000",
    title: "oruntime",
    description: "Compatibility primitives for modern JavaScript runtimes.",
    full: {
      title: "oruntime - Complete documentation",
      description: "Complete documentation for the oruntime library.",
    },
    sections: [
      {
        title: "Getting started",
        contentCollection: "docs",
        contentFilters: [
          { field: "path", operator: "LIKE", value: "/getting-started%" },
        ],
      },
      {
        title: "Core concepts",
        contentCollection: "docs",
        contentFilters: [
          { field: "path", operator: "LIKE", value: "/core-concepts%" },
        ],
      },
      {
        title: "Utilities",
        contentCollection: "docs",
        contentFilters: [
          { field: "path", operator: "LIKE", value: "/utilities%" },
        ],
      },
      {
        title: "Guides",
        contentCollection: "docs",
        contentFilters: [
          { field: "path", operator: "LIKE", value: "/guides%" },
        ],
      },
      {
        title: "Reference",
        contentCollection: "docs",
        contentFilters: [
          { field: "path", operator: "LIKE", value: "/reference%" },
        ],
      },
    ],
  },

  mcp: {
    name: "oruntime documentation",
  },

  ogImage: {
    zeroRuntime: true,
  },

  prerender: {
    routes: ["/"],
    crawlLinks: true,
  },
});
