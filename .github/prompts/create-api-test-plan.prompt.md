# Create API test plan

Use the Playwright Planner agent.

Read the approved API resource-domain test scope provided by the user.

Read the following repository instructions:

- `.github/copilot-instructions.md`
- `.github/instructions/testing.instructions.md`
- `.github/instructions/security.instructions.md`

Use only the authorized API target (`https://api.practicesoftwaretesting.com/`)
and Swagger documentation (`https://api.practicesoftwaretesting.com/api/documentation`).

Prefer the Swagger API documentation as the primary source for API behavior,
endpoint paths, request payloads, response schemas, and status codes.

When the Swagger documentation does not fully define a behavior, probe the
live API as needed to discover the observed behavior.

Treat both Swagger documentation and live API probing as observed behavior.

Treat observed behavior as expected behavior unless it is clearly
malfunctioning, unsafe, or contrary to common sense.

Do not distinguish between Swagger-derived behavior and live-probed behavior
unless they conflict.

If Swagger documentation and live behavior conflict, report the conflict and
ask the user which behavior should be treated as expected.

Do not ask the user to confirm ordinary observed behavior.

Ask the user only when:

- The observed behavior appears broken.
- The behavior may be unsafe or expose sensitive data.
- The behavior contradicts common sense.
- The behavior is ambiguous in a way that affects test design.
- The behavior is outside the approved scope.
- Swagger documentation and live behavior conflict.

Create one complete, ready-to-review API test plan file in the output path
provided by the user.

Start from the `## Priority coverage areas` section in the approved scope and
ensure every priority coverage area is thoroughly evaluated and covered first.

Beyond the priority coverage areas, explore Swagger for additional meaningful
contract coverage within the in-scope resource domain—including happy paths,
valid query/payload variations, business-rule boundaries, invalid inputs, and
documented error responses—while avoiding bloated or exhaustive combinatorial
permutations.

All API test cases must remain strictly within the approved resource-domain
scope. Do not add test cases for endpoints, user roles, or behavior listed as
out of scope.

Do not plan browser-based UI E2E tests in this workflow.

The test plan must include:

- Observations from Swagger and API exploration.
- Proposed API test scenarios (grouped logically by endpoint or resource
  operation).
- Preconditions.
- Test data needs.
- Cleanup needs.
- Assumptions.
- Open questions, only when necessary.

For each API scenario, include:

- A concise scenario title.
- Priority (`Core`, `Important`, or `Edge/Negative`).
- The exact request method, path, headers (if required), query parameters, and
  request body schema/example.
- Steps (including setup requests such as creating a cart or obtaining a token
  when required).
- The expected HTTP status code.
- One exact expected observable API behavior or outcome.
- The minimum necessary assertions for the endpoint behavior (status code,
  response schema/types, key field values, and state changes). Each assertion
  must state one exact observable outcome.
- Preconditions and test data needs.
- Assumptions.
- Open questions, only when necessary.

## Assertion precision

Every expected result must describe exactly one observable outcome that can be
verified by a Playwright API test.

Do not present two possible outcomes as alternatives.

Do not use wording that leaves the expected result undecided, such as:

- "or"
- "either"
- "may"
- "might"
- "can"
- "as applicable"
- "where applicable"
- "if represented"
- "if available"
- "if supported"
- "if documented behavior permits"
- "consistent with"
- "as appropriate"
- "as needed"
- "to the extent observed"
- "visibly consistent with"
- "candidate"
- "representative"

Before writing an expected result, determine the exact observable behavior
from the approved scope, Swagger documentation, or observed API behavior.

If the exact behavior cannot be determined, do not write an assertion for it.

Instead, record an open question that identifies:

- The uncertain behavior.
- Why it affects the test design.
- The specific information needed from the user.

An open question must not be used as an alternative to a precise assertion.

Every assertion must be:

- Specific enough for the generator to implement without guessing.
- Directly verifiable through Playwright's `request` fixture.
- Based on the approved scope, Swagger documentation, or observed behavior.
- Free of alternatives, fallbacks, and conditional wording.

## API expected results

For every API expected result, identify the exact response field, status code,
or observable state outcome being verified.

Do not use "name or description", "one or more fields", "relevant fields", or
similar alternatives.

Determine the exact field, value, type, structure, ordering rule, or error
message/code before writing the assertion.

If the relevant field or behavior cannot be determined, record an open
question instead.

## Test data stability

Use observed shared application data only when it is necessary to make a
scenario executable (such as dynamically querying `GET /products` to obtain a
valid in-stock product ID rather than hardcoding an ID).

Do not use an exact changing value as a required assertion unless the approved
scope explicitly identifies that value as stable test data.

For values that may change, use stable structural, type-based, pattern-based,
or relative assertions instead.

Do not assert an exact product name, ID, price, category ID, brand ID, or
result count unless:

- The approved scope explicitly identifies it as stable test data; or
- The planner records a clear assumption that the value is stable and the
  assertion is necessary to verify the approved behavior.

## Replace vague wording

Replace broad, vague, or conditional wording with precise, observable
expectations.

Do not use wording such as:

- "Works correctly."
- "Is handled appropriately."
- "Returns a valid response."
- "Behaves as expected."
- "Consistent with the documented contract."
- "Plausible query fragment."
- "If documented behavior permits."
- "Verify only to the extent observed."

Use precise, observable expectations based on the approved scope, Swagger
documentation, and observed behavior.

## Before saving the test plan

Review every API scenario and verify that:

- Every item in `## Priority coverage areas` from the approved scope is addressed.
- Each scenario has at least one precise expected result.
- Each expected result describes one observable outcome.
- No expected result contains alternatives, fallbacks, or conditional wording.
- No assertion relies on behavior that was not observed or documented.
- Every uncertain behavior that affects test design is recorded as an open
  question.
- No open question is used in place of a required assertion.
- No exact changing value is used as a required assertion unless the approved
  scope identifies it as stable test data or the planner records a clear
  stability assumption.

Do not generate tests.

Do not modify approved scope documents.

Ask questions if the scope, expected behavior, or test approach is unclear.

Save the complete API test plan directly to the output path, then stop and
wait for the user to review, edit, or approve the saved file before test
generation.
