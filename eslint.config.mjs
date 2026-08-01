import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default [
  // Global ignore: a bare `{ ignores: [...] }` object with no other keys
  // applies repo-wide, unlike per-file `ignores` on a config object (which
  // only scopes that object's own rules). Covers generated/build output
  // that isn't meant to be linted to project style:
  //  - .next/**: Next.js build output. Not gitignored *from* the repo root
  //    lint run — `eslint .` has no built-in knowledge of .gitignore paths
  //    the way the old `next lint` runner did, so a local `pnpm build`
  //    (e.g. via the Playwright webServer during `pnpm test:e2e`) leaves
  //    thousands of minified/generated files on disk that `eslint .` will
  //    happily lint. This was the actual source of the vast majority of
  //    errors/warnings seen locally (1126 of 1131 errors, 13703 of 13704
  //    warnings) — not components/ui.
  //  - next-env.d.ts: Next.js's own auto-generated triple-slash-reference
  //    file; never meant to be hand-edited or linted.
  //  - components/ui/**: shadcn-generated components, not hand-written to
  //    this project's lint conventions.
  //  - coverage/, test-results/, playwright-report/, blob-report/: test
  //    tooling output, mirrors .gitignore.
  {
    ignores: [
      "**/.next/**",
      ".next/**",
      "next-env.d.ts",
      "components/ui/**",
      "coverage/**",
      "test-results/**",
      "playwright-report/**",
      "blob-report/**",
      ".claude/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Mock/test doubles commonly need `any` to stand in for complex
    // third-party types (e.g. next/headers' cookies()). Relaxed only for
    // test files, not project source.
    files: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
];