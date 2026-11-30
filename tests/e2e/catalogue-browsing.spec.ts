import { test, expect, type Locator, type Page } from "@playwright/test";

const productCard = (page: Page) => page.locator('a[href^="/product/"]');

async function visibleProductHrefs(page: Page): Promise<(string | null)[]> {
  return productCard(page).evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
}

async function expectVisibleProductCards(page: Page): Promise<void> {
  await expect(productCard(page).first()).toBeVisible();
  const cards = productCard(page);
  for (let index = 0; index < (await cards.count()); index++) {
    const card = cards.nth(index);
    await expect(card.locator("img").first()).toBeVisible();
    await expect(card.locator("h5").first()).toBeVisible();
  }
}

async function setPriceMaximum(page: Page, targetPrice: number): Promise<void> {
  const slider = page.getByRole("slider", { name: "ngx-slider-max" });
  const target = Math.round(targetPrice);
  const minimum = Number(await slider.getAttribute("aria-valuemin"));
  const maximum = Number(await slider.getAttribute("aria-valuemax"));
  if (target < minimum || target > maximum) {
    throw new Error(`Price maximum ${target} is outside the slider range`);
  }

  await slider.press("Home");
  const startingValue = Number(await slider.getAttribute("aria-valuenow"));
  for (let value = startingValue + 1; value <= target; value++) {
    await slider.press("ArrowRight");
  }
  await expect(slider).toHaveAttribute("aria-valuenow", String(target));
}

async function setDefaultPriceRange(page: Page): Promise<void> {
  await setPriceMaximum(page, 100);
}

async function extractPrices(cards: Locator): Promise<number[]> {
  const prices: number[] = [];
  for (let index = 0; index < (await cards.count()); index++) {
    const text = await cards.nth(index).innerText();
    const match = text.match(/\$(\d+(?:\.\d+)?)/);
    if (!match) throw new Error(`No visible price in product card: ${text}`);
    prices.push(Number(match[1]));
  }
  return prices;
}

async function visiblePricesAreAscending(page: Page): Promise<boolean> {
  const cards = productCard(page);
  const prices: number[] = [];
  for (let index = 0; index < (await cards.count()); index++) {
    const text = await cards.nth(index).innerText();
    const match = text.match(/\$(\d+(?:\.\d+)?)/);
    if (!match) return false;
    prices.push(Number(match[1]));
  }

  return (
    prices.length > 1 &&
    prices.every((price, index) => index === 0 || price >= prices[index - 1])
  );
}

async function visibleProductsHavePrices(page: Page): Promise<boolean> {
  const cards = productCard(page);
  if ((await cards.count()) < 2) return false;
  for (let index = 0; index < (await cards.count()); index++) {
    if (!(await cards.nth(index).innerText()).match(/\$\d+(?:\.\d+)?/)) {
      return false;
    }
  }
  return true;
}

function isCatalogueProductsResponse(response: {
  url(): string;
}): boolean {
  const url = new URL(response.url());
  return (
    url.origin === "https://api.practicesoftwaretesting.com" &&
    url.pathname === "/products"
  );
}

test.describe("Catalogue browsing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("catalogue baseline and product navigation", async ({ page }) => {
    await expectVisibleProductCards(page);
    await expect(
      page.getByRole("button", { name: "Page-1", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Next", exact: true }),
    ).toBeVisible();

    const firstCard = productCard(page).first();
    const title = (await firstCard.locator("h5").first().innerText()).trim();
    const href = await firstCard.getAttribute("href");
    expect(href).toMatch(/^\/product\/[^/]+$/);

    await firstCard.click();
    await expect(page).toHaveURL(
      new RegExp(`/product/${href?.split("/").pop()}$`),
    );
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  });

  test("keyword search and reset", async ({ page }) => {
    const cards = productCard(page);
    await expect(cards.first()).toBeVisible();
    const baselineProducts = await cards.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    );
    const search = page.getByRole("textbox", { name: "Search" });
    await search.fill("hammer");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(
      page.getByRole("heading", { name: "Searched for: hammer", exact: true }),
    ).toBeVisible();
    await expect(cards.first()).toBeVisible();
    for (let index = 0; index < (await cards.count()); index++) {
      await expect(cards.nth(index).locator("h5").first()).toContainText(
        /hammer/i,
      );
    }

    await page.getByRole("button", { name: "X", exact: true }).click();
    await expect(search).toHaveValue("");
    await expect(
      page.getByRole("heading", { name: "Searched for: hammer", exact: true }),
    ).toBeHidden();
    await expect
      .poll(() =>
        cards.evaluateAll((links) =>
          links.map((link) => link.getAttribute("href")),
        ),
      )
      .toEqual(baselineProducts);
  });

  test("apply and clear sidebar filters", async ({ page }) => {
    await expect(productCard(page).first()).toBeVisible();
    const baselineProducts = await visibleProductHrefs(page);
    const pageButtons = page.getByRole("button", { name: /^Page-\d+$/ });
    const baselinePageCount = await pageButtons.count();
    const handTools = page.getByRole("checkbox", {
      name: "Hand Tools",
      exact: true,
    });
    const childCheckboxes = handTools
      .locator("xpath=../..")
      .locator("ul")
      .getByRole("checkbox");

    await handTools.check();
    await expect(handTools).toBeChecked();
    await expect(childCheckboxes).not.toHaveCount(0);
    for (let index = 0; index < (await childCheckboxes.count()); index++) {
      await expect(childCheckboxes.nth(index)).toBeChecked();
    }
    await expect
      .poll(() => pageButtons.count())
      .toBeLessThan(baselinePageCount);

    const categoryProducts = await visibleProductHrefs(page);
    const categoryPrices = await extractPrices(productCard(page));
    const minimumCategoryPrice = Math.min(...categoryPrices);
    const maximumCategoryPrice = Math.max(...categoryPrices);
    expect(maximumCategoryPrice).toBeGreaterThan(minimumCategoryPrice);
    const targetMaximumPrice = Math.floor(
      (minimumCategoryPrice + maximumCategoryPrice) / 2,
    );
    await setPriceMaximum(page, targetMaximumPrice);
    await expect(productCard(page).first()).toBeVisible();
    await expect
      .poll(async () => JSON.stringify(await visibleProductHrefs(page)))
      .not.toBe(JSON.stringify(categoryProducts));
    const priceFilteredProducts = await visibleProductHrefs(page);
    const priceFilteredCards = productCard(page);
    const prices = await extractPrices(priceFilteredCards);
    expect(prices.every((price) => price <= targetMaximumPrice)).toBe(true);

    const eco = page.getByRole("checkbox", {
      name: "Show only eco-friendly products",
      exact: true,
    });
    await eco.check();
    await expect(eco).toBeChecked();
    await expect
      .poll(async () => JSON.stringify(await visibleProductHrefs(page)))
      .not.toBe(JSON.stringify(priceFilteredProducts));

    await eco.uncheck();
    await expect(eco).not.toBeChecked();
    await handTools.uncheck();
    await expect(handTools).not.toBeChecked();

    await setDefaultPriceRange(page);
    await expectVisibleProductCards(page);
    await expect
      .poll(async () => JSON.stringify(await visibleProductHrefs(page)))
      .toBe(JSON.stringify(baselineProducts));
    await expect(pageButtons).toHaveCount(baselinePageCount);
  });

  test("filter resets pagination to Page 1", async ({ page }) => {
    const pageThree = page.getByRole("button", { name: "Page-3", exact: true });
    await pageThree.click();
    await expect(pageThree.locator("xpath=..")).toHaveAttribute(
      "class",
      /active/,
    );

    const handTools = page.getByRole("checkbox", {
      name: "Hand Tools",
      exact: true,
    });
    await handTools.check();

    await expect(handTools).toBeChecked();
    await expect(
      page
        .getByRole("button", { name: "Page-1", exact: true })
        .locator("xpath=.."),
    ).toHaveAttribute("class", /active/);
  });

  test("sorting remains active across pagination", async ({ page }) => {
    await expect.poll(() => visibleProductsHavePrices(page)).toBe(true);
    const sort = page.getByRole("combobox", { name: "sort" });
    const sortedPageOneResponse = page.waitForResponse(
      isCatalogueProductsResponse,
    );
    await sort.selectOption({ label: "Price (Low - High)" });
    await expect(sort).toHaveValue("price,asc");
    expect((await sortedPageOneResponse).status()).toBe(200);

    await expect.poll(() => visiblePricesAreAscending(page)).toBe(true);
    const pageOneProducts = await visibleProductHrefs(page);

    const sortedPageTwoResponse = page.waitForResponse(
      isCatalogueProductsResponse,
    );
    await page.getByRole("button", { name: "Page-2", exact: true }).click();
    expect((await sortedPageTwoResponse).status()).toBe(200);
    await expect(
      page
        .getByRole("button", { name: "Page-2", exact: true })
        .locator("xpath=.."),
    )    .toHaveAttribute("class", /active/);
    await expect(sort).toHaveValue("price,asc");
    await expect.poll(() => visibleProductHrefs(page)).not.toEqual(pageOneProducts);

    await expect.poll(() => visiblePricesAreAscending(page)).toBe(true);
  });

  test("empty search results feedback", async ({ page }) => {
    const term = "zzzz-no-such-catalogue-item";
    await page.getByRole("textbox", { name: "Search" }).fill(term);
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(
      page.getByRole("heading", { name: `Searched for: ${term}`, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(`0 products found for '${term}'`, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("There are no products found.", { exact: true }),
    ).toBeVisible();
    await expect(productCard(page)).toHaveCount(0);
    await expect(page.getByRole("navigation")).not.toContainText("Page-");
  });

  test("refresh resets search and filters", async ({ page }) => {
    const handTools = page.getByRole("checkbox", {
      name: "Hand Tools",
      exact: true,
    });
    await handTools.check();
    await expect(handTools).toBeChecked();

    await page.getByRole("textbox", { name: "Search" }).fill("hammer");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Searched for: hammer", exact: true }),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", {
        name: "Practice Software Testing - Toolshop",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Search" })).toHaveValue("");
    await expect(
      page.getByRole("heading", { name: "Searched for: hammer", exact: true }),
    ).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Page-1", exact: true }),
    ).toBeVisible();
    await expectVisibleProductCards(page);
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
  });
});
