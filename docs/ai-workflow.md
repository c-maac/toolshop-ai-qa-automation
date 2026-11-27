ai-workflow.md

# AI workflow

## Purpose

This document explains how GitHub Copilot, Playwright MCP, and Playwright
Test Agents are used to create and maintain automated tests.

## Workflow overview

1. The user selects an approved test scope in `docs/test-scopes/`.
2. The user starts the workflow and specifies the prompt file, feature or
   area, and detailed test plan output path.
3. Copilot uses the selected prompt to prepare the Playwright planner request.
4. The Playwright planner creates or updates a detailed test plan in `specs/`.
5. The user reviews and approves the detailed test plan.
6. Copilot uses the selected prompt to generate tests under `tests/`.
7. The Playwright generator creates or updates the tests.
8. Copilot reviews the detailed test plan and generated tests.
9. Copilot runs the relevant local checks and tests.
10. The user reviews the changes and decides whether the work is complete.

## Roles and responsibilities

| Role                 | Responsibility                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| User                 | Selects scope, approves plans, reviews changes, approves dependencies and risky commands, decides completion |
| Copilot              | Follows instructions, prepares planner input, generates tests, reviews output, runs approved checks          |
| Playwright planner   | Explores the application and creates a detailed test plan                                                    |
| Playwright generator | Converts an approved detailed test plan into Playwright tests                                                |
| Playwright healer    | Investigates failing tests and proposes repairs                                                              |

## Approval points

Copilot must wait for user approval before:

- Generating tests from a detailed test plan.
- Modifying `playwright.config.ts`.
- Installing, updating, or removing npm dependencies.
- Running potentially destructive terminal commands.
- Updating `docs/ai-workflow.md`.

## Validation

Before considering work complete, Copilot must verify that:

- The work matches the approved test scope.
- Relevant local checks pass.
- Generated tests match the approved detailed test plan.
- Test failures have been investigated rather than hidden.

## Change control

Update this document only when the AI workflow, tools, constraints, review
rules, or validation rules change.

Do not update this document for routine test changes, such as adding a test,
changing a locator, changing a test title, or adding a fixture.
