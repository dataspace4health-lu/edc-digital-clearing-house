import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const poolConfig: PoolConfig = {
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  database: process.env.DB_NAME ?? 'clearing_house',
  user: process.env.DB_USER ?? 'clearing_house',
  password: process.env.DB_PASSWORD ?? '',
  max: parseInt(process.env.DB_POOL_MAX ?? '10', 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export const pool = new Pool(poolConfig);

/**
 * Initialises the database schema on startup.
 * Creates the clearing_entries table and the action enum type if they do not exist.
 */
export async function initDatabase(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Create ENUM type for action
    await client.query(`
      DO $$ BEGIN
        CREATE TYPE clearing_action AS ENUM (
          'NEGOTIATION_REQUESTED',
          'NEGOTIATION_AGREED',
          'NEGOTIATION_FINALIZED',
          'NEGOTIATION_TERMINATED',
          'TRANSFER_REQUESTED',
          'TRANSFER_STARTED',
          'TRANSFER_COMPLETED',
          'TRANSFER_SUSPENDED',
          'TRANSFER_TERMINATED'
        );
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$;
    `);

    // Create main clearing entries table
    await client.query(`
      CREATE TABLE IF NOT EXISTS clearing_entries (
        id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        data_user      VARCHAR(512)    NOT NULL,
        data_holder    VARCHAR(512)    NOT NULL,
        action         clearing_action NOT NULL,
        transaction_id VARCHAR(512)    NOT NULL,
        asset_id       VARCHAR(512),
        contract_id    VARCHAR(512),
        status         VARCHAR(128),
        timestamp      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
        metadata       JSONB,
        created_at     TIMESTAMPTZ     NOT NULL DEFAULT NOW()
      );
    `);

    // Indexes for common query patterns
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_clearing_entries_data_user
        ON clearing_entries (data_user);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_clearing_entries_data_holder
        ON clearing_entries (data_holder);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_clearing_entries_action
        ON clearing_entries (action);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_clearing_entries_timestamp
        ON clearing_entries (timestamp DESC);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_clearing_entries_transaction_id
        ON clearing_entries (transaction_id);
    `);

    await client.query('COMMIT');
    console.log('[DB] Schema initialised successfully');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[DB] Failed to initialise schema:', err);
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Tests the database connection.
 * Returns true if the connection is healthy, false otherwise.
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const result = await pool.query('SELECT 1');
    return result.rowCount === 1;
  } catch {
    return false;
  }
}
