import { test as base } from "@playwright/test";
import { CataloguePage } from "../../pages/catalogue.page";

type UiFixtures = {
  cataloguePage: CataloguePage;
};

export const test = base.extend<UiFixtures>({
  cataloguePage: async ({ page }, use) => {
    const cataloguePage = new CataloguePage(page);
    await cataloguePage.goto();
    await use(cataloguePage);
  },
});

export { expect } from "@playwright/test";
