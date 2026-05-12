import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Allow @ts-ignore comments for complex third-party type issues
      "@typescript-eslint/ban-ts-comment": "warn",
      // Allow any in certain cases (API responses, Supabase returns)
      "@typescript-eslint/no-explicit-any": "warn",
      // Unused vars are warnings, not errors during development
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
];

export default eslintConfig;
