import { readConfig } from '../src/config.mjs';
import { createPool } from '../src/database.mjs';
import { migrate } from '../src/migrations.mjs';

const config = readConfig();
const pool = createPool(config.databaseUrl);
try {
  const client = await pool.connect();
  try {
    await migrate(client);
    console.log('Migrations and baseline content ready');
  } finally { client.release(); }
} catch {
  console.error('Migration failed. Check database connectivity, privileges, and version consistency.');
  process.exitCode = 1;
} finally { await pool.end(); }
