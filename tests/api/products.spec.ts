import { test, expect } from "@playwright/test";
import {
  assertPaginatedProductResponse,
  assertProductDetail,
  assertProductArray,
  assertProductSpecArray,
  assertNoBackendDetails,
} from "../../src/schema-helpers";

const apiBase = "https://api.practicesoftwaretesting.com";

test.describe("Products catalogue API", () => {
  test("GET /products returns default pagination contract", async ({
    request,
  }) => {
    const response = await request.get(`${apiBase}/products`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.current_page).toBe(1);
    assertPaginatedProductResponse(body);
    expect(body.data.length).toBeGreaterThan(0);
  });

  test("GET /products/{productId} returns complete lookup", async ({
    request,
  }) => {
    const setup = await request.get(`${apiBase}/products?per_page=1`);
    expect(setup.status()).toBe(200);
    const setupBody = await setup.json();
    const productId = setupBody.data[0].id;
    expect(typeof productId).toBe("string");

    const response = await request.get(`${apiBase}/products/${productId}`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertProductDetail(body);
    expect(body.id).toBe(productId);
  });

  test("GET /products/{productId}/related and specs return nested contracts", async ({
    request,
  }) => {
    const setup = await request.get(`${apiBase}/products?per_page=1`);
    expect(setup.status()).toBe(200);
    const setupBody = await setup.json();
    const productId = setupBody.data[0].id;

    const related = await request.get(
      `${apiBase}/products/${productId}/related`,
    );
    expect(related.status()).toBe(200);
    const relatedBody = await related.json();
    assertProductArray(relatedBody);

    const specs = await request.get(`${apiBase}/products/${productId}/specs`);
    expect(specs.status()).toBe(200);
    const specsBody = await specs.json();
    assertProductSpecArray(specsBody);
    for (const spec of specsBody) {
      expect(spec.product_id).toBe(productId);
    }
  });

  test("GET /products applies all filters as an intersection", async ({
    request,
  }) => {
    const [categoriesResponse, brandsResponse] = await Promise.all([
      request.get(`${apiBase}/categories`),
      request.get(`${apiBase}/brands`),
    ]);
    expect(categoriesResponse.status()).toBe(200);
    expect(brandsResponse.status()).toBe(200);
    const categories = await categoriesResponse.json();
    const brands = await brandsResponse.json();
    expect(categories.length).toBeGreaterThan(0);
    expect(brands.length).toBeGreaterThan(0);

    const categoryId = categories.find(
      (category: { id?: unknown }) => typeof category.id === "string",
    ).id;
    const brandId = brands.find(
      (brand: { id?: unknown }) => typeof brand.id === "string",
    ).id;
    const response = await request.get(`${apiBase}/products`, {
      params: {
        by_category: categoryId,
        by_brand: brandId,
        between: "1,1000",
        is_rental: "false",
        sort: "price,asc",
        page: "1",
        per_page: "5",
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertPaginatedProductResponse(body);
    for (const product of body.data) {
      expect(product.category.id).toBe(categoryId);
      expect(product.brand.id).toBe(brandId);
      expect(product.price).toBeGreaterThanOrEqual(1);
      expect(product.price).toBeLessThanOrEqual(1000);
      expect(product.is_rental).toBe(false);
    }
  });

  test("GET /products excludes mutually exclusive category and brand", async ({
    request,
  }) => {
    const categories = await request.get(`${apiBase}/categories`);
    expect(categories.status()).toBe(200);
    const categoryList = await categories.json();
    expect(categoryList.length).toBeGreaterThan(0);
    const categoryId = categoryList.find(
      (category: { id?: unknown }) => typeof category.id === "string",
    ).id;
    const missingBrandId = "01M8VMANPMDSMBD9WRJ64E2WT3";
    const missingBrand = await request.get(
      `${apiBase}/brands/${missingBrandId}`,
    );
    expect(missingBrand.status()).toBe(404);

    const response = await request.get(`${apiBase}/products`, {
      params: {
        by_category: categoryId,
        by_brand: missingBrandId,
        page: "1",
        per_page: "5",
      },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertPaginatedProductResponse(body);
    expect(body.data).toHaveLength(0);
    expect(body.total).toBe(0);
  });

  test("GET /products supports valid price and name sort orders", async ({
    request,
  }) => {
    for (const sort of ["price,asc", "price,desc", "name,asc"]) {
      const response = await request.get(`${apiBase}/products`, {
        params: { sort, page: "1", per_page: "5" },
      });
      expect(response.status()).toBe(200);
      const body = await response.json();
      assertPaginatedProductResponse(body);
      if (sort === "price,asc") {
        for (let i = 1; i < body.data.length; i++) {
          expect(body.data[i].price).toBeGreaterThanOrEqual(
            body.data[i - 1].price,
          );
        }
      } else if (sort === "price,desc") {
        for (let i = 1; i < body.data.length; i++) {
          expect(body.data[i].price).toBeLessThanOrEqual(
            body.data[i - 1].price,
          );
        }
      } else {
        const names = body.data.map(
          (product: { name: string }) => product.name,
        );
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
      }
    }
  });

  test("GET /products keeps descending price sort across pages", async ({
    request,
  }) => {
    const pageOneResponse = await request.get(`${apiBase}/products`, {
      params: { sort: "price,desc", page: "1", per_page: "5" },
    });
    const pageTwoResponse = await request.get(`${apiBase}/products`, {
      params: { sort: "price,desc", page: "2", per_page: "5" },
    });
    expect(pageOneResponse.status()).toBe(200);
    expect(pageTwoResponse.status()).toBe(200);
    const pageOne = await pageOneResponse.json();
    const pageTwo = await pageTwoResponse.json();
    assertPaginatedProductResponse(pageOne);
    assertPaginatedProductResponse(pageTwo);
    const pageOneMax = Math.max(
      ...pageOne.data.map((product: { price: number }) => product.price),
    );
    const pageTwoMin = Math.min(
      ...pageTwo.data.map((product: { price: number }) => product.price),
    );
    expect(pageTwoMin).toBeLessThanOrEqual(pageOneMax);
    const pageOneIds = new Set(
      pageOne.data.map((product: { id: string }) => product.id),
    );
    expect(
      pageTwo.data.every(
        (product: { id: string }) => !pageOneIds.has(product.id),
      ),
    ).toBe(true);
  });

  test("GET /products/search matches a live product-name fragment", async ({
    request,
  }) => {
    const products = await request.get(`${apiBase}/products?per_page=1`);
    expect(products.status()).toBe(200);
    const body = await products.json();
    const fragment = body.data[0].name.match(/[A-Za-z0-9]+/)?.[0];
    expect(typeof fragment).toBe("string");
    expect(fragment.length).toBeGreaterThan(0);

    const response = await request.get(
      `${apiBase}/products/search?q=${encodeURIComponent(fragment)}&page=1`,
    );
    expect(response.status()).toBe(200);
    const searchBody = await response.json();
    assertPaginatedProductResponse(searchBody);
    for (const product of searchBody.data) {
      expect(product.name.toLowerCase()).toContain(fragment.toLowerCase());
    }
  });

  test("GET /products defaults malformed pagination safely", async ({
    request,
  }) => {
    for (const query of [
      "page=-1&per_page=5",
      "page=abc&per_page=5",
      "page=1&per_page=0",
    ]) {
      const response = await request.get(`${apiBase}/products?${query}`);
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.current_page).toBe(1);
      assertPaginatedProductResponse(body);
    }
  });

  test("GET /products tolerates a very large per-page value without exceptions", async ({
    request,
  }) => {
    const response = await request.get(
      `${apiBase}/products?page=1&per_page=999999`,
    );
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertPaginatedProductResponse(body);
    assertNoBackendDetails(body);
  });

  test("GET /products rejects malformed resource IDs", async ({ request }) => {
    const response = await request.get(`${apiBase}/products/not-a-ulid`);
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.message).toBe("Requested item not found");
    assertNoBackendDetails(body);
  });
});
