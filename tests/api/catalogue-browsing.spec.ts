import { test, expect } from "@playwright/test";

test.use({ baseURL: "https://api.practicesoftwaretesting.com" });

type PaginatedProducts = {
  current_page: number;
  data: Array<{
    id: string;
    name: string;
    price: number;
    category: { id: string; name: string; slug: string };
    brand: { id: string; name: string; slug: string };
  }>;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
};

test.describe("Catalogue API", () => {
  test("retrieve the first product page", async ({ request }) => {
    const response = await request.get("/products?page=1");
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.current_page).toBe(1);
    expect(typeof body.per_page).toBe("number");
    expect(typeof body.total).toBe("number");
    expect(typeof body.last_page).toBe("number");

    for (const product of body.data) {
      expect(typeof product.id).toBe("string");
      expect(typeof product.name).toBe("string");
      expect(typeof product.price).toBe("number");
      expect(typeof product.category).toBe("object");
      expect(typeof product.brand).toBe("object");
    }
  });

  test("retrieve a positive keyword search", async ({ request }) => {
    const response = await request.get("/products/search", {
      params: { q: "hammer", page: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.total).toBeGreaterThan(0);
    expect(body.current_page).toBe(1);
    for (const product of body.data) {
      expect(product.name.toLowerCase()).toContain("hammer");
      expect(typeof product.id).toBe("string");
      expect(typeof product.price).toBe("number");
      expect(typeof product.category).toBe("object");
      expect(typeof product.brand).toBe("object");
    }
  });

  test("retrieve an empty keyword search", async ({ request }) => {
    const response = await request.get("/products/search", {
      params: { q: "zzzz-no-such-catalogue-item", page: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(body.data).toEqual([]);
    expect(body.total).toBe(0);
    expect(body.current_page).toBe(1);
  });

  test("filter products by brand", async ({ request }) => {
    const brandsResponse = await request.get("/brands");
    expect(brandsResponse.status()).toBe(200);
    const brands = await brandsResponse.json() as Array<{ id: string }>;
    expect(brands.length).toBeGreaterThan(0);

    const brandId = brands[0].id;
    const response = await request.get("/products", {
      params: { by_brand: brandId, page: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.current_page).toBe(1);
    for (const product of body.data) {
      expect(product.brand.id).toBe(brandId);
    }
  });

  test("filter products by category", async ({ request }) => {
    const treeResponse = await request.get("/categories/tree");
    expect(treeResponse.status()).toBe(200);
    const tree = await treeResponse.json() as Array<{
      id: string;
      sub_categories: Array<{ id: string }>;
    }>;
    const categoryId = tree[0].sub_categories[0]?.id ?? tree[0].id;

    const response = await request.get("/products", {
      params: { by_category: categoryId, page: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.current_page).toBe(1);
    for (const product of body.data) {
      expect(product.category.id).toBe(categoryId);
    }
  });

  test("combine price range and ascending sorting", async ({ request }) => {
    const catalogueResponse = await request.get("/products?page=1");
    expect(catalogueResponse.status()).toBe(200);
    const catalogue = await catalogueResponse.json() as PaginatedProducts;
    const samplePrice = catalogue.data[0].price;
    const minimum = Math.floor(samplePrice);
    const maximum = Math.ceil(samplePrice);

    const response = await request.get("/products", {
      params: {
        between: `price,${minimum},${maximum}`,
        sort: "price,asc",
        page: 1,
      },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.current_page).toBe(1);
    for (const product of body.data) {
      expect(product.price).toBeGreaterThanOrEqual(minimum);
      expect(product.price).toBeLessThanOrEqual(maximum);
    }
    for (let index = 1; index < body.data.length; index++) {
      expect(body.data[index].price).toBeGreaterThanOrEqual(body.data[index - 1].price);
    }
  });

  test("retrieve a later product page in ascending price order", async ({ request }) => {
    const response = await request.get("/products", {
      params: { sort: "price,asc", page: 2 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(body.current_page).toBe(2);
    expect(Array.isArray(body.data)).toBe(true);
    for (let index = 1; index < body.data.length; index++) {
      expect(body.data[index].price).toBeGreaterThanOrEqual(body.data[index - 1].price);
    }
  });

  test("retrieve an out-of-range page", async ({ request }) => {
    const response = await request.get("/products?page=999");
    expect(response.status()).toBe(200);

    const body = await response.json() as PaginatedProducts;
    expect(body.current_page).toBe(999);
    expect(body.data).toEqual([]);
    expect(typeof body.total).toBe("number");
    expect(typeof body.last_page).toBe("number");
  });

  test("retrieve product detail", async ({ request }) => {
    const catalogueResponse = await request.get("/products?page=1");
    expect(catalogueResponse.status()).toBe(200);
    const catalogue = await catalogueResponse.json() as PaginatedProducts;
    expect(catalogue.data.length).toBeGreaterThan(0);

    const productId = catalogue.data[0].id;
    const response = await request.get(`/products/${productId}`);
    expect(response.status()).toBe(200);

    const product = await response.json();
    expect(product.id).toBe(productId);
    expect(typeof product.name).toBe("string");
    expect(typeof product.price).toBe("number");
    expect(typeof product.brand).toBe("object");
    expect(typeof product.category).toBe("object");
  });

  test("reject an unknown product ID", async ({ request }) => {
    const response = await request.get("/products/not-a-real-product-id");
    expect(response.status()).toBe(404);

    const body = await response.json();
    expect(body.message).toBe("Requested item not found");
  });

  test("retrieve category and brand reference data", async ({ request }) => {
    const categoriesResponse = await request.get("/categories/tree");
    expect(categoriesResponse.status()).toBe(200);
    const categories = await categoriesResponse.json() as Array<{
      id: string;
      name: string;
      slug: string;
      sub_categories: Array<{ id: string; name: string; slug: string }>;
    }>;
    expect(Array.isArray(categories)).toBe(true);
    for (const category of categories) {
      expect(typeof category.id).toBe("string");
      expect(typeof category.name).toBe("string");
      expect(typeof category.slug).toBe("string");
      expect(Array.isArray(category.sub_categories)).toBe(true);
    }

    const brandsResponse = await request.get("/brands");
    expect(brandsResponse.status()).toBe(200);
    const brands = await brandsResponse.json() as Array<{
      id: string;
      name: string;
      slug: string;
    }>;
    expect(Array.isArray(brands)).toBe(true);
    for (const brand of brands) {
      expect(typeof brand.id).toBe("string");
      expect(typeof brand.name).toBe("string");
      expect(typeof brand.slug).toBe("string");
    }
  });
});
