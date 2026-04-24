# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies (required after clone)
npm install
npx playwright install

# Run all tests (headless, all browsers)
npm test

# Run tests for a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run a single test file
npx playwright test tests/e2e/login.spec.ts

# Run a single test by name
npx playwright test --grep "should login with valid credentials"

# Run with browser visible
npm run test:headed

# Open interactive UI mode
npm run test:ui

# Debug a specific test
npm run test:debug tests/e2e/login.spec.ts

# View HTML report after a run
npm run report

# Type checking
npm run type-check

# Lint
npm run lint
npm run lint:fix

# Format all files with Prettier
npm run format

# Run type-check + lint + format check together
npm run check

# Generate test code via browser interaction
npm run codegen
```

## Architecture

This is a **Playwright + TypeScript** end-to-end test framework using the **Page Object Model (POM)** pattern.

### Layer structure

```
src/
  pages/      — Page Object classes (one per page/feature area)
  fixtures/   — Custom Playwright test fixtures that inject page objects
  utils/      — Shared helpers (random data generators, retry wrapper, etc.)
  data/       — Static test data and environment-driven constants
tests/
  e2e/        — Test specs; import from src/fixtures, not directly from @playwright/test
```

### Key patterns

**Page Objects** extend `BasePage` (`src/pages/BasePage.ts`), which wraps common Playwright actions (`click`, `fill`, `getText`, `isVisible`). Selectors are kept as private `selectors` objects inside each page class and are never exposed to tests.

**Fixtures** (`src/fixtures/index.ts`) re-export a custom `test` and `expect` that include page object instances. All spec files must import from `../../src/fixtures` (not directly from `@playwright/test`) to get typed page objects injected automatically.

**Test data** lives in `src/data/testData.ts` and reads credentials from `.env` at runtime via the `process.env` fallback pattern. Copy `.env.example` → `.env` and set real values before running.

**Config** (`playwright.config.ts`) sets `baseURL` from `BASE_URL` env var, enables HTML + list reporters, and configures trace/screenshot/video capture on failure. Projects cover Chromium, Firefox, WebKit, and Mobile Chrome.

### Adding a new page

1. Create `src/pages/MyPage.ts` extending `BasePage`.
2. Add a fixture entry in `src/fixtures/index.ts` (`myPage: async ({ page }, use) => ...`).
3. Add `myPage` to the `PageFixtures` type in the same file.
4. Import `{ test, expect }` from `../../src/fixtures` in your spec.

### Code quality

**Prettier** (`.prettierrc`) enforces single quotes, 100-char print width, trailing commas. VS Code format-on-save is configured in `.vscode/settings.json` — install the `esbenp.prettier-vscode` extension.

**ESLint** (`.eslintrc.json`) extends `plugin:prettier/recommended`, so Prettier violations are reported as ESLint errors. Run `npm run lint:fix` to auto-fix both.

**Claude Code hook** (`.claude/settings.json`) runs `type-check` then `lint` automatically after every `.ts` file edit within this session. Requires `node_modules` to be installed.

### Environment variables

| Variable        | Purpose                              | Default                 |
| --------------- | ------------------------------------ | ----------------------- |
| `BASE_URL`      | Root URL for all navigation          | `http://localhost:3000` |
| `TEST_USERNAME` | Credential for `TestUsers.validUser` | `testuser`              |
| `TEST_PASSWORD` | Credential for `TestUsers.validUser` | `testpassword`          |
