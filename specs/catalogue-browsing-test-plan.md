# Proposed Test Plan: Catalogue Browsing

Status: Proposed; not approved for test generation.

Scope: [docs/test-scopes/catalogue-browsing.md](/Users/ceren/repos/toolshop-ai-qa-automation/docs/test-scopes/catalogue-browsing.md)

## Application and API targets

- UI: https://practicesoftwaretesting.com/
- API: https://api.practicesoftwaretesting.com/
- Swagger: https://api.practicesoftwaretesting.com/api/documentation

## Observations

- The production catalogue opens in an unauthenticated session.
- The baseline grid presents 9 product cards on Page 1, with 50 total products and 6 page links observed during exploration.
- Each visible product card includes an image, title, CO2 rating, and price. Pagination includes Previous, numbered pages, and Next controls.
- The catalogue sidebar exposes sort, price range, search, category, brand, and sustainability controls.
- Category names include parent categories and child subcategories. The observed parent category `Hand Tools` contains children including `Hammer`, `Hand Saw`, `Wrench`, `Screwdriver`, `Pliers`, `Chisels`, and `Measures`.
- The observed brands are `ForgeFlex Tools` and `MightyCraft Hardware`.
- A submitted no-match search displays `Searched for: <term>` and `0 products found for '<term>'` followed by `There are no products found.`.
- Swagger documents `GET /products`, `GET /products/search`, `GET /products/{productId}`, `GET /categories`, `GET /categories/tree`, `GET /brands`, and their supporting search operations.
- API exploration confirmed a paginated product response with `current_page`, `data`, `from`, `last_page`, `per_page`, `to`, and `total`.
- A search for `hammer` returned 6 matching product rows on Page 1.
- The no-match search `zzzz-no-such-catalogue-item` returned HTTP 200 with an empty `data` array and `total: 0`.
- `GET /products?page=999` returned HTTP 200 with an empty `data` array and `current_page: 999`.
- `GET /products?page=abc` returned HTTP 200 and Page 1 data, so the UI and API tests must not treat non-numeric page text as a documented error response.
- `GET /products?sort=price,asc&page=1` returned HTTP 200 and the first observed price was `3.55`.
- `GET /products/not-a-real-product-id` returned HTTP 404 with `{"message":"Requested item not found"}`.

## Global preconditions

- The test runs in Chromium.
- The browser starts with no persisted application state.
- The catalogue is accessed as an unauthenticated customer.
- Network access is available to the production UI and API.
- Tests are read-only and independent.

## Global test data needs

- Use only observed shared catalogue data.
- Use `hammer` as the keyword for positive search coverage.
- Use `zzzz-no-such-catalogue-item` as a guaranteed no-match search term.
- Use an observed product card for detail navigation.
- Use the observed category parent `Hand Tools` and brand `ForgeFlex Tools` for UI filter coverage.
- Use the first observed product ID from a live `/products?page=1` response for exact detail-navigation API coverage.

## Cleanup needs

- No cleanup is required. All UI and API scenarios are read-only.

## Assumptions

- Exact catalogue counts may change. Assertions must use structural fields and relative pagination behavior rather than exact totals.
- The exact combination of category checkbox and API parameter is left for observed UI behavior and must not be assumed in API tests.
- Stable shared category and brand names are sufficient for UI test setup, subject to live verification.

## UI E2E test scenarios

### CAT-UI-01: Landing page baseline and catalogue navigation

Level: UI
Priority: Core

User goal: Open the storefront and see Page 1 of the product grid with each card showing an image, title and price, along with a pagination bar at the bottom. Navigate to a product just to assert the URL change and product name on the detail page.

Exact user action: Open `/`, wait for the catalogue grid and pagination to render, and select one visible product card.

Steps:

1. Navigate to `https://practicesoftwaretesting.com/`.
2. Wait for product cards and pagination controls to render.
3. Select the first visible product card.
4. Wait for the product detail route to render.

Expected route or URL change: The URL changes from `/` to `/product/{productId}`.

Minimum assertions:

- The page displays at least 1 product card.
- Each displayed product card displays an image, a title, and a price.
- The pagination bar displays Page 1 and a Next control.
- The URL matches `/product/{productId}` after card selection.
- The detail page displays the selected product title.

Preconditions and test data: Open a fresh browser state and use the first visible product card.

Assumptions: No exact product name or total count is required.

Open questions: None.

### CAT-UI-02: Keyword search and reset flow

Level: UI
Priority: Core

User goal: Type a keyword and submit to see matching products and updated pagination, then clear the search to return to the full default catalogue.

Exact user action: Enter `hammer` in Search, submit it, verify matches, then clear the search.

Steps:

1. Navigate to `/`.
2. Enter `hammer` in the Search textbox.
3. Select the Search button.
4. Select the X control beside Search.

Minimum assertions:

- After submission, a visible heading contains `Searched for: hammer`.
- Every displayed product title contains `Hammer` in the name.
- The pagination control reflects the reduced result set.
- After clearing, the Search textbox is empty.
- The default catalogue grid is visible again.

Preconditions and test data: Use no pre-existing search or filter state.

Assumptions: Product names containing `hammer` are a stable representation of the positive search result.

Open questions: None.

### CAT-UI-03: Applying and clearing sidebar filters

Level: UI
Priority: Core

User goal: Select category, brand, sustainability, and price range filters to narrow the grid, then uncheck filters one by one to restore the full catalogue.

Exact user action: Apply parent category `Hand Tools`, brand `ForgeFlex Tools`, eco-friendly, and a price range, then uncheck each control separately.

Steps:

1. Navigate to `/`.
2. Select the `Hand Tools` category checkbox.
3. Verify child subcategory controls are selected.
4. Select `ForgeFlex Tools`.
5. Select `Show only eco-friendly products`.
6. Adjust the price range to a narrower observed range.
7. Uncheck sustainability.
8. Uncheck `ForgeFlex Tools`.
9. Uncheck `Hand Tools`.
10. Restore the price range to the default endpoints.

Minimum assertions:

- Selecting `Hand Tools` selects its child subcategory controls.
- Selecting each filter changes the displayed product set according to the selected control.
- Each displayed product belongs to the selected category or child category after category selection.
- Each displayed product has brand `ForgeFlex Tools` after brand selection.
- Each displayed product has the eco-friendly state enabled after sustainability selection.
- Each displayed product price remains within the selected price endpoints.
- Unchecking sustainability removes only its filter state.
- Unchecking `ForgeFlex Tools` leaves the brand checkbox unchecked.
- Unchecking `Hand Tools` leaves the parent and child category checkboxes unchecked.
- Restoring the default price endpoints restores the full catalogue grid.

Preconditions and test data: Use `Hand Tools`, `ForgeFlex Tools`, and a selected in-range price interval.

Assumptions: The live UI exposes stable category, brand, and sustainability labels.

Open questions: None.

### CAT-UI-04: Pagination reset when applying a filter

Level: UI
Priority: Important

User goal: Navigate to Page 3, apply a filter that reduces the result set, and return to Page 1.

Exact user action: Navigate to Page 3, select `Hand Tools`, and verify the resulting view is Page 1.

Steps:

1. Navigate to `/`.
2. Select pagination button `Page-3`.
3. Select `Hand Tools`.

Minimum assertions:

- Before filtering, Page 3 is active.
- After category selection, Page 1 is active.
- The category checkbox `Hand Tools` is checked.
- The displayed grid contains only products in `Hand Tools` or one of its child categories.

Preconditions and test data: Use a fresh browser state and the observed `Hand Tools` category.

Assumptions: The Page 3 control and Page 1 active state remain distinguishable in the live UI.

Open questions: None.

### CAT-UI-05: Sorting and pagination continuity

Level: UI
Priority: Important

User goal: Select a sort order and keep it active while moving to another page.

Exact user action: Select `Price (Low - High)`, navigate to Page 2, and verify sort remains selected.

Steps:

1. Navigate to `/`.
2. Select `Price (Low - High)` in the sort combobox.
3. Wait for the grid to reorder.
4. Select Page 2.

Minimum assertions:

- The sort combobox displays `Price (Low - High)`.
- The displayed prices on Page 1 are in ascending numeric order.
- Page 2 is active after navigation.
- The sort combobox continues to display `Price (Low - High)`.

Preconditions and test data: Use no pre-existing search or filter state.

Assumptions: `Price (Low - High)` is the stable option label for ascending price.

Open questions: None.

### CAT-UI-06: Empty search results feedback

Level: UI
Priority: Important

User goal: Enter a term that matches zero products and see a clear empty-state message.

Exact user action: Submit `zzzz-no-such-catalogue-item` in Search.

Steps:

1. Navigate to `/`.
2. Enter `zzzz-no-such-catalogue-item` in the Search textbox.
3. Select the Search button.

Minimum assertions:

- The heading text is `Searched for: zzzz-no-such-catalogue-item`.
- The paragraph text is `0 products found for 'zzzz-no-such-catalogue-item'`.
- The text `There are no products found.` is visible.
- No product card is present.
- Pagination controls are absent.

Preconditions and test data: Use no pre-existing search or filter state.

Assumptions: None.

Open questions: None.

### CAT-UI-07: Page refresh resets active filters and search

Level: UI
Priority: Important

User goal: Apply a search or filter, verify the grid updates minimally, then refresh and confirm the default baseline view.

Exact user action: Apply `hammer` search, refresh the browser, and verify the default state is restored.

Steps:

1. Navigate to `/`.
2. Enter `hammer` in Search and submit it.
3. Confirm the positive search heading is visible.
4. Reload the page.

Minimum assertions:

- The Search textbox is empty after reload.
- The `Searched for: hammer` heading is absent after reload.
- The default baseline grid is visible.
- Page 1 is active.
- No sidebar filter checkbox is checked.

Preconditions and test data: Use no pre-existing state before applying the search.

Assumptions: Browser reload does not preserve the Search textbox or sidebar state.

Open questions: None.

## Candidate API test scenarios

The following API cases are proposed for approval and are not pre-approved.

### API-CAT-01: Retrieve the first product page

Method and path: `GET /products?page=1`

Steps:

1. Send a GET request with `page=1`.

Expected HTTP status: 200

Observable behavior: The response is a paginated catalogue result containing product rows and pagination metadata.

Minimum assertions:

- `data` is an array.
- `current_page` is the integer `1`.
- `per_page` is an integer.
- `total` is an integer.
- `last_page` is an integer.
- Every `data` item has `id` as a string, `name` as a string, `price` as a number, `category` as an object, and `brand` as an object.

Preconditions and test data: None.

Assumptions: None.

Open questions: None.

### API-CAT-02: Retrieve a positive keyword search

Method and path: `GET /products/search?q=hammer&page=1`

Steps:

1. Send a GET request with query `q=hammer` and `page=1`.

Expected HTTP status: 200

Observable behavior: The response contains product rows matching the hammer keyword and pagination metadata.

Minimum assertions:

- `data` is an array.
- `total` is an integer greater than `0`.
- Every returned product name contains `Hammer`.
- `current_page` is the integer `1`.
- Every returned item has `id`, `name`, `price`, `category`, and `brand` fields.

Preconditions and test data: Use shared catalogue data containing the observed `hammer` matches.

Assumptions: Product-name matching is stable for the keyword `hammer`.

Open questions: None.

### API-CAT-03: Retrieve an empty keyword search

Method and path: `GET /products/search?q=zzzz-no-such-catalogue-item&page=1`

Steps:

1. Send a GET request with the no-match query and `page=1`.

Expected HTTP status: 200

Observable behavior: The response has an empty product array and a zero result total.

Minimum assertions:

- `data` is an empty array.
- `total` is the integer `0`.
- `current_page` is the integer `1`.

Preconditions and test data: Use `zzzz-no-such-catalogue-item`.

Assumptions: None.

Open questions: None.

### API-CAT-04: Filter by brand

Method and path: `GET /products?by_brand={brandId}&page=1`

Steps:

1. Obtain an observed brand ID from `GET /brands`.
2. Send `GET /products` with `by_brand` set to that ID and `page=1`.

Expected HTTP status: 200

Observable behavior: Every returned product belongs to the requested brand.

Minimum assertions:

- `data` is an array.
- Every `data` item has `brand.id` equal to the requested brand ID.
- `current_page` is the integer `1`.

Preconditions and test data: Obtain a real brand ID from `GET /brands`.

Assumptions: The live `by_brand` parameter maps to the brand ID.

Open questions: None.

### API-CAT-05: Filter by category

Method and path: `GET /products?by_category={categoryId}&page=1`

Steps:

1. Obtain a category ID from `GET /categories/tree`.
2. Send `GET /products` with `by_category` set to that ID and `page=1`.

Expected HTTP status: 200

Observable behavior: Every returned product belongs to the requested category.

Minimum assertions:

- `data` is an array.
- Every `data` item has `category.id` equal to the requested category ID.
- `current_page` is the integer `1`.

Preconditions and test data: Obtain a real category ID from `GET /categories/tree`.

Assumptions: The live `by_category` parameter maps to the category ID.

Open questions: None.

### API-CAT-06: Combine price range and sorting

Method and path: `GET /products?between=price,{minimum},{maximum}&sort=price,asc&page=1`

Steps:

1. Choose a live in-range minimum and maximum price.
2. Send `GET /products` with `between=price,{minimum},{maximum}`, `sort=price,asc`, and `page=1`.

Expected HTTP status: 200

Observable behavior: Returned products have prices inside the requested range and are ordered from lowest to highest.

Minimum assertions:

- `data` is an array.
- Every returned product price is greater than or equal to the minimum.
- Every returned product price is less than or equal to the maximum.
- Adjacent returned prices are in non-decreasing numeric order.
- `current_page` is the integer `1`.

Preconditions and test data: Use a price interval that includes at least one observed product.

Assumptions: The documented `between=price,min,max` format is accepted by the live API.

Open questions: None.

### API-CAT-07: Retrieve a later product page

Method and path: `GET /products?sort=price,asc&page=2`

Steps:

1. Send a GET request with ascending price sorting and `page=2`.

Expected HTTP status: 200

Observable behavior: Page 2 is returned in ascending price order and remains sorted while paginating.

Minimum assertions:

- `current_page` is the integer `2`.
- `data` is an array.
- Adjacent returned prices are in non-decreasing numeric order.

Preconditions and test data: None.

Assumptions: None.

Open questions: None.

### API-CAT-08: Retrieve out-of-range page

Method and path: `GET /products?page=999`

Steps:

1. Send a GET request with `page=999`.

Expected HTTP status: 200

Observable behavior: The API returns an empty data array while preserving the requested current page and catalogue metadata.

Minimum assertions:

- `current_page` is the integer `999`.
- `data` is an empty array.
- `total` is an integer.
- `last_page` is an integer.

Preconditions and test data: None.

Assumptions: The live out-of-range behavior is the observed behavior.

Open questions: None.

### API-CAT-09: Retrieve a product detail

Method and path: `GET /products/{productId}`

Steps:

1. Obtain a product ID from `GET /products?page=1`.
2. Send `GET /products/{productId}` with that ID.

Expected HTTP status: 200

Observable behavior: The response describes the requested product and includes nested brand and category data.

Minimum assertions:

- `id` equals the requested product ID.
- `name` is a string.
- `price` is a number.
- `brand` is an object.
- `category` is an object.

Preconditions and test data: Use an ID obtained from the live first product page.

Assumptions: None.

Open questions: None.

### API-CAT-10: Reject an unknown product ID

Method and path: `GET /products/not-a-real-product-id`

Steps:

1. Send a GET request for a nonexistent product ID.

Expected HTTP status: 404

Observable behavior: The API returns a JSON error message `Requested item not found`.

Minimum assertions:

- `message` equals `Requested item not found`.

Preconditions and test data: Use a clearly nonexistent ID.

Assumptions: None.

Open questions: None.

### API-CAT-11: Retrieve category and brand reference data

Method and path: `GET /categories/tree` and `GET /brands`

Steps:

1. Send `GET /categories/tree`.
2. Send `GET /brands`.

Expected HTTP status: 200

Observable behavior: Both endpoints return arrays of catalogue reference data.

Minimum assertions:

- `GET /categories/tree` returns an array.
- Every category row in the category tree has `id`, `name`, and `slug` fields.
- Parent categories expose `sub_categories` as an array.
- `GET /brands` returns an array.
- Every brand row has `id`, `name`, and `slug` fields.

Preconditions and test data: None.

Assumptions: None.

Open questions: None.
