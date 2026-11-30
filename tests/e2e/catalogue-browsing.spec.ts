import { test, expect, type Locator, type Page } from "@playwright/test";

const productCard = (page: Page) =>
  page.locator('a[href^="/product/"]');

async function expectVisibleProductCards(page: Page): Promise<void> {
  await expect(productCard(page).first()).toBeVisible();
  const cards = productCard(page);
  for (let index = 0; index < await cards.count(); index++) {
    const card = cards.nth(index);
    await expect(card.locator("img").first()).toBeVisible();
    await expect(card.locator("h5").first()).toBeVisible();
  }
}

async function setPriceMaximum(page: Page, targetFraction: number): Promise<void> {
  const slider = page.getByRole("slider", { name: "ngx-slider" }).nth(1);
  const box = await slider.boundingBox();
  if (!box) throw new Error("The maximum price slider is not visible");

  await page.mouse.click(
    box.x + box.width * targetFraction,
    box.y + box.height / 2,
  );
}

async function setDefaultPriceRange(page: Page): Promise<void> {
  const sliders = page.getByRole("slider", { name: "ngx-slider" });
  const minimum = sliders.nth(0);
  const maximum = sliders.nth(1);

  for (const slider of [minimum, maximum]) {
    const box = await slider.boundingBox();
    if (!box) throw new Error("The price slider is not visible");
  }

  const minimumBox = await minimum.boundingBox();
  const maximumBox = await maximum.boundingBox();
  if (!minimumBox || !maximumBox) throw new Error("The price sliders are not visible");

  await page.mouse.click(minimumBox.x - 40, minimumBox.y + minimumBox.height / 2);
  await page.mouse.click(
    maximumBox.x + maximumBox.width + 40,
    maximumBox.y + maximumBox.height / 2,
  );
}

async function extractPrices(cards: Locator): Promise<number[]> {
  const prices: number[] = [];
  for (let index = 0; index < await cards.count(); index++) {
    const text = await cards.nth(index).innerText();
    const match = text.match(/\$(\d+(?:\.\d+)?)/);
    if (!match) throw new Error(`No visible price in product card: ${text}`);
    prices.push(Number(match[1]));
  }
  return prices;
}

test.describe("Catalogue browsing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("catalogue baseline and product navigation", async ({ page }) => {
    await expectVisibleProductCards(page);
    await expect(page.getByRole("button", { name: "Page-1", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Next", exact: true })).toBeVisible();

    const firstCard = productCard(page).first();
    const title = (await firstCard.locator("h5").first().innerText()).trim();
    const href = await firstCard.getAttribute("href");
    expect(href).toMatch(/^\/product\/[^/]+$/);

    await firstCard.click();
    await expect(page).toHaveURL(new RegExp(`/product/${href?.split("/").pop()}$`));
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  });

  test("keyword search and reset", async ({ page }) => {
    const pageButtons = page.getByRole("button", { name: /^Page-\d+$/ });
    await expect(pageButtons.first()).toBeVisible();
    const baselinePageCount = await pageButtons.count();
    const search = page.getByRole("textbox", { name: "Search" });
    await search.fill("hammer");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(page.getByRole("heading", { name: "Searched for: hammer", exact: true })).toBeVisible();
    const cards = productCard(page);
    await expect(cards.first()).toBeVisible();
    for (let index = 0; index < await cards.count(); index++) {
      await expect(cards.nth(index).locator("h5").first()).toContainText(/hammer/i);
    }
    await expect.poll(() => pageButtons.count()).toBeLessThan(baselinePageCount);

    await page.getByRole("button", { name: "X", exact: true }).click();
    await expect(search).toHaveValue("");
    await expectVisibleProductCards(page);
  });

  test("apply and clear sidebar filters", async ({ page }) => {
    const handTools = page.getByRole("checkbox", { name: "Hand Tools", exact: true });
    await handTools.check();
    await expect(handTools).toBeChecked();
    await expect(page.getByText("Hammer", { exact: true }).first()).toBeVisible();

    const brand = page.getByRole("checkbox", { name: "ForgeFlex Tools", exact: true });
    await brand.check();
    await expect(brand).toBeChecked();

    const eco = page.getByRole("checkbox", { name: "Show only eco-friendly products", exact: true });
    await eco.check();
    await expect(eco).toBeChecked();

    await setPriceMaximum(page, 0.5);
    await expect(productCard(page).first()).toBeVisible();
    const filteredCards = productCard(page);
    const prices = await extractPrices(filteredCards);
    expect(prices.every((price) => price <= 100)).toBe(true);

    await eco.uncheck();
    await expect(eco).not.toBeChecked();
    await brand.uncheck();
    await expect(brand).not.toBeChecked();
    await handTools.uncheck();
    await expect(handTools).not.toBeChecked();

    await setDefaultPriceRange(page);
    await expectVisibleProductCards(page);
  });

  test("filter resets pagination to Page 1", async ({ page }) => {
    const pageThree = page.getByRole("button", { name: "Page-3", exact: true });
    await pageThree.click();
    await expect(pageThree.locator("xpath=..")).toHaveAttribute("class", /active/);

    const handTools = page.getByRole("checkbox", { name: "Hand Tools", exact: true });
    await handTools.check();

    await expect(handTools).toBeChecked();
    await expect(
      page.getByRole("button", { name: "Page-1", exact: true }).locator("xpath=.."),
    ).toHaveAttribute("class", /active/);
  });

  test("sorting remains active across pagination", async ({ page }) => {
    const sort = page.getByRole("combobox", { name: "sort" });
    await sort.selectOption({ label: "Price (Low - High)" });
    await expect(sort).toHaveValue("price,asc");

    const prices = await extractPrices(productCard(page));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    await page.getByRole("button", { name: "Page-2", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Page-2", exact: true }).locator("xpath=.."),
    ).toHaveAttribute("class", /active/);
    await expect(sort).toHaveValue("price,asc");
  });

  test("empty search results feedback", async ({ page }) => {
    const term = "zzzz-no-such-catalogue-item";
    await page.getByRole("textbox", { name: "Search" }).fill(term);
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(page.getByRole("heading", { name: `Searched for: ${term}`, exact: true })).toBeVisible();
    await expect(page.getByText(`0 products found for '${term}'`, { exact: true })).toBeVisible();
    await expect(page.getByText("There are no products found.", { exact: true })).toBeVisible();
    await expect(productCard(page)).toHaveCount(0);
    await expect(page.getByRole("navigation")).not.toContainText("Page-");
  });

  test("refresh resets search and filters", async ({ page }) => {
    await page.getByRole("textbox", { name: "Search" }).fill("hammer");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Searched for: hammer", exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("textbox", { name: "Search" })).toHaveValue("");
    await expect(page.getByRole("heading", { name: "Searched for: hammer", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: "Page-1", exact: true })).toBeVisible();
    await expectVisibleProductCards(page);
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
  });
});
