import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {readConfig} from '../src/config.mjs';
import {createPool} from '../src/database.mjs';
import {vault,phone,passwordHash} from '../src/security.mjs';
if(!process.argv[2])throw new Error('Provide the path to a private JSON file containing phone and password');
const input=JSON.parse(await readFile(process.argv[2],'utf8'));
const pool=createPool(readConfig().databaseUrl),crypto=vault(process.env.DATA_ENCRYPTION_KEY||''),client=await pool.connect();
try{
 await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(62472802)');
 if((await client.query("SELECT id FROM accounts WHERE roles @> '[\"owner\"]'::jsonb AND deleted_at IS NULL")).rows.length)throw new Error('An owner already exists');
 const uid=randomUUID(),p=phone(input.phone),hash=await passwordHash(input.password);
 await client.query('INSERT INTO accounts(id,phone_key,password_hash,encrypted,roles) VALUES($1,$2,$3,$4,$5)',[uid,crypto.lookup(p),hash,crypto.seal({phone:p},uid),JSON.stringify(['owner'])]);
 await client.query('COMMIT');console.log('Owner created. Keep the credential file private.');
}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();await pool.end();}
