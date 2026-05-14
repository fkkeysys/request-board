import pg from 'pg';

const { Pool } = pg;

const defaultDatabaseUrl = 'postgres://request:request@localhost:54320/request_board';

export function getDatabaseUrl() {
  return process.env.DATABASE_URL ?? defaultDatabaseUrl;
}

export const pool = new Pool({
  connectionString: getDatabaseUrl(),
});
