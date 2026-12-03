import { test, expect } from "@playwright/test";
import {
  assertCategoryArray,
  assertCategorySearchArray,
  assertCategoryTree,
  assertCategoryTreeArray,
} from "../../src/schema-helpers";

const apiBase = "https://api.practicesoftwaretesting.com";

test.describe("Categories API", () => {
  test("GET /categories returns the default list contract", async ({
    request,
  }) => {
    const response = await request.get(`${apiBase}/categories`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertCategoryArray(body);
    expect(body.length).toBeGreaterThan(0);
  });

  test("GET /categories/{categoryId} and category tree lookup behave correctly", async ({
    request,
  }) => {
    const categories = await request.get(`${apiBase}/categories`);
    expect(categories.status()).toBe(200);
    const categoryList = await categories.json();
    const categoryId = categoryList.find(
      (category: { id?: unknown }) => typeof category.id === "string",
    )?.id;
    expect(typeof categoryId).toBe("string");

    const single = await request.get(`${apiBase}/categories/${categoryId}`);
    expect(single.status()).toBe(405);
    expect((await single.json()).message).toBe(
      "Method is not allowed for the requested route",
    );

    const tree = await request.get(`${apiBase}/categories/tree/${categoryId}`);
    expect(tree.status()).toBe(200);
    const treeBody = await tree.json();
    assertCategoryTree(treeBody);
    expect(treeBody.id).toBe(categoryId);
  });

  test("GET /categories/tree preserves hierarchy integrity", async ({
    request,
  }) => {
    const response = await request.get(`${apiBase}/categories/tree`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertCategoryTreeArray(body);
    const ids = new Set<string>();
    const walk = (node: any, expectedParentId: string | null) => {
      assertCategoryTree(node);
      expect(node.parent_id).toBe(expectedParentId);
      expect(ids.has(node.id)).toBe(false);
      ids.add(node.id);
      for (const child of node.sub_categories) walk(child, node.id);
    };
    for (const root of body) walk(root, null);

    const slug = body[0].slug;
    const filtered = await request.get(
      `${apiBase}/categories/tree?by_category_slug=${encodeURIComponent(slug)}`,
    );
    expect(filtered.status()).toBe(200);
    const filteredBody = await filtered.json();
    assertCategoryTreeArray(filteredBody);
    const filteredIds = new Set<string>();
    for (const root of filteredBody) {
      expect(root.parent_id).toBeNull();
      const walkFiltered = (node: any, expectedParentId: string | null) => {
        assertCategoryTree(node);
        expect(node.parent_id).toBe(expectedParentId);
        expect(filteredIds.has(node.id)).toBe(false);
        filteredIds.add(node.id);
        for (const child of node.sub_categories) walkFiltered(child, node.id);
      };
      walkFiltered(root, null);
    }
  });

  test("GET /categories/search matches a live top-level category name", async ({
    request,
  }) => {
    const categories = await request.get(`${apiBase}/categories`);
    expect(categories.status()).toBe(200);
    const categoryList = await categories.json();
    const topLevel = categoryList.find(
      (category: { parent_id: string | null }) => category.parent_id === null,
    );
    const fragment = topLevel.name.match(/[A-Za-z0-9]+/)?.[0];
    expect(typeof fragment).toBe("string");

    const response = await request.get(
      `${apiBase}/categories/search?q=${encodeURIComponent(fragment)}`,
    );
    expect(response.status()).toBe(200);
    const body = await response.json();
    assertCategorySearchArray(body);
    for (const category of body) {
      expect(category.name.toLowerCase()).toContain(fragment.toLowerCase());
    }
  });

  test("GET /categories malformed lookup is rejected safely", async ({
    request,
  }) => {
    const response = await request.get(`${apiBase}/categories/not-a-ulid`);
    expect(response.status()).toBe(405);
    expect((await response.json()).message).toBe(
      "Method is not allowed for the requested route",
    );
  });
});
