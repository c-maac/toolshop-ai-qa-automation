# Products & Catalogue API Test Plan

## Application Overview

Comprehensive approved API test plan for unauthenticated read-only Products, Product Specs, Categories, and Brands coverage.

## Test Scenarios

### 1. Products

**Seed:** `https://api.practicesoftwaretesting.com/api/documentation`

#### 1.1. GET /products default pagination contract

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Send unauthenticated GET /products with no query parameters.
   - expect: The response status is 200.
   - expect: The body has current_page equal to 1.
   - expect: The body has integer per_page, current_page, from, to, last_page, and total fields.
   - expect: The body.data is an array.

2. Select one item from body.data.
   - expect: The selected product id is a string.
   - expect: The selected product name and description are strings.
   - expect: The selected product price is a number.
   - expect: The selected product is_location_offer, is_rental, in_stock, and is_eco_friendly are booleans.
   - expect: The selected product brand, category, and product_image are objects.
   - expect: The selected product id field matches the value used for subsequent setup.

#### 1.2. GET /products/{productId} complete lookup

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Resolve a valid productId from GET /products?per_page=1.
   - expect: The setup response status is 200.

2. Send unauthenticated GET /products/{productId}.
   - expect: The response status is 200.
   - expect: The body.id equals the requested productId.
   - expect: The body contains id, name, description, price, is_location_offer, is_rental, co2_rating, in_stock, is_eco_friendly, product_image, category, brand, and specs.
   - expect: The body.category and body.brand are objects containing id, name, and slug.
   - expect: The body.specs is an array.

#### 1.3. GET /products/{productId}/related and nested specs

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Resolve a valid productId from GET /products?per_page=1.
   - expect: The setup response status is 200.

2. Send unauthenticated GET /products/{productId}/related.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every related item contains id, name, description, price, brand, category, and product_image fields with the response schema types.

3. Send unauthenticated GET /products/{productId}/specs.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every spec contains id, product_id, spec_name, spec_value, and spec_unit.
   - expect: The spec product_id equals the requested productId.

#### 1.4. GET /products multi-parameter filtering intersection

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Resolve one valid categoryId and one valid brandId from the live category and brand list endpoints.
   - expect: The setup list responses each have status 200.
   - expect: The setup arrays contain at least one id string.

2. Send GET /products?by_category={categoryId}&by_brand={brandId}&between=1,1000&is_rental=false&sort=price,asc&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: Every returned product category.id equals the requested categoryId.
   - expect: Every returned product brand.id equals the requested brandId.
   - expect: Every returned product price is between 1 and 1000.
   - expect: Every returned product is_rental equals false.

#### 1.5. GET /products excludes mutually exclusive category and brand

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Resolve a valid categoryId and one brandId known not to exist.
   - expect: The setup category request has status 200.
   - expect: The missing brand identifier is a syntactically plausible ULID string that resolves no brand on GET /brands/{brandId}.

2. Send GET /products?by_category={categoryId}&by_brand={missingBrandId}&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array with length 0.
   - expect: The body.total equals 0.

#### 1.6. GET /products valid sort orders

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Send unauthenticated GET /products?sort=price,asc&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: Each adjacent product price is greater than or equal to the preceding product price.

2. Send unauthenticated GET /products?sort=price,desc&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: Each adjacent product price is less than or equal to the preceding product price.

3. Send unauthenticated GET /products?sort=name,asc&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: The returned product names are in ascending lexicographic order.

#### 1.7. GET /products sorting persists across pages

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Send unauthenticated GET /products?sort=price,desc&page=1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.

2. Send unauthenticated GET /products?sort=price,desc&page=2&per_page=5.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: The minimum price on page 2 is less than or equal to the maximum price on page 1.
   - expect: No product id appears on both pages.

#### 1.8. GET /products search query

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Resolve a stable search fragment by taking the first alphanumeric word from a live product name.
   - expect: The fragment is a non-empty string.

2. Send unauthenticated GET /products/search?q={fragment}&page=1.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: Every returned product name contains the search fragment using a case-insensitive match.

#### 1.9. GET /products malformed pagination defaults safely

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Send GET /products?page=-1&per_page=5.
   - expect: The response status is 200.
   - expect: The body.current_page is 1.
   - expect: The body.data is an array.

2. Send GET /products?page=abc&per_page=5.
   - expect: The response status is 200.
   - expect: The body.current_page is 1.
   - expect: The body.data is an array.

3. Send GET /products?page=1&per_page=0.
   - expect: The response status is 200.
   - expect: The body.current_page is 1.
   - expect: The body.data is an array.

4. Send GET /products?page=1&per_page=999999.
   - expect: The response status is 200.
   - expect: The body.data is an array.
   - expect: The response body contains no stack trace or exception details.

#### 1.10. GET /products rejects malformed resource ID

**File:** `tests/api/products.spec.ts`

**Steps:**

1. Send unauthenticated GET /products/not-a-ulid.
   - expect: The response status is 404.
   - expect: The body.message equals Requested item not found.
   - expect: The response body contains no stack trace or exception details.

### 2. Product Specs

**Seed:** `https://api.practicesoftwaretesting.com/api/documentation`

#### 2.1. GET /product-specs/names returns public spec names

**File:** `tests/api/product-specs.spec.ts`

**Steps:**

1. Send unauthenticated GET /product-specs/names.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every item contains the spec-name and spec-value fields with string or array types allowed by the observed live contract.
   - expect: The body contains no backend stack trace.

2. Resolve one valid productId from GET /products?per_page=1.
   - expect: The setup response status is 200.
   - expect: The setup product id is a string.

3. Send unauthenticated GET /products/{productId}/specs.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every spec contains id, product_id, spec_name, spec_value, and spec_unit.
   - expect: Every spec.product_id equals the requested productId.

#### 2.2. Unauthenticated product spec write is rejected

**File:** `tests/api/product-specs.spec.ts`

**Steps:**

1. Resolve a valid productId from GET /products?per_page=1.
   - expect: The setup response status is 200.

2. Send POST /products/{productId}/specs with no Authorization header and a synthetic empty JSON body.
   - expect: The response status is 401.
   - expect: The body.message equals Unauthorized.
   - expect: Shared product state is unchanged by the write attempt.

3. Send POST /product-specs with no Authorization header and a synthetic empty JSON body.
   - expect: The response status is 404.
   - expect: The body.message equals Resource not found.
   - expect: No shared product-spec state is created.

#### 2.3. Product spec POST validation without authentication

**File:** `tests/api/product-specs.spec.ts`

**Steps:**

1. Send POST /product-specs with no Authorization header and body {"product_id":"01M8VMANPMDSMBD9WRJ64E2WT3","spec_name":"Weight","spec_value":"1.5","spec_unit":"kg"}.
   - expect: The response status is 404.
   - expect: The body.message equals Resource not found.
   - expect: No shared product-spec state is created.

### 3. Categories

**Seed:** `https://api.practicesoftwaretesting.com/api/documentation`

#### 3.1. GET /categories default list contract

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Send unauthenticated GET /categories.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every category contains id, name, slug, and parent_id.
   - expect: The id, name, and slug fields are strings.
   - expect: The parent_id field is a string or null.

#### 3.2. GET /categories/{categoryId} complete lookup

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Resolve a valid categoryId from GET /categories.
   - expect: The setup response status is 200.
   - expect: A category id string is available.

2. Send unauthenticated GET /categories/{categoryId}.
   - expect: The response status is 404.
   - expect: The body.message equals Method is not allowed for the requested route.

3. Send unauthenticated GET /categories/tree/{categoryId}.
   - expect: The response status is 200.
   - expect: The body.id equals the requested categoryId.
   - expect: The body contains id, parent_id, name, slug, and sub_categories.
   - expect: The sub_categories field is an array.
   - expect: Every sub-category parent_id equals the requested categoryId or equals the sub-category parent id established by the returned hierarchy.

#### 3.3. GET /categories/tree hierarchy integrity

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Send unauthenticated GET /categories/tree.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every root node parent_id is null.
   - expect: Every node contains id, parent_id, name, slug, and sub_categories.
   - expect: For every sub-category, sub_categories is an array.
   - expect: For every sub-category, parent_id equals the id of its containing parent node.
   - expect: No node id is duplicated within its returned hierarchy.

2. Resolve a valid category slug and send GET /categories/tree?by_category_slug={slug}.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: No returned node has a parent_id that contradicts the returned containing parent chain.

#### 3.4. GET /categories/search

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Resolve a search fragment from a live top-level category name.
   - expect: The setup category name is a non-empty string.
   - expect: The fragment is non-empty.

2. Send unauthenticated GET /categories/search?q={fragment}.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every returned category name contains the fragment using a case-insensitive match.
   - expect: Every returned category contains id, name, slug, parent_id, and sub_categories.

#### 3.5. GET /categories malformed and missing lookup

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Send unauthenticated GET /categories/not-a-ulid.
   - expect: The live route behavior is 405 for this path.
   - expect: The response status is 405.
   - expect: The body.message equals Method is not allowed for the requested route.

#### 3.6. Unauthenticated category mutation is rejected

**File:** `tests/api/categories.spec.ts`

**Steps:**

1. Send POST /categories with no Authorization header and a synthetic empty JSON body.
   - expect: The response status is 405.
   - expect: The body.message equals Method is not allowed for the requested route.
   - expect: No category state is created.

### 4. Brands

**Seed:** `https://api.practicesoftwaretesting.com/api/documentation`

#### 4.1. GET /brands default list contract

**File:** `tests/api/brands.spec.ts`

**Steps:**

1. Send unauthenticated GET /brands.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every brand contains id, name, and slug.
   - expect: The id, name, and slug fields are strings.

#### 4.2. GET /brands/{brandId} complete lookup

**File:** `tests/api/brands.spec.ts`

**Steps:**

1. Resolve a valid brandId from GET /brands.
   - expect: The setup response status is 200.
   - expect: A brand id string is available.

2. Send unauthenticated GET /brands/{brandId}.
   - expect: The response status is 200.
   - expect: The body.id equals the requested brandId.
   - expect: The body.name is a string.
   - expect: The body.slug is a string.

#### 4.3. GET /brands/search

**File:** `tests/api/brands.spec.ts`

**Steps:**

1. Resolve a search fragment from a live brand name.
   - expect: The setup brand name is a non-empty string.
   - expect: The fragment is non-empty.

2. Send unauthenticated GET /brands/search?q={fragment}.
   - expect: The response status is 200.
   - expect: The body is an array.
   - expect: Every returned brand name contains the fragment using a case-insensitive match.
   - expect: Every returned brand contains id, name, and slug.

#### 4.4. GET /brands malformed or nonexistent ID

**File:** `tests/api/brands.spec.ts`

**Steps:**

1. Send unauthenticated GET /brands/not-a-ulid.
   - expect: The response status is 404.
   - expect: The body.message equals Requested item not found.
   - expect: The response body contains no stack trace or exception details.

#### 4.5. Unauthenticated brand mutation is rejected

**File:** `tests/api/brands.spec.ts`

**Steps:**

1. Send POST /brands with no Authorization header and a synthetic empty JSON body.
   - expect: The response status is 405.
   - expect: The body.message equals Method is not allowed for the requested route.
   - expect: No brand state is created.

### 5. Cross-Domain Security and Contract Boundaries

**Seed:** `https://api.practicesoftwaretesting.com/api/documentation`

#### 5.1. Unauthenticated products mutation is rejected

**File:** `tests/api/catalogue-read-protection.spec.ts`

**Steps:**

1. Send POST /products with no Authorization header and a synthetic body containing no real credentials or personal data.
   - expect: The response status is 422.
   - expect: The body.name equals an array containing The name field is required.
   - expect: The body.price equals an array containing The price field is required.
   - expect: The body.category_id equals an array containing The category id field is required.
   - expect: The body.brand_id equals an array containing The brand id field is required.
   - expect: No product state is created.

#### 5.2. Product write requests expose no stack trace

**File:** `tests/api/catalogue-read-protection.spec.ts`

**Steps:**

1. Send POST /products with no Authorization header and body {}.
   - expect: The response status is 422.
   - expect: The response body contains no backend stack trace or exception details.
   - expect: No product state is created.

#### 5.3. Invalid numeric query types remain safe

**File:** `tests/api/catalogue-read-protection.spec.ts`

**Steps:**

1. Send GET /products?page=abc&per_page=5.
   - expect: The response status is 200.
   - expect: The body.current_page is 1.
   - expect: The body.data is an array.
   - expect: The response body contains no backend stack trace or exception details.

2. Send GET /products?page=1&per_page=abc.
   - expect: The response status is 200.
   - expect: The body.current_page is 1.
   - expect: The body.data is an array.
   - expect: The response body contains no backend stack trace or exception details.

#### 5.4. Type mismatch resource lookups fail safely

**File:** `tests/api/catalogue-read-protection.spec.ts`

**Steps:**

1. Send GET /products/not-a-ulid.
   - expect: The response status is 404.
   - expect: The body.message equals Requested item not found.
   - expect: The response body contains no backend stack trace.

2. Send GET /brands/not-a-ulid.
   - expect: The response status is 404.
   - expect: The body.message equals Requested item not found.
   - expect: The response body contains no backend stack trace.

3. Send GET /categories/not-a-ulid.
   - expect: The response status is 405.
   - expect: The body.message equals Method is not allowed for the requested route.
   - expect: The response body contains no backend stack trace.
