import { expect } from "@playwright/test";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function expectObjectField(
  object: Record<string, unknown>,
  field: string,
  type: "string" | "number" | "boolean" | "object" | "array" | "string-or-null"
): void {
  expect(object).toHaveProperty(field);
  const value = object[field];
  if (type === "string") expect(typeof value).toBe("string");
  if (type === "number") expect(typeof value).toBe("number");
  if (type === "boolean") expect(typeof value).toBe("boolean");
  if (type === "object") expect(isObject(value)).toBe(true);
  if (type === "array") expect(Array.isArray(value)).toBe(true);
  if (type === "string-or-null") {
    expect(typeof value === "string" || value === null).toBe(true);
  }
}

export function assertProductImage(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const image = value as Record<string, unknown>;
  for (const field of ["id", "by_name", "by_url", "source_name", "source_url", "file_name", "title"]) {
    expectObjectField(image, field, "string");
  }
}

export function assertProduct(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const product = value as Record<string, unknown>;
  for (const field of ["id", "name", "description"]) {
    expectObjectField(product, field, "string");
  }
  expectObjectField(product, "price", "number");
  for (const field of ["is_location_offer", "is_rental", "in_stock", "is_eco_friendly"]) {
    expectObjectField(product, field, "boolean");
  }
  expectObjectField(product, "product_image", "object");
  assertProductImage(product.product_image);
  expectObjectField(product, "brand", "object");
  expectObjectField(product, "category", "object");
  assertBrand(product.brand);
  assertCategory(product.category);
}

export function assertProductArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const product of value as unknown[]) assertProduct(product);
}

export function assertPaginatedProductResponse(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const body = value as Record<string, unknown>;
  for (const field of ["current_page", "per_page", "last_page", "total"]) {
    expectObjectField(body, field, "number");
  }
  for (const field of ["from", "to"]) {
    expect(body[field] === null || typeof body[field] === "number").toBe(true);
  }
  expectObjectField(body, "data", "array");
  assertProductArray(body.data);
}

export function assertProductDetail(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const product = value as Record<string, unknown>;
  assertProduct(product);
  expectObjectField(product, "co2_rating", "string");
  expectObjectField(product, "specs", "array");
  for (const spec of product.specs as unknown[]) assertProductSpec(spec);
}

export function assertProductSpec(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const spec = value as Record<string, unknown>;
  for (const field of ["id", "product_id", "spec_name", "spec_value"]) {
    expectObjectField(spec, field, "string");
  }
  expectObjectField(spec, "spec_unit", "string-or-null");
}

export function assertProductSpecArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const spec of value as unknown[]) assertProductSpec(spec);
}

export function assertProductSpecName(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const item = value as Record<string, unknown>;
  expectObjectField(item, "name", "string");
  expectObjectField(item, "values", "array");
  for (const entry of item.values as unknown[]) expect(typeof entry).toBe("string");
  expectObjectField(item, "unit", "string-or-null");
}

export function assertProductSpecNameArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const item of value as unknown[]) assertProductSpecName(item);
}

export function assertBrand(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const brand = value as Record<string, unknown>;
  expectObjectField(brand, "id", "string");
  expectObjectField(brand, "name", "string");
  if (Object.prototype.hasOwnProperty.call(brand, "slug")) {
    expectObjectField(brand, "slug", "string");
  }
}

export function assertBrandArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const brand of value as unknown[]) assertBrand(brand);
}

export function assertCategory(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const category = value as Record<string, unknown>;
  expectObjectField(category, "id", "string");
  expectObjectField(category, "name", "string");
  if (Object.prototype.hasOwnProperty.call(category, "slug")) {
    expectObjectField(category, "slug", "string");
  }
  if (Object.prototype.hasOwnProperty.call(category, "parent_id")) {
    expectObjectField(category, "parent_id", "string-or-null");
  }
}

export function assertCategoryArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const category of value as unknown[]) assertCategory(category);
}

export function assertCategorySearchArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const category of value as unknown[]) {
    assertCategory(category);
    expect(isObject(category)).toBe(true);
    const categoryObject = category as Record<string, unknown>;
    expectObjectField(categoryObject, "sub_categories", "array");
  }
}

export function assertCategoryTree(value: unknown): void {
  expect(isObject(value)).toBe(true);
  const category = value as Record<string, unknown>;
  expectObjectField(category, "id", "string");
  expectObjectField(category, "name", "string");
  expectObjectField(category, "slug", "string");
  expectObjectField(category, "parent_id", "string-or-null");
  expectObjectField(category, "sub_categories", "array");
  for (const child of category.sub_categories as unknown[]) assertCategoryTree(child);
}

export function assertCategoryTreeArray(value: unknown): void {
  expect(Array.isArray(value)).toBe(true);
  for (const root of value as unknown[]) assertCategoryTree(root);
}

export function assertNoBackendDetails(value: unknown): void {
  expect(JSON.stringify(value)).not.toMatch(/stack trace|exception details|traceback/i);
}