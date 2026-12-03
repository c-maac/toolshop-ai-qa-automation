# Testing instructions

## Test framework

Use `@playwright/test` for all automated tests.

## Test directory structure

Place Playwright test files under `tests/`.

Use the following structure:

- Place E2E UI tests under `tests/e2e/`.
- Place API tests under `tests/api/`.

Do not place test files outside `tests/` unless an approved project decision
explicitly requires it.

## Test independence

Tests must be independent and repeatable.

A test must not depend on:

- Another test running first.
- A specific execution order.
- State created by a previous test.
- A specific browser session or shared application state.

Each test must arrange the state it needs or ask the user how to obtain it.

## Test naming

Use descriptive, feature-based test file names.

Use `*.spec.ts` for Playwright test files.

Use `test.describe()` to group related tests by feature or user area.

Use behavior-focused test titles that describe the expected user or system
outcome.

Avoid implementation-specific terminology in test titles.

## Locators

Follow Playwright locator best practices.

Prefer locators that reflect the user-visible interface and accessibility
tree:

1. Use role-based locators when appropriate, such as `getByRole()`.
2. Use labels and accessible names when appropriate, such as `getByLabel()`.
3. Use placeholder text when appropriate, such as `getByPlaceholder()`.
4. Use text locators when appropriate, such as `getByText()`.
5. Use test IDs when the application provides stable, meaningful test IDs.

Avoid relying on implementation details that are likely to change, such as
internal class names, generated CSS selectors, or DOM structure.

Use strict mode.

Do not use non-strict locators or bypass strict-mode failures without an
approved reason.

When a stable locator is unclear, inspect the application or ask the user
before choosing a locator.

## Assertions

Use Playwright web-first assertions.

Use `await expect(locator)` assertions for UI state.

Use assertions that verify user-visible outcomes and important business
behavior.

Do not use assertions that depend only on implementation details.

Do not weaken, remove, or bypass assertions to make a test pass.

When expected behavior is unclear, ask the user before writing or changing an
assertion.

## Waits and timing

Follow Playwright auto-waiting and web-first assertion best practices.

Do not use arbitrary waits, such as `waitForTimeout()`, to make a test pass.

Do not add a wait unless it is necessary for a documented, non-deterministic
condition.

If a test appears to require an arbitrary wait, write the test using the best
available Playwright approach and notify the user that the wait strategy needs
review.

Do not use a wait to hide a test-design, selector, timing, or application
issue.

## Shared test infrastructure

Copilot may create shared helpers, fixtures, page objects, and API clients
when they improve test maintainability, readability, or reuse.

Do not prescribe a specific shared-test-infrastructure structure in this file.

Use Playwright and testing best practices when creating shared test
infrastructure.

Keep shared test infrastructure focused, maintainable, and aligned with the
tests that use it.

Do not create shared test infrastructure speculatively or without a clear
connection to the tests being created or updated.

## UI and API test coverage

Use UI E2E tests for important user journeys and behavior that must be
verified through the browser.

Keep the number of UI E2E tests focused on critical, high-value user journeys.

Do not use UI E2E tests to cover every input variation, filter combination,
sorting rule, or API response case.

Use API tests to validate endpoint behavior, request handling, response
schemas, key fields, business rules, error handling, and edge cases.

Use API tests to cover variations and combinations that would be inefficient
or unnecessarily repetitive as UI E2E tests.

Keep UI E2E tests focused on browser-visible outcomes unless an approved test
scope explicitly specifies API-assisted setup or verification.

Avoid duplicating the same scenario at both the UI and API layers unless the
approved test scope requires it.

When it is unclear whether a scenario belongs in a UI E2E test or an API test,
ask the user.

## API tests

Use Playwright Test for API tests.

Use the Playwright `request` fixture to send API requests.

Use the API documentation as the source of truth for endpoint paths, request
schemas, response schemas, status codes, and authentication requirements.

Do not infer endpoint behavior without checking the documentation or verifying
observed behavior.

Validate:

- The expected HTTP status code.
- The response schema, including required fields and data types.
- Key response fields relevant to the scenario.
- The business outcome when the API is expected to change or enforce state.

A business outcome is the real-world result the API is expected to produce,
such as a cart containing the requested product, an order being created, or
an invalid request being rejected.

Do not duplicate full UI journeys in API tests unless the approved test scope
requires it.

When the expected business outcome is unclear, ask the user before writing or
changing an assertion.

## Test quality

Do not change test expectations merely to make a failing test pass.

Do not weaken, remove, or bypass assertions to make a test pass.

Do not skip tests, mark tests as `test.fixme`, or disable tests without
explicit user approval.

When a test fails, investigate the cause before changing the test.

Do not treat a passing test as proof that the requested work is complete.

## Test data and cleanup

Use existing shared application data for read-only operations when it is
appropriate for the test.

Do not create, modify, or delete shared reference data, such as products,
brands, or categories, unless the approved test scope explicitly requires it.

When a test needs to create, update, or delete mutable application state,
create the data or state it needs for that test.

Do not rely on data or state created by another test.

Each test must arrange the data and state it needs.

Use only synthetic, clearly fictional test data.

Do not use real personal information, real payment data, production
credentials, private keys, API keys, tokens, or other secrets.

Clean up mutable state created by a test when the application provides a safe
and appropriate way to do so.

Use a test-scoped Playwright fixture when a test creates data or state that
must be cleaned up after the test.

Perform cleanup in fixture teardown after the test completes.

Do not delete shared reference data.

Do not delete data that may be used by other users or tests unless the user
explicitly approves it.

If cleanup is not supported, unsafe, or unclear, leave the data in place and
notify the user.

Design tests to run independently and safely in parallel.

Do not share mutable data between tests.

Do not rely on execution order.

Do not rely on state created by another test.
