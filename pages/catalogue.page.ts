import { Page, Locator } from "@playwright/test";

export class CataloguePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly sortSelect: Locator;
  readonly productCards: Locator;
  readonly productTitles: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByTestId("search-query");
    this.searchSubmitButton = page.getByTestId("search-submit");
    this.searchResetButton = page.getByTestId("search-reset");
    this.sortSelect = page.getByTestId("sort");
    // Match the card links, not nested elements whose data-test values also
    // start with "product-" (for example product-name and product-price).
    this.productCards = page.locator("a:has(h5)");
    this.productTitles = this.productCards.getByRole("heading", { level: 5 });
  }

  async goto() {
    await this.page.goto("/");
  }

  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchSubmitButton.click();
  }

  async resetSearch() {
    await this.searchResetButton.click();
  }

  async selectSortOption(optionValue: string) {
    await this.sortSelect.selectOption(optionValue);
  }

  async filterByCheckboxLabel(label: string) {
    await this.page.locator("#filters").getByText(label).check();
  }

  async openProductByName(name: string) {
    await this.productTitles.filter({ hasText: name }).first().click();
  }
}
