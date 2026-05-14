import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { migrate } from '../db/migrate.js';
import { pool } from '../db/pool.js';
import { seed } from '../db/seed.js';

const app = createApp();

beforeAll(async () => {
  await migrate(pool);
});

beforeEach(async () => {
  await seed(pool);
});

afterAll(async () => {
  await pool.end();
});

describe('approval requests', () => {
  it('responds to health checks', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('lists seeded approval requests', async () => {
    const response = await request(app).get('/api/requests');

    expect(response.status).toBe(200);
    expect(response.body.requests).toHaveLength(3);
    expect(response.body.requests[0]).toMatchObject({
      id: 1,
      title: 'Laptop stand',
      status: 'pending',
      requestedByName: 'Eli Employee',
    });
  });

  describe('POST /api/requests/:id/approve', () => {
    it('allows a manager to approve a pending request', async () => {
      const response = await request(app)
        .post('/api/requests/1/approve')
        .set('x-user-id', 'manager-1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ok: true });

      const listResponse = await request(app).get('/api/requests');
      const approved = listResponse.body.requests.find((r: { id: number }) => r.id === 1);
      expect(approved).toMatchObject({ status: 'approved', approvedByName: 'Maya Manager' });
    });

    it('allows an admin to approve a pending request', async () => {
      const response = await request(app)
        .post('/api/requests/1/approve')
        .set('x-user-id', 'admin-1');

      expect(response.status).toBe(200);
    });

    it('returns 403 when an employee tries to approve', async () => {
      const response = await request(app)
        .post('/api/requests/1/approve')
        .set('x-user-id', 'employee-1');

      expect(response.status).toBe(403);
    });

    it('returns 401 with no user header', async () => {
      const response = await request(app).post('/api/requests/1/approve');

      expect(response.status).toBe(401);
    });

    it('returns 409 when approving an already-approved request', async () => {
      await request(app).post('/api/requests/1/approve').set('x-user-id', 'manager-1');
      const response = await request(app)
        .post('/api/requests/1/approve')
        .set('x-user-id', 'manager-1');

      expect(response.status).toBe(409);
    });

    it('returns 409 for a valid id that does not exist', async () => {
      const response = await request(app)
        .post('/api/requests/9999/approve')
        .set('x-user-id', 'manager-1');

      expect(response.status).toBe(409);
    });

    it('returns 400 for an invalid id', async () => {
      const response = await request(app)
        .post('/api/requests/bad/approve')
        .set('x-user-id', 'manager-1');

      expect(response.status).toBe(400);
    });
  });
});
