import globals from "globals";
import pluginJs from "@eslint/js";
import eslintPluginJest from "eslint-plugin-jest";

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,  // Add Jest globals
        canvas: "readonly",
        Howl: "readonly",
      },
    },
  },
  pluginJs.configs.recommended, // Add the recommended JS config directly
  {
    plugins: {
      jest: eslintPluginJest,  // Add the Jest plugin in object format
    },
    // Instead of "extends", directly add the Jest recommended config
    rules: {
      ...eslintPluginJest.configs.recommended.rules,
    },
  },
];
