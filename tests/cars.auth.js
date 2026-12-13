import { expect, test } from '@playwright/test';
import { storageStatePath } from '../fixtures/storageState.js';

test.use({ storageState: storageStatePath });

const car = { carBrandId: 1, carModelId: 1, mileage: 120 };

test('creates a car with valid data', async ({ request }) => {
  const response = await request.post('/api/cars', { data: car });
  expect(response.status()).toBe(201);
  const body = await response.json();
  const id = body.data?.id;

  try {
    expect(body).toMatchObject({
      status: 'ok',
      data: { ...car, id: expect.any(Number) },
    });
  } finally {
    if (Number.isInteger(id)) {
      const cleanup = await request.delete(`/api/cars/${id}`);
      await expect(cleanup).toBeOK();
    }
  }
});

test('rejects car creation without mileage', async ({ request }) => {
  const response = await request.post('/api/cars', {
    data: { carBrandId: car.carBrandId, carModelId: car.carModelId },
  });
  expect(response.status()).toBe(400);
  expect(await response.json()).toMatchObject({
    status: 'error',
    message: expect.stringMatching(/mileage/i),
  });
});

test.describe('without an application session', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('rejects car creation by a signed-out user', async ({ request }) => {
    const response = await request.post('/api/cars', { data: car });
    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ status: 'error' });
  });
});
