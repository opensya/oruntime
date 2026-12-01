// @ts-check
import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt({
  rules: {
    "@stylistic/comma-dangle": "off",
    "@stylistic/quote-props": "off",
    "@stylistic/semi": "off",
    "@stylistic/quotes": "off",
    "@stylistic/member-delimiter-style": "off",
    "@stylistic/arrow-parens": "off",

    "vue/max-attributes-per-line": "off",
    "vue/comma-dangle": "off",

    "better-tailwindcss/no-unknown-classes": "off",
    "better-tailwindcss/no-restricted-classes": "off",
  },
});
