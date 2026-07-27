import app from './app';
import { initDatabase, pool } from './config/database';

const PORT = parseInt(process.env.PORT ?? '3010', 10);
const DB_INIT_MAX_RETRIES = parseInt(process.env.DB_INIT_MAX_RETRIES ?? '30', 10);
const DB_INIT_RETRY_DELAY_MS = parseInt(process.env.DB_INIT_RETRY_DELAY_MS ?? '5000', 10);

/**
 * Retries initDatabase() until it succeeds or the retry limit is reached.
 * This prevents the container from crashing when PostgreSQL is still starting up.
 */
async function initDatabaseWithRetry(): Promise<void> {
  for (let attempt = 1; attempt <= DB_INIT_MAX_RETRIES; attempt++) {
    try {
      await initDatabase();
      return;
    } catch (err) {
      if (attempt === DB_INIT_MAX_RETRIES) {
        console.error(`[Server] Database initialisation failed after ${DB_INIT_MAX_RETRIES} attempts — giving up.`);
        throw err;
      }
      console.warn(`[Server] Database not ready (attempt ${attempt}/${DB_INIT_MAX_RETRIES}), retrying in ${DB_INIT_RETRY_DELAY_MS}ms...`);
      await new Promise(resolve => setTimeout(resolve, DB_INIT_RETRY_DELAY_MS));
    }
  }
}

async function start(): Promise<void> {
  // Start the HTTP server immediately so liveness probes succeed while DB is initialising.
  app.listen(PORT, () => {
    console.log(`[Server] EDC Digital Clearing House listening on port ${PORT}`);
    console.log(`[Server] Health:   http://localhost:${PORT}/api/health`);
    console.log(`[Server] Liveness: http://localhost:${PORT}/api/live`);
    console.log(`[Server] Entries:  http://localhost:${PORT}/api/entries`);
  });

  try {
    // Initialise DB schema with retries — runs after the server is already listening.
    await initDatabaseWithRetry();
    console.log('[Server] Database initialised — service fully ready.');
  } catch (err) {
    console.error('[Server] Failed to initialise database:', err);
    await pool.end().catch(() => undefined);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received — shutting down gracefully');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Server] SIGINT received — shutting down gracefully');
  await pool.end();
  process.exit(0);
});

start();
