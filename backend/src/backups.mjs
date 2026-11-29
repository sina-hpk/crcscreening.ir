import { mkdir,readFile,writeFile,copyFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { join } from 'node:path';
import {ZipArchive} from 'archiver';
import { vault } from './security.mjs';

export const backupTables=['schema_migrations','content_versions','site_publication','accounts','login_sessions','records','platform_versions','platform_settings','audit_log','analytics'];
export async function snapshot(db,secret) {
 const tables={};for(const table of backupTables)tables[table]=(await db.query(`SELECT * FROM ${table}`)).rows;
 // Login tokens are not restored: every user signs in again after recovery.
 tables.login_sessions=[];
 return vault(secret).seal({format:1,createdAt:new Date().toISOString(),tables},'medscreen-backup-v1');
}
export async function restoreSnapshot(db,secret,encrypted) {
 const data=vault(secret).open(encrypted,'medscreen-backup-v1');
 if(data.format!==1||!data.tables||backupTables.some(t=>!Array.isArray(data.tables[t])))throw new Error('Invalid backup');
 // Caller must use a newly initialized, empty recovery database; never the live one.
 if((await db.query('SELECT count(*)::int AS n FROM accounts')).rows[0].n)throw new Error('Recovery database is not empty');
 await db.query('BEGIN');
 try {
  await db.query('TRUNCATE '+backupTables.join(',')+' CASCADE');
  for(const table of backupTables){
   const columns=(await db.query('SELECT column_name,data_type FROM information_schema.columns WHERE table_name=$1 AND table_schema=\'public\'',[table])).rows;
   for(const row of data.tables[table]){
    const keys=columns.map(c=>c.column_name).filter(k=>k in row);
    const values=keys.map(k=>columns.find(c=>c.column_name===k).data_type==='jsonb'?JSON.stringify(row[k]):row[k]);
    await db.query(`INSERT INTO ${table} (${keys.map(k=>'"'+k+'"').join(',')}) VALUES (${keys.map((_,i)=>'$'+(i+1)).join(',')})`,values);
   }
  }
  await db.query('COMMIT');
 }catch(e){await db.query('ROLLBACK');throw e;}
}
export function startBackups({platform,secret,root,directories,logger=console}){
 let running=false;
 async function run(){
  if(running)return;running=true;
  try{
   for(const directory of directories)await mkdir(directory,{recursive:true});
   const ledgerPath=join(directories[0],'schedule.json');let ledger={};try{ledger=JSON.parse(await readFile(ledgerPath,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
   const day=new Date().toISOString().slice(0,10);
   if(ledger.day!==day){
    const encrypted=await platform.transaction(db=>snapshot(db,secret));
    for(const directory of directories)await writeFile(join(directory,`data-${day}.enc`),encrypted,{mode:0o600});ledger.day=day;
   }
   if(!ledger.sourceTime||Date.now()-ledger.sourceTime>7*86400000){
    const output=join(directories[0],`source-${day}.zip`);
    await new Promise((resolve,reject)=>{
     const stream=createWriteStream(output),archive=new ZipArchive({zlib:{level:6}});
     stream.on('close',resolve);stream.on('error',reject);archive.on('error',reject);archive.pipe(stream);
     for(const folder of ['src','public','backend/src','backend/scripts','backend/migrations','backend/test','docs','deploy'])archive.directory(join(root,folder),folder);
     for(const file of ['package.json','package-lock.json','backend/package.json','backend/package-lock.json','compose.yaml','.env.example','.gitignore','.dockerignore'])archive.file(join(root,file),{name:file});
     archive.finalize();
    });
    for(const directory of directories.slice(1))await copyFile(output,join(directory,`source-${day}.zip`));ledger.sourceTime=Date.now();
   }
   await writeFile(ledgerPath,JSON.stringify(ledger));
  }catch{logger.error('automatic_backup_failed');}finally{running=false;}
 }
 run();const timer=setInterval(run,60000);timer.unref();return {stop:()=>clearInterval(timer),run};
}
