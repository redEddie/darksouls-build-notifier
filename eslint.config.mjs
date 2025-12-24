import tseslint from 'typescript-eslint';
import globals from 'globals';

export default [
  {
    ignores: ["out/", "dist/", "node_modules/"],
  },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.node,
      }
    },
    rules: {
      "@typescript-eslint/naming-convention": ["warn", {
          selector: "import",
          format: ["camelCase", "PascalCase"],
      }],
      curly: "warn",
      eqeqeq: "warn",
      "no-throw-literal": "warn",
      semi: "warn",
    }
  }
];