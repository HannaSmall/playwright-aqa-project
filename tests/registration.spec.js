import { randomUUID } from 'node:crypto';
import { expect, test as base } from '@playwright/test';
import { GaragePage } from '../pages/GaragePage.js';
import { RegistrationPage } from '../pages/RegistrationPage.js';

const test = base.extend({
  registration: async ({ page }, use) => {
    const registration = new RegistrationPage(page);
    await registration.open();
    await expect(registration.heading).toBeVisible();
    await use(registration);
  },
});

const validUser = () => ({
  name: 'Anna',
  lastName: 'Tester',
  email: `aqa-anna-${randomUUID().slice(0, 12)}@test.com`,
  password: 'TestPass123',
});

async function expectFieldError(registration, field, value, message) {
  await registration.fillAndBlur(field, value);
  await expect(registration.error(message)).toBeVisible();
  await expect(registration.fields[field]).toHaveCSS('border-top-color', 'rgb(220, 53, 69)');
}

test('registers a new user with valid data', async ({ page, registration }) => {
  const user = validUser();
  await registration.fill({ ...user, repeatPassword: user.password });
  await expect(registration.registerButton).toBeEnabled();
  await registration.registerButton.click();

  const garage = new GaragePage(page);
  await expect(page).toHaveURL(garage.url);
  await expect(garage.heading).toBeVisible();
});

test('shows required errors for all empty fields', async ({ registration }) => {
  for (const field of ['Name', 'Last name', 'Email', 'Password', 'Re-enter password']) {
    await expectFieldError(registration, field, '', `${field} required`);
  }
  await expect(registration.registerButton).toBeDisabled();
});

const invalidFields = [
  ['name with a digit', 'Name', 'A1', 'Name is invalid'],
  ['last name with a digit', 'Last name', 'B2', 'Last name is invalid'],
  ['name shorter than 2 characters', 'Name', 'A', 'Name has to be from 2 to 20 characters long'],
  ['last name longer than 20 characters', 'Last name', 'A'.repeat(21), 'Last name has to be from 2 to 20 characters long'],
  ['invalid email', 'Email', 'wrong-email', 'Email is incorrect'],
  ['password without a capital letter', 'Password', 'testpass123', 'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter'],
];

for (const [scenario, field, value, message] of invalidFields) {
  test(`rejects ${scenario}`, async ({ registration }) => {
    await expectFieldError(registration, field, value, message);
    await expect(registration.registerButton).toBeDisabled();
  });
}

test('rejects mismatched passwords with all other fields valid', async ({ registration }) => {
  await registration.fill(validUser());
  await expectFieldError(registration, 'Re-enter password', 'OtherPass123', 'Passwords do not match');
  await expect(registration.registerButton).toBeDisabled();
});
