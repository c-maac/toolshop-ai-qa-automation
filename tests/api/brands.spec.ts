import { test, expect } from "@playwright/test";
import {
  assertBrand,
  assertBrandArray,
  assertNoBackendDetails,
} from "../../src/schema-helpers";

const apiBase = "https://api.practicesoftwaretesting.com";

test.describe("Brands API", () => {
  test("GET /brands returns the default list contract", async ({ request }) => {
    const response = await request.get(`${apiBase}/brands`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertBrandArray(body);
  });

  test("GET /brands/{brandId} returns a complete lookup", async ({
    request,
  }) => {
    const brands = await request.get(`${apiBase}/brands`);
    expect(brands.status()).toBe(200);
    const brandList = await brands.json();
    const brandId = brandList.find(
      (brand: { id?: unknown }) => typeof brand.id === "string",
    )?.id;
    expect(typeof brandId).toBe("string");

    const response = await request.get(`${apiBase}/brands/${brandId}`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertBrand(body);
    expect(body.id).toBe(brandId);
  });

  test("GET /brands/search matches a live brand name", async ({ request }) => {
    const brands = await request.get(`${apiBase}/brands`);
    expect(brands.status()).toBe(200);
    const brandList = await brands.json();
    const fragment = brandList[0].name.match(/[A-Za-z0-9]+/)?.[0];
    expect(typeof fragment).toBe("string");

    const response = await request.get(
      `${apiBase}/brands/search?q=${encodeURIComponent(fragment)}`,
    );
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertBrandArray(body);
    for (const brand of body) {
      expect(brand.name.toLowerCase()).toContain(fragment.toLowerCase());
    }
  });

  test("GET /brands rejects malformed or nonexistent IDs", async ({
    request,
  }) => {
    const response = await request.get(`${apiBase}/brands/not-a-ulid`);
    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.message).toBe("Requested item not found");
    assertNoBackendDetails(body);
  });
});
