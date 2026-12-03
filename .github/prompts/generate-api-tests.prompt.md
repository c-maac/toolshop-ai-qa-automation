# Generate API Tests from Approved Test Design

Implement only the approved **API test scenarios** described in the approved test design document.

Do not create, remove, replace, or reinterpret scenarios. Do not add coverage that is not explicitly approved.

## Scope & Boundaries

- Implement API tests exclusively under the repository's API test directory (`tests/api/` or equivalent conventions).

## Implementation Guidelines

- Use Playwright Test and the `request` fixture (`request.get`, `request.post`, etc.).
- Validate:
  1. The expected HTTP status code.
  2. The response schema structure or data types on success (`200 OK`) contracts.
  3. Key response fields and behavioral results required by the approved expected conditions.
  4. Clean error resilience and unauthenticated security rejections (`401`, `404`, `422`, `405`) without exposing backend stack traces.

## Standardized Schema & Structure Assertions (200 OK)

When an approved scenario requires a structure or schema check on a `200 OK` response:

1. **Check Existing Code:** Inspect `src/api-types.ts` and `src/schema-helpers.ts` first. Reuse existing TypeScript interfaces and validation helpers, maintaining complete consistency with the established code structure and harness.
2. **Create When Missing:** If an interface or helper does not exist:
   - Add the TypeScript interface to `src/api-types.ts` using the exact object name from Swagger (or a logical domain name like `ProductImage` if unnamed).
   - Implement the corresponding validation helper in `src/schema-helpers.ts`.
3. **Delegate Contract Validation to Helpers:** Test specs (`.spec.ts`) must remain clean and readable. Never write inline loops, manual `typeof` checks, or raw primitive assertions for response fields directly in the test file. Instead, delegate all structural contract validation to the reusable schema helper (e.g., `assertPaginatedProductResponse(body)`).
4. **Strict Separation of Concerns:**
   - **Contract & Shape Validation (`src/schema-helpers.ts`):** Encapsulates all structural checks. It recursively verifies that top-level properties and all inner fields of nested objects exist and match their declared data types. It must _never_ perform hardcoded value checks or full-object deep snapshots (`toEqual`).
   - **Business-Specific / Query Value Assertions (`.spec.ts`):** Hardcoded value checks (such as `expect(body.current_page).toBe(1)`) are _only_ permitted inside the test spec when the specific test scenario is explicitly validating query parameter behavior, default filters, or precise business logic—completely separate from general contract validation.

## Test Data & Dynamic Resolution

- Use dynamically discovered identifiers from live list endpoints (`GET /products`, `/categories`, `/brands`) during test execution setup. Do not hardcode volatile IDs, counts, or prices.

## Assertions & Code Quality

- Follow the repository's existing API-client patterns and code style.
- Write precise assertions that fail when the specific target behavior is broken.
- Use clear, behavior-focused test titles.
