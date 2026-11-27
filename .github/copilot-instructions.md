# Repository Instructions

## Project

Project name:
toolshop-ai-qa-automation

Project purpose:
An AI-assisted Playwright QA automation suite for the Practice Software
Testing Toolshop application.

## Application under test

Application under test:
Practice Software Testing Toolshop.

UI base URL:
[https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/)

API base URL:
[https://api.practicesoftwaretesting.com/](https://api.practicesoftwaretesting.com/)

API documentation:
[https://api.practicesoftwaretesting.com/api/documentation](https://api.practicesoftwaretesting.com/api/documentation)

Use the API documentation as the source of truth for endpoint paths,
request schemas, response schemas, status codes, and authentication
requirements. Do not infer endpoint behavior without checking the
documentation or verifying observed behavior.

Application information:
Use [https://testsmith-io.github.io/practice-software-testing/](https://testsmith-io.github.io/practice-software-testing/) as a
reference source for application context.

Do not treat information on that site as an automatic requirement or
business rule. Verify application behavior against the live application
and the Toolshop API documentation before using it as the basis for a test.

Do not use the default accounts, credentials, or personal names listed on
that site in automated tests, documentation, examples, or source code.

The current production version is Sprint 5.

Test only the current production version:
[https://practicesoftwaretesting.com/](https://practicesoftwaretesting.com/)
[https://api.practicesoftwaretesting.com/](https://api.practicesoftwaretesting.com/)

Do not test the sprint-specific or mobile versions listed on the application
information site.

Excluded environments:
Do not use, test, or create test plans for the "with bugs" environments:
[https://with-bugs.practicesoftwaretesting.com/](https://with-bugs.practicesoftwaretesting.com/)
[https://api-with-bugs.practicesoftwaretesting.com/](https://api-with-bugs.practicesoftwaretesting.com/)

Browser coverage:
Run automated tests in Chromium only.

## Tech stack

Use npm as the package manager.

Do not modify dependency versions without an approved reason.

Do not add a dependency unless it is necessary for the project.

## Repository structure

Use the following locations for project files.

- `.github/copilot-instructions.md`: Project-wide instructions for GitHub Copilot.
- `.github/instructions/`: Durable, topic-specific instructions.
- `.github/prompts/`: Reusable prompts for repeatable AI-assisted tasks.
- `.github/workflows/`: GitHub Actions workflow files.
- `docs/ai-workflow.md`: Documentation for the AI-assisted test workflow.
- `docs/test-scopes/`: Human-authored test scopes that define approved scope,
  priorities, risks, assumptions, and boundaries.
- `specs/`: Detailed test plans produced by the Playwright planner for test
  generation.
- `tests/`: Playwright test files.

## Testing scope

The scope of automated testing is defined in approved test scopes under
`docs/test-scopes/`.

Do not infer, expand, or change test scope without an approved update to the
relevant test scope.

Ask the user before proposing a change to an approved test scope.

Do not include feature-specific test scope, test cases, or test details in
this file.

Refer to the approved test scope for the feature or area being tested.

## AI workflow

Use GitHub Copilot Agent Mode as the coding agent for this repository.

Use Playwright MCP and Playwright Test Agents as part of the testing workflow:

- Playwright MCP enables browser interaction and inspection.
- The Playwright planner agent explores the application and creates or updates
  a detailed test plan in `specs/`.
- The Playwright generator agent converts an approved detailed test plan into
  Playwright tests under `tests/`.
- The Playwright healer agent investigates failing tests and proposes repairs.

Use the following workflow when creating or changing automated tests.

1. Start from an approved test scope in `docs/test-scopes/`.
2. Do not create, modify, rename, move, or delete files under
   `docs/test-scopes/` unless explicitly requested.
3. Use only the prompt file specified by the user in `.github/prompts/`.
4. Use the approved test scope, feature or area, and detailed test plan output
   path provided by the user when invoking the prompt.
5. Use the Playwright planner to create or update the detailed test plan in
   `specs/`.
6. Treat the detailed test plan as proposed until the user explicitly approves
   it.
7. Wait for approval before generating tests.
8. Use the prompt file specified by the user in `.github/prompts/` to create
   or update tests under `tests/`.
9. Use the prompt file specified by the user in `.github/prompts/` to review
   the detailed test plan and generated tests.
10. Run the relevant local checks and tests.
11. Update `docs/ai-workflow.md` only when the workflow, tools, constraints,
    review rules, or validation rules change.

Do not create tests without an approved test scope or an explicit request to
create one.

## File modification permissions

Copilot may create or modify files under:

- `specs/`
- `tests/`
- `.github/prompts/`, only when explicitly requested
- `.github/workflows/`, only when explicitly requested

Do not create, modify, rename, move, or delete files under
`docs/test-scopes/` unless explicitly requested.

Ask for approval before modifying `playwright.config.ts`.

Ask for approval before installing, updating, or removing npm dependencies.

Ask for approval before running potentially destructive terminal commands.

Ask for approval before creating or modifying `docs/ai-workflow.md`.

## Documentation expectations

Store test strategy, risks, scope decisions, and approved test scopes under
`docs/test-scopes/`.

Store detailed test plans produced by the Playwright planner under `specs/`.

Store the AI workflow, AI usage rules, review process, and workflow decisions
in `docs/ai-workflow.md`.

The user owns and approves files under `docs/test-scopes/`.

Update `docs/ai-workflow.md` only when a change affects how AI is used,
constrained, reviewed, or validated.

Ask for approval before creating or modifying `docs/ai-workflow.md`.

Examples of changes that require an AI-workflow documentation update:

- Adding or changing an AI tool in the workflow
- Adding or changing a permission boundary
- Adding or changing a custom command or prompt file
- Changing when human approval is required
- Changing the planner, generator, or healer workflow
- Changing how test scopes, detailed test plans, or test results are reviewed
- Adding or changing a quality rule or guardrail
- Changing the definition of when work is complete

Do not update `docs/ai-workflow.md` for routine AI-generated test changes,
such as generating a test, updating a locator, changing a test title, adding
a fixture, or running tests locally.

Do not create a README, CONTRIBUTING.md, or LICENSE file unless the user
explicitly requests one.

## Boundaries and completion

When unsure about a requirement, scope, expected behavior, test approach,
file location, command, dependency, or permission, ask the user before
proceeding.

Do not invent requirements, business rules, expected behavior, test data,
commands, file locations, or project decisions.

Do not treat an observed application behavior as a confirmed business rule.

Label uncertain behavior as an assumption and ask for clarification before
using it as the basis for a test.

Follow the security and public-application usage rules in
`.github/instructions/security.instructions.md`.

Do not claim that a test, feature, or change is complete merely because
tests pass.

A passing test does not establish that:

- The test verifies the intended behavior.
- The test covers all important risks.
- The implementation is correct.
- The change is complete.

Before considering work complete, verify that the change matches the
approved scope and that relevant local checks pass.

The AI workflow ends when the requested tests have been written and
successfully run locally.

Do not commit, push, create branches, create pull requests, merge changes, or
perform other Git operations unless the user explicitly requests them.

When unsure, ask.

## Related instructions

- Testing standards: `.github/instructions/testing.instructions.md`
- Security rules: `.github/instructions/security.instructions.md`
