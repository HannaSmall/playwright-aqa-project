import { expect, test } from '@playwright/test';
import { storageStatePath } from '../fixtures/storageState.js';

test.use({ storageState: storageStatePath });

test('displays the profile name from the modified API response', async ({ page }) => {
  const name = 'Olena';
  const lastName = 'Playwright';

  await page.route('**/api/users/profile', async (route) => {
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    const profile = await response.json();
    await route.fulfill({
      response,
      json: { ...profile, data: { ...profile.data, name, lastName } },
    });
  });
  await page.goto('/panel/profile');
  await expect(page.getByText(`${name} ${lastName}`, { exact: true })).toBeVisible();
});
