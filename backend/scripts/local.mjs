import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createPlatform } from '../src/platform.mjs';
import { startBackups } from '../src/backups.mjs';
import { join } from 'node:path';
import { openLocalDatabase } from '../src/local-database.mjs';
import { createRepository } from '../src/database.mjs';
import { createApp } from '../src/app.mjs';
import { migrate } from '../src/migrations.mjs';

if (process.env.NODE_ENV === 'production') throw new Error('Local mode is for development only');
const directory = fileURLToPath(new URL('../../.local/pgdata/', import.meta.url));
await mkdir(directory, { recursive: true });
const db = await openLocalDatabase(directory);
try { await migrate(db); }
catch (error) { await db.close(); throw error; }
const keyPath=new URL('../../.local/master-key.hex',import.meta.url);
let secret;
try {secret=(await readFile(keyPath,'utf8')).trim();}
catch(error){if(error.code!=='ENOENT')throw error;secret=randomBytes(32).toString('hex');await writeFile(keyPath,secret,{flag:'wx',mode:0o600});}
const platform=createPlatform({db,secret,credentialWriter:async credentials=>{
 await writeFile(new URL('../../.local/admin-credentials.json',import.meta.url),JSON.stringify(credentials,null,2),{mode:0o600});
 console.log('Local administrator credentials saved in .local/admin-credentials.json');
}});
await platform.initialize();
const backups=startBackups({platform,secret,root:fileURLToPath(new URL('../../',import.meta.url)),directories:[fileURLToPath(new URL('../../.local/backups/',import.meta.url)),join(process.env.LOCALAPPDATA||process.env.TEMP,'MedScreen','backups')]});
const server = createApp({ repository: createRepository(db), platform });
server.on('error', async error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port 4000 is already in use' : 'Local API failed to start');
  await db.close();
  process.exitCode = 1;
});
server.listen(4000, '127.0.0.1', () => console.log('Local API: http://127.0.0.1:4000 | Persistent database ready'));
let closing = false;
function stop() {
  if (closing) return;
  closing = true;
  backups.stop();
  server.close(async () => { await db.close(); });
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
