# Create test plan

Use the Playwright Planner agent.

Read the approved test scope provided by the user.

Read the following repository instructions:

- `.github/copilot-instructions.md`
- `.github/instructions/testing.instructions.md`
- `.github/instructions/security.instructions.md`

Use only the authorized application and API targets.

Explore the application and API documentation as needed.

Create a proposed test plan in the output path provided by the user.

The plan must include:

- Observations from exploration.
- UI E2E scenarios, when UI E2E tests are in scope.
- API scenarios, when API tests are in scope.
- Preconditions.
- Test data needs.
- Steps.
- Expected results.
- Cleanup needs.
- Assumptions.
- Open questions.

Use UI E2E tests only for important user journeys and behavior that must be
verified through the browser.

Use API tests for detailed endpoint behavior, request handling, response
schemas, key fields, business rules, error handling, and edge cases.

Avoid duplicating detailed scenarios between UI E2E and API tests.

Record only behavior observed in the application or documented in the API
documentation.

Distinguish observed behavior from intended behavior.

Propose an expected result only when the behavior is clear.

Ask the user before treating an unverified assumption as an expected result.

Do not generate tests.

Do not modify approved scope documents.

Ask questions if the scope, expected behavior, or test approach is unclear.

Stop and wait for user approval before proceeding to test generation.
