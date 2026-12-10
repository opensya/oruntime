import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/core/index.ts"],
  dts: { generator: "oxc" },

  tsconfig: "./tsconfig.build.json",

  exports: true,
  minify: true,
  clean: true,

  format: {
    esm: { outDir: "dist/esm" },
    cjs: { outDir: "dist/cjs" },
  },

  outExtensions: ({ format }) => ({
    js: format === "es" ? ".js" : ".cjs",
  }),
});
