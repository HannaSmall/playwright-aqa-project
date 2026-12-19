import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { expect, test } from '@playwright/test';
import { storageStatePath } from '../fixtures/storageState.js';
import { GaragePage } from '../pages/GaragePage.js';

test('sign in and save the user session', async ({ page }) => {
  const { QAUTO_USER_EMAIL, QAUTO_USER_PASSWORD } = process.env;
  if (!QAUTO_USER_EMAIL || !QAUTO_USER_PASSWORD) {
    throw new Error('Set QAUTO_USER_EMAIL and QAUTO_USER_PASSWORD in .env.');
  }

  await page.goto('/');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#signinEmail').fill(QAUTO_USER_EMAIL);
  await page.locator('#signinPassword').fill(QAUTO_USER_PASSWORD);
  await page.locator('.modal-content').getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(new GaragePage(page).url);
  await mkdir(dirname(storageStatePath), { recursive: true });
  await page.context().storageState({ path: storageStatePath });
});
