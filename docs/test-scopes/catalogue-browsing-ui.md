# Test Scope: Catalogue UI

## Overview

This test scope defines the UI end-to-end test suite for the **main product catalogue page (`/`)** of the Practice Software Testing application. It validates core unauthenticated browsing and product discovery journeys through visual feedback.

## Agent Guardrails (Playwright Planner)

- **Strict Scenario Boundary:** Generate test plans **ONLY** for `CAT-01` through `CAT-07`. Do not invent additional exploratory scenarios or edge cases.
- **Navigation Boundary:** Start and remain on the main catalogue page (`/`). Do not open Product Detail Pages except during `CAT-03` to verify browser Back navigation.
- **No Unlisted Probing:** Do not interact with, click, or assert on any elements listed in the **Out of Scope** section.

## In-Scope Scenarios

### CAT-01: Default Catalogue Grid Load

- **Level:** UI
- **Priority:** Core
- **User goal:** Land on the main catalogue page and verify that the initial product grid loads with multiple product cards, where every displayed card shows a visible, loaded (non-broken) product image, a non-empty product name, and a formatted price.

### CAT-02: Pagination Navigation

- **Level:** UI
- **Priority:** Core
- **User goal:** Land on the main catalogue page, verify that the active page indicator is 1; click to navigate forward to page 2, verify that the active page indicator updates to page 2 and a distinct set of products replaces the page 1 items; then click to navigate backward to page 1 and verify that the active page indicator returns to page 1 and the original product list is restored in the exact same order.

### CAT-03: Pagination State Persistence Across Navigation

- **Level:** UI
- **Priority:** Important
- **User goal:** Land on the main catalogue page, navigate forward to page 2, click into a product card to open its Product Detail Page, navigate back to the catalogue using the browser back button, and verify that the catalogue remains on page 2 rather than resetting to page 1.

### CAT-04: Keyword Search and Reset

- **Level:** UI
- **Priority:** Core
- **User goal:** Land on the main catalogue page, record the initial default product list, enter a valid product keyword into the search input and click the Search button, verify that a search results heading reflecting the entered keyword and a matching result count are displayed while the grid updates to show only products matching the keyword, then click the clear ("X") button inside the search bar and verify that the search input clears, the search results heading disappears, and the default catalogue product list is restored.

### CAT-05: Search With No Matching Results

- **Level:** UI
- **Priority:** Important
- **User goal:** Land on the main catalogue page, enter a search keyword that yields no matching products into the search input and click the Search button, and verify that no product cards are displayed and the empty-state result message indicates 0 products found for the entered search term.

### CAT-06: Subcategory Filter Selection and Reset

- **Level:** UI
- **Priority:** Core
- **User goal:** Land on the main catalogue page, record the initial default product list, select a specific subcategory filter checkbox in the sidebar, verify that the product grid updates to display a distinct subset of products matching that subcategory, then uncheck the filter checkbox and verify that the default catalogue product list is restored in its original order.

### CAT-07: Product Sorting by Price (Low to High)

- **Level:** UI
- **Priority:** Core
- **User goal:** Land on the main catalogue page, select "Price (Low - High)" from the sort dropdown, and verify that the product grid updates so the displayed product cards are ordered by price in ascending numerical order from lowest to highest.

## Out of Scope (DO NOT Explore or Plan)

- **DO NOT interact with Global Chrome:** Top navigation bar, language selector, cart badge, and footer.
- **DO NOT click into other feature flows:** Product Detail Page (PDP) actions, Add to Cart, or Product Comparison.
- **DO NOT test excluded sidebar filters:** Brand checkboxes, Sustainability/Eco-badges, Price Range slider, and parent-child category cascading.
- **DO NOT test additional sort, search, or pagination permutations:** `Name (A - Z)`, `Name (Z - A)`, `Price (High - Low)`, multi-facet filter combinations, or deep-page URLs (`?page=99`).
- **DO NOT include non-functional checks:** Mobile/responsive viewports, visual regression screenshots, accessibility scans, or mocked API error states.

## Constraints & Test Data Rules

- Run strictly as unauthenticated.
- Tests are read-only.
- Each test must be independent.
- No test may depend on another test’s state.
- No cleanup is expected for read-only catalogue tests.
- Do not create, modify, or delete shared catalogue data.
- Avoid assertions that depend on exact, changing catalogue counts.

---

## Human Review Notes (Architectural Rationale)

- **API vs. UI Layer Split:** Multi-facet filter combinations (`AND` logic), price-range boundaries, and remaining sort orders are validated in the API test suite to keep the UI E2E suite fast and deterministic.
- **Signal & Stability:** Brand filters lack direct visual confirmation on catalogue cards; the dual-handle price slider introduces drag-offset flakiness without adding unique UI coverage.
- **Subcategory vs. Parent Category:** Filtering by a specific subcategory guarantees a clear, immediate visual change in the product grid, whereas broad parent categories (e.g., _Hand Tools_) overlap heavily with default Page 1 items.
