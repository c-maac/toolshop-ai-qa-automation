# Generate tests from approved test design

Implement the automated tests described in the approved test design document.

Do not create, remove, replace, or reinterpret scenarios. Do not add coverage
that is not explicitly approved in the test design document.

## Inputs

The user will provide:

- The path to the approved test design document.
- The target output location, if it is not already specified by repository
  conventions.

Read the approved test design document before writing any test code.

Read the repository instructions and relevant testing instructions before
writing any test code.

## Responsibilities

Implement only the approved scenarios.

For each approved scenario:

- Use the test type specified in the test design document.
- Implement the user action or API request intent.
- Validate the broad expected condition using precise, testable assertions.
- Use the specified test-data approach.
- Keep UI and API coverage distinct according to the test design document.

Do not duplicate the same user journey at both the UI and API levels unless the
test design document explicitly requires it.

## UI E2E tests

Implement UI E2E tests under the repository's E2E UI test directory.

Use Playwright Test and the browser automation tools available in the
environment.

Start from page objects where appropriate.

Use stable, user-visible locators where possible. Prefer accessible names,
roles, labels, and text over brittle CSS selectors.

Do not rely on implementation details that are not necessary to verify the
approved user journey.

Keep UI tests focused on important user journeys. Do not turn every API
scenario into a UI test.

## API tests

Implement API tests under the repository's API test directory.

Use Playwright Test and the `request` fixture.

Validate:

- The expected HTTP status code.
- The response schema or structure when appropriate.
- Key response fields required by the approved expected condition.
- The behavioral result required by the approved expected condition.

Use the API documentation and observed API behavior as sources of truth.

Do not make unsupported assumptions about request parameters, response fields,
status codes, pagination, sorting, filtering, or error behavior.

## Test data

Use dynamically discovered identifiers and existing records where the test
design document specifies that approach.

Do not hard-code IDs, names, counts, prices, or other volatile data unless the
test design document explicitly requires it.

Do not create, modify, or delete shared application data unless the test design
document explicitly requires it.

For read-only scenarios, use read-only requests and UI interactions only.

## Assertions

Write assertions that directly verify the approved expected condition.

Make assertions specific enough to fail when the relevant behavior is broken.

Do not add assertions that are unrelated to the approved scenario.

Do not assert exact catalogue counts, exact product sets, or volatile values
unless the test design document explicitly requires them.

When a test design scenario includes multiple selected options, implement each
selected option. Do not silently reduce the selected coverage.

## Handling uncertainty

If the approved test design document is insufficient to implement a scenario,
identify the missing information and ask the user before implementing.

Do not invent new scenarios, expected results, test data, or coverage to fill
gaps in the approved test design document.

If implementation reveals that an approved expectation conflicts with observed
behavior, stop and report the conflict. Do not silently change the approved
expectation.

## Code quality

Follow the repository's existing code style, test conventions, fixtures,
helpers, page objects, and API-client patterns where applicable.

Do not change dependency versions without an approved reason.

Do not add unnecessary dependencies.

Do not modify files outside the scope required to implement the approved tests,
unless a small supporting change is necessary and clearly explained.

## Validation

Run the relevant tests after implementation.

Fix failures caused by incorrect test implementation.

Do not change the approved expected condition merely to make a test pass.

If a test fails because the application behavior differs from the approved
expected condition, report the failure and ask for direction.

## Output

Create or update only the test files needed to implement the approved test
design document.

Use clear test titles that reflect the approved scenario.

Do not include scenario IDs, such as `CAT-UI-01` or `API-CAT-01`, in test
titles. Use descriptive, behavior-focused titles instead.

Group related tests logically according to the repository's existing structure.

Do not create a separate test file for every individual option unless the
repository conventions or approved test design document require it.
