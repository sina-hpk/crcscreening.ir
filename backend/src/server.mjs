import { readConfig } from './config.mjs';
import { createPool, createRepository } from './database.mjs';
import { createApp } from './app.mjs';
import { createPlatform } from './platform.mjs';
import { startBackups } from './backups.mjs';
import { resolve } from 'node:path';

const config = readConfig();
const pool = createPool(config.databaseUrl);
if(!process.env.DATA_ENCRYPTION_KEY)throw new Error('DATA_ENCRYPTION_KEY is required');
const platform=createPlatform({db:pool,secret:process.env.DATA_ENCRYPTION_KEY,secure:true});
await platform.initialize();
const backupDirectories=(process.env.BACKUP_DIRS||'').split(',').map(value=>value.trim()).filter(Boolean);
const backups=backupDirectories.length?startBackups({platform,secret:process.env.DATA_ENCRYPTION_KEY,root:resolve(import.meta.dirname,'../..'),directories:backupDirectories}):null;
const server = createApp({ repository: createRepository(pool), platform, trustProxy: process.env.TRUST_PROXY === '1' });
server.listen(config.port, config.host, () => console.log(`API listening on port ${config.port}`));
let closing = false;
async function stop() {
  if (closing) return;
  closing = true;
  backups?.stop();
  const deadline = setTimeout(() => process.exit(1), 10000).unref();
  server.close(async () => {
    await pool.end();
    clearTimeout(deadline);
  });
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
