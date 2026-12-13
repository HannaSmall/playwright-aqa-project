import { test as base } from '@playwright/test';
import { GaragePage } from '../pages/GaragePage.js';
import { storageStatePath } from './storageState.js';

export { expect } from '@playwright/test';

export const test = base.extend({
  storageState: storageStatePath,
  userGaragePage: async ({ page }, use) => {
    await page.goto('/panel/garage');
    await use(new GaragePage(page));
  },
});
