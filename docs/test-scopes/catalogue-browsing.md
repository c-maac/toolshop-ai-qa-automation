# Scope: Catalogue browsing

## User role

Test as an unauthenticated customer.

Do not sign in unless a future approved scope explicitly requires
authenticated behavior.

## Objective

Validate that an unauthenticated customer can browse the catalogue, find
products, refine results using search, filters, and sorting, and navigate to a
product detail page.

## Application

- UI: https://practicesoftwaretesting.com/
- API: https://api.practicesoftwaretesting.com/
- Swagger: https://api.practicesoftwaretesting.com/api/documentation

## Test types

UI E2E tests validate important unauthenticated catalogue-browsing user
journeys through the browser.

API tests validate the catalogue API behavior that supports the in-scope
catalogue journeys.

Use API tests for detailed variations, combinations, validation, and error
handling.

Do not duplicate the same detailed scenario in both UI E2E and API tests.

## In scope

- Browse the product catalogue
- Search for products
- Filter products by category, brand, sustainability, and price
- Sort products
- Paginate product results
- Handle empty, invalid, and error states
- Navigate from the catalogue to a product detail page
- API behavior that supports the in-scope catalogue journeys

## Out of scope

- Deeper product-detail behavior beyond navigating to a product from the
  catalogue
- Checkout and payment
- Authentication and account management
- Cart, order history, and order placement
- Admin, back-office, or internal endpoints
- Performance, load, and stress testing
- Accessibility testing
- Mobile-specific behavior
- Security testing beyond basic input handling

## UI scenarios

CAT-UI-01: Landing page baseline and catalogue load
Level: UI
Priority: Core
User goal: Open the storefront and see Page 1 of the product grid with each card showing an image, title and price. along with a pagination bar listing available pages at the bottom. Navigate to a product from the catalogue just to assert the correct url change and the product name showing on the newly opened product detail page.

CAT-UI-02: Keyword search and reset flow
Level: UI
Priority: Core
User goal: Type a keyword and submit to see matching products and updated pagination, then clear the search to return to the full default catalogue.

CAT-UI-03: Applying and clearing sidebar filters
Level: UI
Priority: Core
User goal: Select category (verifying a parent category selects all child subcategories), brand, sustainability, and price range filters to narrow down the product grid, then uncheck filters one by one to restore the full catalogue.

CAT-UI-04: Pagination reset when applying a filter
Level: UI
Priority: Important
User goal: Navigate to a later page (e.g., Page 3), apply a filter that reduces the total results, and see the view automatically reset to Page 1.

CAT-UI-05: Sorting and pagination continuity
Level: UI
Priority: Important
User goal: Select a sort order (e.g., by price) to see the grid reorder, then navigate to another page and see the chosen sort order stay active.

CAT-UI-06: Empty search results feedback
Level: UI
Priority: Important
User goal: Enter a search term that match zero products and see a clear empty-state message instead of a broken grid.

CAT-UI-07: Page refresh resets active filters and search
Level: UI
Priority: Important
User goal: Apply a search term or sidebar filter, verify the grid updates minimally, and then refresh the browser to confirm that all states are cleared and the catalogue returns to the default baseline view.

## API coverage

Use the repository’s default API coverage rules.

The planner should identify the API endpoints that support the in-scope
catalogue journeys and propose a risk-based set of API scenarios for user
approval.

For each relevant endpoint, the planner should propose at least one happy-path
scenario. The planner should also propose additional scenarios where they
represent meaningful coverage, including valid parameter behavior, realistic
combinations of supported capabilities, empty-result behavior, invalid or
boundary input, and documented error responses.

The planner should prioritize scenarios based on user impact, business risk,
documented behavior, and realistic usage. It should avoid exhaustive
combinatorial testing unless a specific risk justifies it.

The planner may propose API scenarios that do not have a direct UI equivalent,
provided they support an in-scope catalogue capability.

## Approval expectations

The UI scenarios in this scope are user-approved starting scenarios. The
planner must not remove, rewrite, or replace them unless the user explicitly
asks.

API scenarios are not pre-approved. The planner must derive them from Swagger
and the in-scope catalogue journeys, then present them as a candidate coverage
menu for user approval.

The planner must not treat a proposed scenario as approved until the user has
explicitly selected it. The planner must not add scenarios outside the approved
catalogue scope.

## Test constraints

- Tests are read-only.
- Each test must be independent.
- No test may depend on another test’s state.
- No cleanup is expected for read-only catalogue tests.
- Do not create, modify, or delete shared catalogue data.
- Avoid assertions that depend on exact, changing catalogue counts.
