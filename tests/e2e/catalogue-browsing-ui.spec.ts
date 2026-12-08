import { test, expect } from "../fixtures/base";
import type { Locator } from "@playwright/test";

type ProductCardSequence = Array<{ name: string; price: string }>;

async function waitForProductGridReady(
  productCards: Locator,
): Promise<ProductCardSequence> {
  let previousSequence = "";
  let stablePolls = 0;
  let readySequence: ProductCardSequence = [];

  await expect
    .poll(async () => {
      const currentSequence = await productCards.evaluateAll((cards) =>
        cards.map((card) => {
          const name = card.querySelector("h5")?.textContent?.trim() ?? "";
          const text = card.textContent ?? "";
          const price = text.match(/[$€£]\s*([\d,.]+)/)?.[1] ?? "";
          return { name, price };
        }),
      );
      const sequenceIsComplete =
        currentSequence.length > 0 &&
        currentSequence.every(
          ({ name, price }) => name.length > 0 && price.length > 0,
        );
      const currentSignature = JSON.stringify(currentSequence);

      if (sequenceIsComplete && currentSignature === previousSequence) {
        stablePolls += 1;
      } else {
        stablePolls = 0;
      }

      previousSequence = currentSignature;
      readySequence = currentSequence;
      return stablePolls >= 2;
    })
    .toBe(true);

  return readySequence;
}

async function getVisiblePrices(productCards: Locator): Promise<number[]> {
  return productCards.evaluateAll((cards) =>
    cards
      .map((card) => {
        const price = (card.textContent ?? "").match(/[$€£]\s*([\d,.]+)/)?.[1];
        return price ? Number(price.replaceAll(",", "")) : null;
      })
      .filter((price): price is number => price !== null),
  );
}

test.describe("Catalogue Browsing", () => {
  test("Default catalogue grid load", async ({ cataloguePage }) => {
    // 1. Preconditions: start from a fresh, unauthenticated browser context and navigate directly to the root URL.
    expect(cataloguePage.page.url()).toMatch(/\/$/);
    const initialSequence = await waitForProductGridReady(
      cataloguePage.productCards,
    );
    expect(initialSequence.length).toBeGreaterThan(1);

    // 2. Capture the visible product cards and inspect only the page-1 default grid.
    await expect
      .poll(async () =>
        cataloguePage.productCards.evaluateAll((cards) =>
          cards.every((card) => {
            const image = card.querySelector("img");
            const heading = card.querySelector("h5");
            return (
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0 &&
              Boolean(heading?.textContent?.trim()) &&
              /[$€£]\s*\d+[,.]\d{2}/.test(card.textContent ?? "")
            );
          }),
        ),
      )
      .toBe(true);
  });

  test("Pagination navigation and exact page-1 restoration", async ({
    cataloguePage,
  }) => {
    // 1. Record the initial page-1 product card names and prices.
    const pageOneButton = cataloguePage.page.getByRole("button", {
      name: "Page-1",
      exact: true,
    });
    await expect(pageOneButton).toBeVisible();
    await expect(pageOneButton).toHaveText("1");
    await expect(pageOneButton.locator("..")).toHaveClass(/active/);
    const initialPageOneSequence = await waitForProductGridReady(
      cataloguePage.productCards,
    );

    // 2. Click the Page-2 button.
    const pageTwoButton = cataloguePage.page.getByRole("button", {
      name: "Page-2",
      exact: true,
    });
    await pageTwoButton.click();
    await expect(pageTwoButton).toHaveText("2");
    await expect(pageTwoButton.locator("..")).toHaveClass(/active/);
    const pageTwoSequence = await waitForProductGridReady(
      cataloguePage.productCards,
    );
    expect(pageTwoSequence).not.toEqual(initialPageOneSequence);

    // 3. Click the Page-1 button.
    await pageOneButton.click();
    await expect(pageOneButton).toHaveText("1");
    await expect(pageOneButton.locator("..")).toHaveClass(/active/);
    expect(await waitForProductGridReady(cataloguePage.productCards)).toEqual(
      initialPageOneSequence,
    );
  });

  test.fixme("Pagination state persistence across product navigation", async ({
    cataloguePage,
  }) => {
    // 1. Navigate to page 2 and record that Page-2 is active.
    await cataloguePage.page
      .getByRole("button", { name: "Page-2", exact: true })
      .click();

    // 2. Open a visible product card from page 2.
    await cataloguePage.productCards.first().click();

    // 3. Use browser Back and verify catalogue state to remain on page 2
    await cataloguePage.page.goBack();
  });

  test("Keyword search and clear reset", async ({ cataloguePage }) => {
    // 1. Record the initial default product card sequence.
    const initialSequence = await waitForProductGridReady(
      cataloguePage.productCards,
    );

    // 2. Enter Hammer and submit search.
    await cataloguePage.searchFor("Hammer");
    await expect(
      cataloguePage.page.getByRole("heading", {
        name: "Searched for: Hammer",
        level: 3,
      }),
    ).toBeVisible();
    await expect(
      cataloguePage.page.getByText(/\d+ products found for 'Hammer'/),
    ).toBeVisible();

    await waitForProductGridReady(cataloguePage.productCards);
    await expect(
      cataloguePage.productCards.filter({ hasText: /hammer/i }).first(),
    ).toBeVisible();

    // 3. Click X inside the search control.
    await cataloguePage.resetSearch();
    await expect(cataloguePage.searchInput).toBeEmpty();
    await expect(
      cataloguePage.page.getByRole("heading", {
        name: "Searched for: Hammer",
        level: 3,
      }),
    ).toBeHidden();
    expect(await waitForProductGridReady(cataloguePage.productCards)).toEqual(
      initialSequence,
    );
  });

  test("Search with no matching results", async ({ cataloguePage }) => {
    // 1. Enter a synthetic unmatched keyword and submit search.
    await cataloguePage.searchFor("NoSuchToolQZX");

    await expect(
      cataloguePage.page.getByRole("heading", {
        name: "Searched for: NoSuchToolQZX",
        level: 3,
      }),
    ).toBeVisible();
    await expect(
      cataloguePage.page.getByText("0 products found for 'NoSuchToolQZX'", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      cataloguePage.page.getByText("There are no products found.", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(cataloguePage.productCards).toHaveCount(0);
  });

  test("Subcategory filter selection and reset", async ({
    cataloguePage,
  }) => {
    // 1. Record the initial default product card sequence.
    const initialSequence = await waitForProductGridReady(
      cataloguePage.productCards,
    );

    // 2. Check the Hammer checkbox under By category.
    await cataloguePage.filterByCheckboxLabel("Hammer");
    const hammerCheckbox = cataloguePage.page.getByRole("checkbox", {
      name: "Hammer",
      exact: true,
    });
    await expect(hammerCheckbox).toBeChecked();

    await waitForProductGridReady(cataloguePage.productCards);
    await expect
      .poll(async () => {
        const titles = await cataloguePage.productTitles.allTextContents();
        return (
          titles.length > 0 && titles.every((title) => /hammer/i.test(title))
        );
      })
      .toBe(true);

    // 3. Uncheck the Hammer checkbox.
    await hammerCheckbox.uncheck();
    await expect(hammerCheckbox).not.toBeChecked();
    expect(await waitForProductGridReady(cataloguePage.productCards)).toEqual(
      initialSequence,
    );
  });

  test("Product sorting by price low to high", async ({
    cataloguePage,
  }) => {
    // 1. Verify the sort combobox is visible.
    await expect(cataloguePage.sortSelect).toBeVisible();

    // 2. Select Price (Low - High).
    await cataloguePage.selectSortOption("price,asc");
    await expect(cataloguePage.sortSelect).toHaveValue("price,asc");
    await waitForProductGridReady(cataloguePage.productCards);

    await expect
      .poll(async () => {
        const prices = await getVisiblePrices(cataloguePage.productCards);
        return (
          prices.length > 1 &&
          prices.every(
            (price, index) => index === 0 || price >= prices[index - 1],
          )
        );
      })
      .toBe(true);
  });
});
