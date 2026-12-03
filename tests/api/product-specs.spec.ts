import { test, expect } from "@playwright/test";
import {
  assertProductSpecNameArray,
  assertProductSpecArray,
  assertNoBackendDetails,
} from "../../src/schema-helpers";

const apiBase = "https://api.practicesoftwaretesting.com";

test.describe("Product specs API", () => {
  test("GET /product-specs/names and product specs are public contracts", async ({
    request,
  }) => {
    const names = await request.get(`${apiBase}/product-specs/names`);
    expect(names.status()).toBe(200);
    const namesBody = await names.json();
    assertProductSpecNameArray(namesBody);
    assertNoBackendDetails(namesBody);

    const setup = await request.get(`${apiBase}/products?per_page=1`);
    expect(setup.status()).toBe(200);
    const setupBody = await setup.json();
    const productId = setupBody.data[0].id;
    expect(typeof productId).toBe("string");

    const specs = await request.get(`${apiBase}/products/${productId}/specs`);
    expect(specs.status()).toBe(200);
    const specsBody = await specs.json();
    assertProductSpecArray(specsBody);
    for (const spec of specsBody) {
      expect(spec.product_id).toBe(productId);
    }
  });

  test("Unauthenticated product spec writes are rejected", async ({
    request,
  }) => {
    const setup = await request.get(`${apiBase}/products?per_page=1`);
    expect(setup.status()).toBe(200);
    const setupBody = await setup.json();
    const productId = setupBody.data[0].id;

    const nestedWrite = await request.post(
      `${apiBase}/products/${productId}/specs`,
      { data: {} },
    );
    expect(nestedWrite.status()).toBe(401);
    expect((await nestedWrite.json()).message).toBe("Unauthorized");

    const write = await request.post(`${apiBase}/product-specs`, { data: {} });
    expect(write.status()).toBe(404);
    expect((await write.json()).message).toBe("Resource not found");
  });
});
