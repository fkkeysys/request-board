import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { z } from 'zod';
import { pool } from './db/pool.js';

type AppUser = {
  id: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
};

const idParamSchema = z.coerce.number().int().positive();

async function loadCurrentUser(request: Request): Promise<AppUser | null> {
  const userId = request.header('x-user-id');
  if (!userId) return null;

  const result = await pool.query<AppUser>(
    'SELECT id, name, role FROM users WHERE id = $1',
    [userId],
  );

  return result.rows[0] ?? null;
}

function asyncHandler(
  handler: (request: Request, response: Response) => Promise<void>,
) {
  return (request: Request, response: Response) => {
    handler(request, response).catch((error: unknown) => {
      console.error(error);
      response.status(500).json({ error: 'Internal server error' });
    });
  };
}

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(process.cwd(), 'public')));

  app.get('/health', asyncHandler(async (_request, response) => {
    await pool.query('SELECT 1');
    response.json({ ok: true });
  }));

  app.get('/api/users', asyncHandler(async (_request, response) => {
    const result = await pool.query<AppUser>(
      `SELECT id, name, role
       FROM users
       ORDER BY CASE role WHEN 'employee' THEN 1 WHEN 'manager' THEN 2 ELSE 3 END`,
    );

    response.json({ users: result.rows });
  }));

  app.post('/api/requests/:id/approve', asyncHandler(async (request, response) => {
    const parsed = idParamSchema.safeParse(request.params.id);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid request id' });
      return;
    }

    const currentUser = await loadCurrentUser(request);
    if (!currentUser) {
      response.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (currentUser.role !== 'manager' && currentUser.role !== 'admin') {
      response.status(403).json({ error: 'Forbidden' });
      return;
    }

    const result = await pool.query(
      `UPDATE approval_requests
       SET status = 'approved', approved_by = $1, approved_at = now()
       WHERE id = $2 AND status = 'pending'
       RETURNING id`,
      [currentUser.id, parsed.data],
    );

    if (result.rowCount === 0) {
      response.status(409).json({ error: 'Request not found or already approved' });
      return;
    }

    response.json({ ok: true });
  }));

  app.get('/api/requests', asyncHandler(async (_request, response) => {
    const result = await pool.query(
      `SELECT
         approval_requests.id,
         approval_requests.title,
         approval_requests.amount_cents AS "amountCents",
         approval_requests.status,
         requester.name AS "requestedByName",
         approver.name AS "approvedByName",
         approval_requests.approved_at AS "approvedAt"
       FROM approval_requests
       JOIN users requester ON requester.id = approval_requests.requested_by
       LEFT JOIN users approver ON approver.id = approval_requests.approved_by
       ORDER BY approval_requests.id`,
    );

    response.json({ requests: result.rows });
  }));

  return app;
}
