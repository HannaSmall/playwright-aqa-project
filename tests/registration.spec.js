import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const fields = {
  name: 'Name',
  lastName: 'Last name',
  email: 'Email',
  password: 'Password',
  repeatPassword: 'Re-enter password',
};

function registrationForm(page) {
  return page.locator('.modal-content');
}

const inputSelectors = {
  [fields.name]: '#signupName',
  [fields.lastName]: '#signupLastName',
  [fields.email]: '#signupEmail',
  [fields.password]: '#signupPassword',
  [fields.repeatPassword]: '#signupRepeatPassword',
};

async function expectFieldError(form, label, value, message) {
  const input = form.locator(inputSelectors[label]);
  await input.focus();
  await input.fill(value);
  await input.blur();
  await expect(form.getByText(message, { exact: true })).toBeVisible();
  await expect(input).toHaveCSS('border-top-color', 'rgb(220, 53, 69)');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign up', exact: true }).click();
  await expect(registrationForm(page).getByRole('heading', { name: 'Registration' })).toBeVisible();
});

test('registers a new user with valid data', async ({ page }) => {
  const form = registrationForm(page);
  await form.locator(inputSelectors[fields.name]).fill('Anna');
  await form.locator(inputSelectors[fields.lastName]).fill('Tester');
  await form.locator(inputSelectors[fields.email]).fill(`aqa-anna-${randomUUID().slice(0, 12)}@test.com`);
  await form.getByLabel(fields.password, { exact: true }).fill('TestPass123');
  await form.getByLabel(fields.repeatPassword, { exact: true }).fill('TestPass123');

  const register = form.getByRole('button', { name: 'Register', exact: true });
  await expect(register).toBeEnabled();
  await register.click();
  await expect(page).toHaveURL(/\/panel\/garage\/?$/);
  await expect(page.getByRole('heading', { name: 'Garage', exact: true })).toBeVisible();
});

test('shows required errors for all empty fields', async ({ page }) => {
  const form = registrationForm(page);
  for (const label of Object.values(fields)) {
    await expectFieldError(form, label, '', `${label} required`);
  }
  await expect(form.getByRole('button', { name: 'Register' })).toBeDisabled();
});

const invalidFields = [
  ['name with a digit', fields.name, 'A1', 'Name is invalid'],
  ['last name with a digit', fields.lastName, 'B2', 'Last name is invalid'],
  ['name shorter than 2 characters', fields.name, 'A', 'Name has to be from 2 to 20 characters long'],
  ['last name longer than 20 characters', fields.lastName, 'A'.repeat(21), 'Last name has to be from 2 to 20 characters long'],
  ['invalid email', fields.email, 'wrong-email', 'Email is incorrect'],
  ['password without a capital letter', fields.password, 'testpass123', 'Password has to be from 8 to 15 characters long and contain at least one integer, one capital, and one small letter'],
];

for (const [scenario, label, value, message] of invalidFields) {
  test(`rejects ${scenario}`, async ({ page }) => {
    const form = registrationForm(page);
    await expectFieldError(form, label, value, message);
    await expect(form.getByRole('button', { name: 'Register' })).toBeDisabled();
  });
}

test('rejects mismatched passwords with all other fields valid', async ({ page }) => {
  const form = registrationForm(page);
  await form.locator(inputSelectors[fields.name]).fill('Anna');
  await form.locator(inputSelectors[fields.lastName]).fill('Tester');
  await form.getByLabel(fields.email, { exact: true }).fill('aqa-anna-mismatch@test.com');
  await form.getByLabel(fields.password, { exact: true }).fill('TestPass123');
  await expectFieldError(form, fields.repeatPassword, 'OtherPass123', 'Passwords do not match');
  await expect(form.getByRole('button', { name: 'Register' })).toBeDisabled();
});
