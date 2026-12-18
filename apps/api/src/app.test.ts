import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { buildApp } from './app.js';

test('health endpoint is public and reports API liveness', async () => {
  const app = await buildApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/health/live' });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok', service: 'hop-api' });
  } finally {
    await app.close();
  }
});

test('protected identity endpoint rejects requests without a bearer token', async () => {
  const app = await buildApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/v1/me' });
    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.json(), { error: 'authentication_required' });
  } finally {
    await app.close();
  }
});

after(() => {
  // Keep node:test lifecycle explicit when this file is extended with integration setup.
});
