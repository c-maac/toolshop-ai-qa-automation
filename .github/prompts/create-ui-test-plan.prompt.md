# Create UI test plan

Use the Playwright Planner agent.

Read the approved UI test scope provided by the user.

Read the following repository instructions:

- `.github/copilot-instructions.md`
- `.github/instructions/testing.instructions.md`
- `.github/instructions/security.instructions.md`

Use only the authorized UI target (`https://practicesoftwaretesting.com/`).

Explore the live UI application via Playwright MCP as needed to verify
routes, selectors, control states, and observable outcomes for the approved UI
scenarios.

Do not inspect Swagger or plan API tests in this workflow.

Treat observed UI behavior as expected behavior unless it is clearly
malfunctioning, unsafe, or contrary to common sense.

Do not ask the user to confirm ordinary observed behavior.

Ask the user only when:

- The observed behavior appears broken.
- The behavior may be unsafe or expose sensitive data.
- The behavior contradicts common sense.
- The behavior is ambiguous in a way that affects test design.
- The behavior is outside the approved scope.

Create one proposed UI test plan in the output path provided by the user.

The test plan must include detailed coverage for every UI scenario explicitly
listed in the approved test scope.

Do not discuss, question, remove, rewrite, replace, merge, or reorder the
user-approved UI scenarios.

Use the UI scenarios as fixed input. Document an assumption only when it is
necessary to make a scenario testable.

Do not add extra UI scenarios outside the approved scope.

The test plan must include:

- Observations from UI exploration.
- UI E2E test scenarios.
- Preconditions.
- Test data needs.
- Cleanup needs.
- Assumptions.
- Open questions, only when necessary.

For each UI E2E scenario, include:

- A concise scenario title.
- The exact user action.
- Steps.
- The expected route or URL change, if applicable.
- One exact expected observable UI state or outcome.
- The minimum necessary assertions for the approved user journey. Each
  assertion must state one exact observable outcome.
- Preconditions and test data needs.
- Assumptions.
- Open questions, only when necessary.

## Assertion precision

Every expected result must describe exactly one observable outcome that can be
verified by a Playwright UI test.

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
- "consistent with"
- "as appropriate"
- "as needed"
- "to the extent observed"
- "visibly consistent with"
- "candidate"
- "representative"
- "expected result set"
- "updates to the filtered result set"

Before writing an expected result, determine the exact observable behavior
from the approved scope or observed UI behavior.

If the exact behavior cannot be determined, do not write an assertion for it.

Instead, record an open question that identifies:

- The uncertain behavior.
- Why it affects the test design.
- The specific information needed from the user.

An open question must not be used as an alternative to a precise assertion.

Every assertion must be:

- Specific enough for the generator to implement without guessing.
- Directly verifiable through the browser.
- Based on the approved scope or observed behavior.
- Free of alternatives, fallbacks, and conditional wording.

## UI expected results

For every UI expected result, state a directly observable browser condition.

Use one or more of:

- A visible text value or text pattern.
- A control state, such as checked, unchecked, selected, disabled, or empty.
- A URL or route pattern.
- The presence or absence of a UI element.
- A measurable ordering or filtering rule for displayed data.
- A specific navigation outcome.

Do not use "the grid updates", "the result set changes", or similar wording
unless the exact observable change is also stated.

## Test data stability

Use observed shared application data only when it is necessary to make a
scenario executable.

Do not use an exact changing value as a required assertion unless the approved
scope explicitly identifies that value as stable test data.

For values that may change, use stable structural, type-based, pattern-based,
or relative assertions instead.

Do not assert an exact product name, ID, price, category ID, brand ID, result
count, or first item unless:

- The approved scope explicitly identifies it as stable test data; or
- The planner records a clear assumption that the value is stable and the
  assertion is necessary to verify the approved behavior.

## Replace vague wording

Replace broad, vague, or conditional wording with precise, observable
expectations.

Do not use wording such as:

- "Works correctly."
- "Is handled appropriately."
- "Behaves as expected."
- "Verify only to the extent observed."

Use precise, observable expectations based on the approved scope and observed
UI behavior.

## Before saving the test plan

Review every UI scenario and verify that:

- Every user-approved UI scenario from the scope document is present and
  unmodified in intent.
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

If a scenario cannot be made precise from the available evidence, retain the
scenario, record the open question, and do not write an unverifiable assertion.

Do not generate tests.

Do not modify approved scope documents.

Ask questions if the scope, expected behavior, or test approach is unclear.

After creating the complete proposed UI test plan, stop and wait for user
review and approval before test generation.
