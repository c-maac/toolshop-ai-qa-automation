# Test Scope: Products & Catalogue API

## Overview

Validate the public, unauthenticated read-only API contract for the Toolshop
product catalogue across the **Products**, **Product Specs**, **Categories**,
and **Brands** resource domains, ensuring robust handling of happy paths,
multi-parameter intersections, sorting persistence, and error resilience.

## In-Scope Resources

All public, unauthenticated `GET` endpoints documented in Swagger under these
four resource domains:

- **Products (`/products`):** Listing, filtering, sorting, search, single
  product lookup, and related products
- **Product Specs (`/product-specs`):** Public read endpoints documented
  under the `Product Spec` Swagger tag
- **Categories (`/categories`):** Flat listing, tree hierarchy, search, and
  single category lookup
- **Brands (`/brands`):** Listing, search, and single brand lookup

## Out of Scope

- Authenticated admin write operations (`POST`, `PUT`, `PATCH`, `DELETE`) on
  products, product specs, categories, or brands (mutating shared reference
  data is excluded)
- Cart, checkout, invoice, user registration/login, favorites, and contact
  endpoints
- UI E2E browser testing (covered separately in UI user-journey scopes)

## Priority coverage areas

The planner must evaluate and cover these baseline happy paths and high-risk
areas first before expanding to other Swagger-documented contract behaviors:

1. **Core Happy Paths (Baseline Contracts):**
   - Verify default pagination and structure of `GET` list endpoints across
     Products, Product Specs, Categories, and Brands.
   - Verify single-resource lookups (`GET /{resource}/{id}`) return complete
     attributes and expected nested objects.
   - Verify `/categories/tree` preserves parent-child hierarchy and avoids
     malformed or orphaned nodes.

2. **Multi-Parameter Filtering and Sorting Interactions (High Risk):**
   - Verify simultaneous application of multi-criteria filters (combining
     category ID, brand ID, price range, and rental flags) without triggering
     SQL/ORM exceptions (`500`) or silent filter drops.
   - Verify valid sort parameters (price asc/desc, name) correctly order the
     returned item array.
   - **Sorting Persistence:** Verify that active sort orders (e.g., price
     descending) remain strictly consistent across subsequent pagination
     requests (e.g., navigating from `page=1` to `page=2`).
   - **Exclusive/Non-Existent Combinations:** Verify that filtering by valid
     categories combined with non-existent or mutually exclusive brand IDs
     gracefully returns a `200 OK` with an empty result set (`[]`) rather than
     crashing or returning unfiltered data.

3. **Pagination and Boundary Abuse (High Risk):**
   - Verify behavior under edge-case pagination inputs (e.g., negative page
     numbers, zero limits, non-numeric offsets, or excessively large limits)
     returns appropriate `400`/`422` validation errors or safe defaults rather
     than resource exhaustion.

4. **Type Mismatch and Parameter Pollution (High Risk):**
   - Verify API robustness against malformed query parameters and invalid data
     types (e.g., passing alphanumeric strings into numeric/ULID ID lookups
     or invalid query types).
   - Ensure clean validation failure responses (`400 Bad Request` or
     `422 Unprocessable Entity`) without exposing backend stack traces.

5. **Contract Schema & Mandatory Field Integrity:**
   - Verify response schemas contain all mandatory fields and expected data
     types (preventing downstream client crashes or contract drift).

6. **Unauthenticated Write Protection (Security Boundary):**
   - Verify unauthenticated mutation attempts (`POST /products`,
     `POST /product-specs`) are properly rejected (`401 Unauthorized`) without
     modifying shared state.

## Constraints & Test Data Rules

- Run strictly as unauthenticated requests (no `Authorization` header).
- Do not hardcode volatile product, spec, category, or brand IDs; resolve valid
  IDs dynamically from `GET` list endpoints during test execution.
- Keep request volume low in accordance with public-application usage rules.
