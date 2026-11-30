# AI workflow

## Purpose

This document explains how GitHub Copilot, Playwright MCP, and Playwright
Test Agents are used to create and maintain automated tests.

## Workflow overview

1. The user selects an approved test scope in `docs/test-scopes/`.
2. The user starts the workflow and specifies the prompt file, feature or
   area, and test plan output path.
3. Copilot uses the selected prompt to prepare the Playwright planner request.
4. The Playwright planner explores the application and API documentation and
   creates one proposed test plan in `specs/`.
5. The proposed test plan includes detailed coverage for the UI scenarios
   explicitly listed in the approved test scope and API test cases derived by
   the planner from the in-scope capabilities and relevant API documentation.
6. All API test cases must remain within the approved test scope.
7. The user reviews the completed proposed test plan and approves it, requests
   changes, or identifies scenarios to remove or defer.
8. Once the user approves the test plan, Copilot uses the selected prompt to
   generate tests under `tests/`.
9. The Playwright generator creates or updates the tests.
10. Copilot reviews the approved test plan and generated tests.
11. Copilot runs the relevant local checks and tests.
12. The user reviews the changes and decides whether the work is complete.

## Test plan

The Playwright planner creates one test plan for an approved test scope.

The test plan is the planner’s proposed coverage and test design for both UI
and API testing. It must include:

- Detailed coverage for every UI scenario explicitly listed in the approved
  test scope.
- API test cases derived by the planner from the in-scope capabilities and
  relevant API documentation.
- Assumptions, open questions, and conflicts between documentation and
  observed behavior where applicable.

UI scenarios explicitly listed in the approved test scope are user-approved
starting scenarios. The planner must preserve their intent, coverage, and
priority.

API test cases are planner-derived coverage. They must remain within the
approved test scope and must not introduce features, endpoints, user roles,
or business behavior outside that scope.

The user reviews the completed test plan before test generation. The user may
approve it, request changes, remove scenarios, defer scenarios, or add
coverage.

The approved test plan is the sole input used by the Playwright generator to
create tests.

## Observed behavior

Swagger API documentation and live application or API probing are both valid
sources of observed behavior.

Observed behavior is treated as expected behavior unless it is clearly
malfunctioning, unsafe, or contrary to common sense.

The planner should not ask the user to confirm ordinary observed behavior.

The planner should ask the user only when:

- The observed behavior appears broken.
- The behavior may be unsafe or expose sensitive data.
- The behavior contradicts common sense.
- The behavior is ambiguous in a way that affects test design.
- The behavior is outside the approved scope.
- Swagger documentation and live behavior conflict.

## Roles and responsibilities

| Role                 | Responsibility                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| User                 | Selects scope, reviews and approves the test plan, reviews changes, approves dependencies and risky commands, decides completion |
| Copilot              | Follows instructions, prepares planner input, generates tests, reviews output, runs approved checks                              |
| Playwright planner   | Explores the application and API documentation and creates or updates one test plan                                              |
| Playwright generator | Converts an approved test plan into Playwright tests                                                                             |
| Playwright healer    | Investigates failing tests and proposes repairs                                                                                  |

## Approval points

Copilot must wait for user approval before:

- Generating tests from a test plan.
- Modifying `playwright.config.ts`.
- Installing, updating, or removing npm dependencies.
- Running potentially destructive terminal commands.
- Updating `docs/ai-workflow.md`.

## Validation

Before considering work complete, Copilot must verify that:

- The work matches the approved test scope.
- The generated tests match the approved test plan.
- Relevant local checks pass.
- Test failures have been investigated rather than hidden.

## Change control

Update this document only when the AI workflow, tools, constraints, review
rules, or validation rules change.

Do not update this document for routine test changes, such as adding a test,
changing a locator, changing a test title, or adding a fixture.
