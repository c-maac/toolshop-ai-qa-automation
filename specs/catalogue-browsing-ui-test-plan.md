# Catalogue Browsing UI Test Plan

## Application Overview

Proposed Playwright UI test plan for the approved catalogue scope CAT-01 through CAT-07 on the unauthenticated main catalogue page at /. The plan is limited to the current production catalogue UI and excludes all global chrome, PDP actions, out-of-scope filters, other sort orders, deep pagination, responsiveness, screenshots, and API states.

## Test Scenarios

### 1. Catalogue Browsing

**Seed:** `Default planner setup at https://practicesoftwaretesting.com/`

#### 1.1. CAT-01: Default catalogue grid load

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Test data: no mutable data or credentials are needed.
   - expect: The current route is https://practicesoftwaretesting.com/ or an equivalent root URL ending in /.
   - expect: More than one product card is visible in the catalogue grid.
   - expect: Every visible product card contains a loaded image element with naturalWidth greater than 0.
   - expect: Every visible product card contains a non-empty product name.
   - expect: Every visible product card contains a price formatted with a currency symbol and a numeric decimal amount.

2. Capture the visible product cards and inspect only the page-1 default grid.
   - expect: No exact product name, product ID, price, or card count is asserted.

#### 1.2. CAT-02: Pagination navigation and exact page-1 restoration

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Record the page-1 product card names and prices in displayed order.
   - expect: The Page-1 pagination button is active and has the visible text 1.
   - expect: The initial page-1 product sequence is captured without relying on exact changing catalogue values.

2. Click the Page-2 button.
   - expect: The Page-2 pagination button is active and has the visible text 2.
   - expect: The page-2 product sequence differs from the recorded page-1 product sequence.

3. Click the Page-1 button.
   - expect: The Page-1 pagination button is active and has the visible text 1.
   - expect: The page-1 product sequence is restored as an exact ordered match for the initial page-1 sequence.

#### 1.3. CAT-03: Pagination state persistence across product navigation

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Generation status:** Mark this test as `test.fixme`.

**Known behavior:** The catalogue resets to page 1 after opening a page-2 product and using the browser Back action. The approved scope requires catalogue state to remain on page 2, so the test is marked as fixme until the application behavior is corrected.

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Navigate to page 2 and record that Page-2 is active.
   - expect: Page-2 is active before opening a product.

2. Click one visible product card on page 2 to open its product detail route.
   - expect: The browser navigates away from / to a /product/... route.

3. Use the browser Back action to return to the catalogue.
   - expect: The Page-2 pagination button is active and has the visible text 2.

   - expect: No final assertion for page-2 persistence is written until the open question is resolved.

#### 1.4. CAT-04: Keyword search and clear reset

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Record the initial default product card sequence.
   - expect: The initial default product grid is visible.

2. Enter a valid keyword with known matching catalogue data, such as Hammer, into the textbox named Search and click the button named Search.
   - expect: The heading Searched for: Hammer is visible.
   - expect: The matching paragraph contains a numeric product count followed by products found for 'Hammer'.
   - expect: The displayed product cards are limited to products matching the entered Hammer keyword.
   - expect: The search textbox contains Hammer.

3. Click the X button inside the search control.
   - expect: The Search textbox is empty.
   - expect: The heading Searched for: Hammer is absent.
   - expect: The default catalogue product sequence is restored in the exact same order recorded before search.

#### 1.5. CAT-05: Search with no matching results

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Enter a synthetic unmatched keyword such as NoSuchToolQZX into the textbox named Search and click the button named Search.
   - expect: The heading Searched for: NoSuchToolQZX is visible.
   - expect: The text 0 products found for 'NoSuchToolQZX' is visible.
   - expect: The text There are no products found. is visible.
   - expect: No product-card elements are visible in the catalogue grid.

#### 1.6. CAT-06: Subcategory filter selection and reset

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/. Record the initial default product card sequence.
   - expect: The initial default product grid is visible.

2. Check the Hammer checkbox under By category.
   - expect: The Hammer checkbox is checked.
   - expect: The displayed product cards belong to the Hammer subcategory, observed as Hammer-named product cards.

3. Uncheck the Hammer checkbox.
   - expect: The Hammer checkbox is unchecked.
   - expect: The default catalogue product sequence is restored in the exact same order recorded before filtering.

#### 1.7. CAT-07: Product sorting by price low to high

**File:** `tests/e2e/catalogue-browsing-ui.spec.ts`

**Steps:**

1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to https://practicesoftwaretesting.com/.
   - expect: The sort combobox named sort is visible.

2. Select Price (Low - High) from the sort combobox.
   - expect: Price (Low - High) is the selected sort option.
   - expect: The visible product-card prices are displayed in ascending numerical order from the lowest displayed price to the highest displayed price.
