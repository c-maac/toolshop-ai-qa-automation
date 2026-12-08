# Generate UI Tests from Approved Test Design

Implement only the approved **UI test scenarios** described in the approved test design document.

Do not create, remove, replace, or reinterpret scenarios. Do not add coverage that is not explicitly approved.

## Scope & Boundaries

- Implement UI tests exclusively under the repository's UI test directory (`tests/e2e/`).

## Implementation Guidelines

- Import `test` and `expect` from `tests/fixtures/base.ts` instead of `@playwright/test`.
- Inject established page fixtures (e.g., `cataloguePage`) directly into test functions rather than calling `page.goto()` or instantiating Page Objects inside `.spec.ts` files.
- Use web-first assertions (`expect(locator).toBeVisible()`, `toHaveText()`, `toHaveCount()`, etc.) and rely on Playwright's built-in auto-waiting. Never use arbitrary `waitForTimeout` calls.
- Validate:
  1. Correct UI state transitions and user journey milestones.
  2. Element visibility, interactivity, and accessible roles/names where required.
  3. Proper error handling, validation messaging, and feedback states in forms.

## Page Object & Fixture Architecture

1. **Check Existing Code First:** Inspect `pages/` and `tests/fixtures/base.ts` before writing tests. Reuse existing Page Object locators and action methods.
2. **Extend Existing POMs When Needed:** If an approved test requires interacting with a new element or action on an existing page (e.g., `pages/catalogue.page.ts`), add the locator and action method to that Page Object following its exact style before calling it in the test spec.
3. **Create New POMs Only for New Pages:** If a scenario navigates to a page without an existing Page Object, create a new POM in `pages/` matching the structure of `pages/catalogue.page.ts` and register it in `tests/fixtures/base.ts`.
4. **Keep Assertions Out of POMs:** Page Objects encapsulate locators and user actions only. Keep all `expect(...)` assertions inside the `.spec.ts` files.
5. **POM Maintenance (Locators & Methods):** If an existing Page Object locator or action method fails or behaves unexpectedly during test implementation or execution, inspect the live UI behavior and fix the locator or interaction logic _only_ inside the Page Object in `pages/`. Never add workaround steps or raw inline locators inside `.spec.ts` files to bypass a broken POM method.

## Locators & Selector Strategy

1. **Prioritize User-Facing Locators:** Use Playwright's built-in accessibility and semantic locators (`getByRole`, `getByLabel`, `getByText`, `getByPlaceholder`, `getByTestId`) in order of preference.
2. **Avoid Fragile Selectors:** Never use brittle CSS path selectors, deep hierarchical XPaths, or volatile auto-generated IDs/class names. Use attribute starts-with patterns (e.g., `[data-test^="product-"]`) when targeting dynamic entity lists.

## Test Data & Dynamic Resolution

- Drive UI flows using dynamic test data and observed UI values (such as reading rendered product names or counts dynamically) rather than hardcoding volatile database IDs, counts, or prices.
- Isolate test state cleanly across tests to prevent cross-test pollution.

## Assertions & Code Quality

- Follow the repository's established Page Object and fixture patterns.
- Write precise, behavior-focused test titles.
- Keep test specs clean, concise, and focused on user-visible outcomes.
