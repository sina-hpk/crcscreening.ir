import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {migrate} from '../src/migrations.mjs';
import {createPlatform} from '../src/platform.mjs';
import {snapshot,restoreSnapshot} from '../src/backups.mjs';

test('encrypted backup restores into an empty database and rejects wrong keys',async()=>{
 const source=new PGlite(),target=new PGlite();
 const adapt=pg=>({query:async(sql,params)=>params?pg.query(sql,params):(await pg.exec(sql)).at(-1)});
 const a=adapt(source),b=adapt(target),secret='de'.repeat(32);
 try{
  await migrate(a);await migrate(b);
  const platform=createPlatform({db:a,secret,credentialWriter:async()=>{}});
  await platform.initialize();
  const encrypted=await platform.transaction(q=>snapshot(q,secret));
  assert.ok(!encrypted.includes('accounts'));
  await assert.rejects(restoreSnapshot(b,'ff'.repeat(32),encrypted));
  await restoreSnapshot(b,secret,encrypted);
  assert.equal((await b.query('SELECT count(*)::int AS n FROM accounts')).rows[0].n,2);
  assert.equal((await b.query('SELECT count(*)::int AS n FROM login_sessions')).rows[0].n,0);
  await assert.rejects(restoreSnapshot(b,secret,encrypted),/not empty/);
 }finally{await source.close();await target.close();}
});
