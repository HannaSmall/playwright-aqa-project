import { expect, test } from '../fixtures/userGaragePage.js';

test('opens the Garage with a saved user session', async ({ userGaragePage }) => {
  await expect(userGaragePage.heading).toBeVisible();
});
