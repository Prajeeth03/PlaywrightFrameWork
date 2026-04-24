# AutoCare E2E Test Framework

Playwright + TypeScript end-to-end test framework for the [AutoCare Car Booking Service](https://github.com/Prajeeth03/AppForTestingPractice).

---

## Tech Stack

| Tool                                          | Version | Purpose                                           |
| --------------------------------------------- | ------- | ------------------------------------------------- |
| [Playwright](https://playwright.dev/)         | ^1.44.0 | Browser automation and test runner                |
| [TypeScript](https://www.typescriptlang.org/) | ^5.0.0  | Type-safe test authoring                          |
| [Zod](https://zod.dev/)                       | ^4.3.6  | Runtime schema validation for API responses       |
| [Allure](https://allurereport.org/)           | ^3.0.0  | Rich HTML test reports with steps and attachments |
| [ESLint](https://eslint.org/)                 | ^8.0.0  | Linting with Prettier integration                 |
| [Prettier](https://prettier.io/)              | ^3.0.0  | Code formatting                                   |
| [dotenv](https://github.com/motdotla/dotenv)  | ^16.0.0 | Environment variable management                   |

---

## Features

### Page Object Model (POM)

All UI interactions go through page object classes that extend `BasePage`. Selectors are kept private inside each page class and never exposed to tests.

Every `BasePage` action (`click`, `fill`, `navigate`, etc.) accepts an optional `description` parameter. When provided, the action is wrapped in an Allure step, making it visible in the test report.

```typescript
await loginPage.fill(selectors.username, 'admin', 'Enter admin username');
await loginPage.click(selectors.loginBtn, 'Submit login form');
```

### API Client Layer

Each API endpoint has its own dedicated class under `src/api/`. Every class handles exactly one endpoint, with Zod schema validation on both request bodies and response payloads.

```typescript
const { body: users } = await new ListUsersApi(helper).list();
const { body: booking } = await new CreateBookingApi(helper).create({ ... });
```

### UserManager Fixture

A worker-scoped fixture that handles the full lifecycle of test users — login, session management, and cleanup — so tests don't need to manage auth boilerplate.

```typescript
// Get a pre-existing user (from users.json pool)
const { page, contextId } = await userManager.getUserPage('admin');
const { page, contextId } = await userManager.getUserPage('user');

// Provision a fresh user via API (deleted automatically after the test worker finishes)
const { page, contextId } = await userManager.getNewUserPage(
  'user',
  'Optional Name',
);

// Get an API-only context (no browser)
const { request, contextId } = await userManager.getUserAPI('admin');
const { request, contextId } = await userManager.getNewUserAPI('user');

// Explicit logout (optional — cleanup() handles it automatically)
await userManager.logout(contextId);
```

All provisioned users are deleted at the end of the worker via `cleanup()`, which is wired up in the fixture automatically.

### Allure Reporting

The `ApiHelper` logs every HTTP request and response to Allure as nested steps and attachments (cURL command, request JSON, response JSON). Test steps are declared with `test.step()` in specs and `step()` from `allure-js-commons` in page objects.

### Zod Schema Validation

All API response bodies are validated at runtime against Zod schemas. If the app returns an unexpected shape, the test fails immediately at the schema parse step with a clear error, not silently with `undefined` values downstream.

---

## Project Structure

```
src/
  api/
    auth/
      LoginApi.ts           POST /api/auth/login
      LogoutApi.ts          POST /api/auth/logout
      MeApi.ts              GET  /api/auth/me
    bookings/
      BookingSchema.ts      Shared Booking + BookingStatus Zod schemas
      CreateBookingApi.ts   POST /api/bookings
      DeleteBookingApi.ts   DELETE /api/bookings/:id
      GetBookingByIdApi.ts  GET  /api/bookings/:id
      GetBookingHistoryApi.ts GET /api/bookings/history
      ListBookingsApi.ts    GET  /api/bookings
      UpdateBookingApi.ts   PUT  /api/bookings/:id
      UpdateBookingStatusApi.ts PATCH /api/bookings/:id/status
    services/
      ServiceSchema.ts      Shared Service + ServiceCategory Zod schemas
      CreateServiceApi.ts   POST /api/services
      DeleteServiceApi.ts   DELETE /api/services/:id
      GetServiceByIdApi.ts  GET  /api/services/:id
      ListServicesApi.ts    GET  /api/services
      ToggleServiceApi.ts   PATCH /api/services/:id/toggle
      UpdateServiceApi.ts   PUT  /api/services/:id
    users/
      UserSchema.ts         Shared User + UserRole Zod schemas
      CreateUserApi.ts      POST /api/users
      DeleteUserApi.ts      DELETE /api/users/:id
      GetUserByIdApi.ts     GET  /api/users/:id
      ListUsersApi.ts       GET  /api/users
      UpdateUserApi.ts      PUT  /api/users/:id
    index.ts                Barrel export for all API classes and types
  fixtures/
    index.ts                Custom test + expect with userManager fixture
  pages/
    BasePage.ts             Abstract base with Allure-aware action wrappers
    DashboardPage.ts        /dashboard
    LoginPage.ts            /login
    RegisterPage.ts         /admin/register
  users/
    UserManager.ts          Worker-scoped session and user lifecycle manager
    users.json              Hardcoded user pool (admin + standard users)
  utils/
    ApiHelper.ts            HTTP client wrapping APIRequestContext + Allure logging
    helpers.ts              Random data generators and retry utility
tests/
  e2e/
    admin-create-user.spec.ts  Sample: admin creates user, new user logs in
```

---

## Setup

### Prerequisites

- Node.js 18+
- The AutoCare app running locally — see [AppForTestingPractice](https://github.com/Prajeeth03/AppForTestingPractice)

### Install

```bash
npm install
npx playwright install
```

### Environment

Copy `.env.example` to `.env` and set values:

```bash
BASE_URL=http://localhost:3000   # Frontend URL
API_URL=http://localhost:5000    # Backend API URL
```

---

## Running Tests

```bash
# Run all tests (headless)
npm test

# Run with browser visible
npm run test:headed

# Run a single spec file
npx playwright test tests/e2e/admin-create-user.spec.ts

# Run by test name
npx playwright test --grep "Admin creates new user"

# Open interactive UI mode
npm run test:ui

# Debug a specific test
npm run test:debug tests/e2e/admin-create-user.spec.ts

# Generate test code via browser interaction
npm run codegen
```

---

## Reports

```bash
# Serve Allure report from latest results (opens in browser)
npm run allure:serve

# Generate static report then open it
npm run allure:report
```

Allure reports include: test steps, Allure steps from page actions, API call details (cURL, request, response), screenshots on failure, and video on failure.

---

## Code Quality

```bash
# Type check
npm run type-check

# Lint
npm run lint
npm run lint:fix

# Format
npm run format

# Run all checks together
npm run check
```

---

## Adding a New Page

1. Create `src/pages/MyPage.ts` extending `BasePage`.
2. Keep selectors private inside the class.
3. Use `BasePage` action methods — pass a `description` string to any action you want surfaced in the Allure report.

```typescript
import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class MyPage extends BasePage {
  private readonly selectors = {
    submitBtn: '[data-test-id="btn-submit"]',
  };

  constructor(page: Page) {
    super(page);
  }

  async submit(description?: string): Promise<void> {
    await this.click(this.selectors.submitBtn, description);
  }
}
```

## Adding a New API Class

1. Create `src/api/<resource>/MyActionApi.ts`.
2. One class = one endpoint.
3. Define the request body schema inline with Zod.
4. Use the shared `*Schema.ts` for response parsing.
5. Export the class from `src/api/index.ts`.

```typescript
import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { MySchema, type MyType } from './MySchema';

export const MyBodySchema = z.object({ field: z.string().min(1) });
export type MyBody = z.infer<typeof MyBodySchema>;

export class MyActionApi {
  private readonly endpoint = '/api/resource';

  constructor(private readonly api: ApiHelper) {}

  async create(body: MyBody): Promise<ApiResponse<MyType>> {
    const res = await this.api.post(this.endpoint, {
      data: MyBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(`POST ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: MySchema.parse((res.body as { resource: unknown }).resource),
    };
  }
}
```
