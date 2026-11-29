import { readFile,access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openLocalDatabase } from '../src/local-database.mjs';
import { migrate } from '../src/migrations.mjs';
import { restoreSnapshot } from '../src/backups.mjs';
const [backupPath,keyPath,newDirectory]=process.argv.slice(2);
if(!backupPath||!keyPath||!newDirectory)throw new Error('Usage: node scripts/restore-local.mjs BACKUP KEY NEW_EMPTY_DIRECTORY');
const target=resolve(newDirectory);
try{await access(target);throw new Error('Recovery target already exists; choose a new directory');}catch(e){if(e.code!=='ENOENT')throw e;}
const secret=(await readFile(keyPath,'utf8')).trim(),encrypted=await readFile(backupPath,'utf8');
const db=await openLocalDatabase(target);
try{await migrate(db);await restoreSnapshot(db,secret,encrypted);console.log('Recovered into new database:',target);}finally{await db.close();}
