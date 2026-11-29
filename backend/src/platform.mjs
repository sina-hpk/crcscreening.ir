import { randomUUID, randomInt } from 'node:crypto';
import { HttpError } from './errors.mjs';
import { token, hashToken, digits, phone, passwordHash, passwordMatches, vault } from './security.mjs';
import { platformSeed } from './platform-seed.mjs';
import { compute, cleanAnswers, validateAnswers, validateConfiguration, runScenarios, activeQuestions, screeningConfig } from '../../src/domain/platformEngine.js';
import ExcelJS from 'exceljs';

const error=(status,code)=>{throw new HttpError(status,code);};
const id=()=>randomUUID();
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const safeProfile=value=>Object.fromEntries(Object.entries(value||{}).filter(([k,v])=>['name','nationalId','age','gender','height','weight','conditions','otherCondition','birthYear','birthMonth','birthDay','medications','city','physician','birthCalendar'].includes(k)&&JSON.stringify(v).length<5000));
const permissions=roles=>({user: true, content:roles.some(r=>['owner','manager'].includes(r)), users:roles.some(r=>['owner','manager'].includes(r)), export:roles.some(r=>['owner','manager','exporter'].includes(r)), analytics:roles.some(r=>['owner','manager'].includes(r)), owner:roles.includes('owner')});

export function createPlatform({ db, secret, secure=false, credentialWriter }) {
 const crypto=vault(secret);
 let queue=Promise.resolve();
 // Local PGlite has a single connection. This also makes per-request audit and writes atomic.
 async function transaction(work) {
  if(db.connect) {
   const client=await db.connect();
   try {await client.query('BEGIN'); const value=await work(client);await client.query('COMMIT');return value;}
   catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
  }
  const operation=queue.then(async()=>{await db.query('BEGIN');try{const value=await work(db);await db.query('COMMIT');return value;}catch(e){await db.query('ROLLBACK');throw e;}});
  queue=operation.catch(()=>{});return operation;
 }
 const open=row=>({...crypto.open(row.encrypted,row.id),id:row.id,kind:row.kind,ownerId:row.owner_id,memberId:row.member_id,revision:row.revision,createdAt:row.created_at,updatedAt:row.updated_at,deletedAt:row.deleted_at});
 const account=(row,viewer)=>({id:row.id,...crypto.open(row.encrypted,row.id),roles:viewer?.roles?.includes('owner')||viewer?.id===row.id?row.roles:row.roles.includes('owner')?['user']:row.roles,locked:row.locked,deletedAt:row.deleted_at,createdAt:row.created_at});
 const audit=(q,actor,action,subject,detail={})=>q.query('INSERT INTO audit_log(id,actor_id,action,subject_id,detail) VALUES($1,$2,$3,$4,$5)',[id(),actor||null,action,subject||null,JSON.stringify(detail)]);
 async function active(q) {const r=await q.query('SELECT v.* FROM platform_settings s JOIN platform_versions v ON v.id=s.active_version WHERE s.id=1');return r.rows[0];}
 async function configAt(q,version) {const r=await q.query('SELECT * FROM platform_versions WHERE id=$1 AND published_at IS NOT NULL',[version]);return r.rows[0]||error(404,'not_found');}
 async function newAccount(q,p,password,roles=['user'],profile={}) {
  const uid=id(), hash=await passwordHash(password), normalized=phone(p);
  await q.query('INSERT INTO accounts(id,phone_key,password_hash,encrypted,roles) VALUES($1,$2,$3,$4,$5)',[uid,crypto.lookup(normalized),hash,crypto.seal({...profile,phone:normalized},uid),JSON.stringify(roles)]);
  return (await q.query('SELECT * FROM accounts WHERE id=$1',[uid])).rows[0];
 }
 async function initialize() {
  const credentials=[];
  await transaction(async q=>{
   if(!(await q.query('SELECT id FROM platform_settings WHERE id=1')).rows.length){
    const version=id(), config=platformSeed();
    await q.query('INSERT INTO platform_versions(id,payload,published_at,test_report) VALUES($1,$2,now(),$3)',[version,JSON.stringify(config),JSON.stringify(runScenarios(config))]);
    await q.query('INSERT INTO platform_settings(id,active_version) VALUES(1,$1)',[version]);
   }
   // Bootstrap only in explicitly configured local mode; no public/default password.
   if(credentialWriter)for(const [p,role] of [['09906008051','owner'],['09357719022','manager']]){
    if(!(await q.query('SELECT id FROM accounts WHERE phone_key=$1 AND deleted_at IS NULL',[crypto.lookup(phone(p))])).rows.length){
     const pass=String(randomInt(100000000,999999999))+String(randomInt(10,99));
     await newAccount(q,p,pass,[role]);credentials.push({phone:p,password:pass,role});
    }
   }
   for(const row of (await q.query("SELECT * FROM records WHERE kind='export'")).rows){const data=open(row);if(data.job&&['queued','running'].includes(data.status))await q.query('UPDATE records SET encrypted=$2 WHERE id=$1',[row.id,crypto.seal({...data,status:'failed',error:'server_restarted'},row.id)]);}
  });
  if(credentials.length)await credentialWriter(credentials);
 }
 async function handle(req,route,body={},cookie='') {
  let startJob=null;
  const output=await transaction(async q=>{
   const result=(data,status=200,headers={})=>({status,data,headers});
   const rawToken=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith('medscreen='))?.slice(10);
   let session=rawToken?(await q.query('SELECT * FROM login_sessions WHERE token_hash=$1 AND expires_at>now()',[hashToken(rawToken)])).rows[0]:null;
   let user=session?.user_id?(await q.query('SELECT * FROM accounts WHERE id=$1 AND deleted_at IS NULL',[session.user_id])).rows[0]:null;
   if(user?.locked) user=null;
   const effectiveRoles=session?.role_preview&&user?.roles.includes('owner')?[session.role_preview]:user?.roles||[];
   const caps=permissions(effectiveRoles);
   const requireUser=()=>{if(!user)error(401,'login_required');};
   const permit=name=>{if(!caps[name])error(404,'not_found');};
   const setSession=async uid=>{
    const raw=token(), csrf=token();
    if(session)await q.query('DELETE FROM login_sessions WHERE token_hash=$1',[session.token_hash]);
    session={token_hash:hashToken(raw),csrf,user_id:uid};
    await q.query('INSERT INTO login_sessions(token_hash,user_id,csrf,expires_at) VALUES($1,$2,$3,now()+interval \'7 days\')',[session.token_hash,uid,csrf]);
    return {'Set-Cookie':`medscreen=${raw}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure?'; Secure':''}`};
   };
   const getRecord=async (rid,kind,allowAdmin=false)=>{
    const r=(await q.query('SELECT * FROM records WHERE id=$1 AND kind=$2',[rid,kind])).rows[0];
    if(!r||r.deleted_at||(!(user&&r.owner_id===user.id)&&r.guest_hash!==session?.token_hash&&!(allowAdmin&&caps.users)))error(404,'not_found');return r;
   };
   const saveRecord=async (r,data)=>{
    await q.query('UPDATE records SET encrypted=$2,revision=revision+1,updated_at=now() WHERE id=$1',[r.id,crypto.seal(data,r.id)]);
   };
   const insertRecord=async(kind,data,memberId=null,owner=user?.id)=>{
    const rid=id();await q.query('INSERT INTO records(id,kind,owner_id,guest_hash,member_id,encrypted) VALUES($1,$2,$3,$4,$5,$6)',[rid,kind,owner||null,owner?null:session.token_hash,memberId,crypto.seal(data,rid)]);
    return (await q.query('SELECT * FROM records WHERE id=$1',[rid])).rows[0];
   };
   if(route==='/config'&&req.method==='GET') {const v=await active(q);return result({version:v.id,config:v.payload});}
   if(route==='/session'&&req.method==='POST') {
    const headers=session?{}:await setSession(null);
    return result({user:user?account(user,user):null,permissions:caps,csrf:session.csrf,...(user?.roles.includes('owner')?{canPreviewRole:true,rolePreview:session.role_preview||'owner'}:{})},200,headers);
   }
   if(!session)error(401,'session_required');
   if(req.method!=='GET'&&req.headers['x-csrf-token']!==session.csrf)error(403,'csrf_required');
   const current=await active(q), config=current.payload;
   if(route==='/role-preview'&&req.method==='POST'){
    if(!user?.roles.includes('owner'))error(404,'not_found');
    if(!['owner','manager','exporter','user'].includes(body.role))error(422,'invalid_role');
    await q.query('UPDATE login_sessions SET role_preview=$2 WHERE token_hash=$1',[session.token_hash,body.role==='owner'?null:body.role]);await audit(q,user.id,'role_preview',body.role);return result({ok:true});
   }
   if(route==='/login'&&req.method==='POST') {
    let normalized;try{normalized=phone(body.phone);}catch{error(422,'invalid_phone');}
    const found=(await q.query('SELECT * FROM accounts WHERE phone_key=$1 AND deleted_at IS NULL FOR UPDATE',[crypto.lookup(normalized)])).rows[0];
    if(!found||found.locked||!await passwordMatches(body.password,found.password_hash)){
     if(found&&!found.locked)await q.query('UPDATE accounts SET failures=failures+1,locked=($2 AND failures+1>=7) WHERE id=$1',[found.id,config.settings.lockAfterSeven]);
     await audit(q,found?.id,'login_failed',found?.id);
     return result({error:found?.locked?'account_locked':'invalid_credentials'},401);
    }
    await q.query('UPDATE accounts SET failures=0 WHERE id=$1',[found.id]);
    await q.query('UPDATE records SET owner_id=$2,guest_hash=NULL WHERE guest_hash=$1 AND owner_id IS NULL',[session.token_hash,found.id]);
    await q.query('UPDATE analytics SET user_id=$2 WHERE visitor=$1 AND user_id IS NULL',[session.token_hash,found.id]);
    const headers=await setSession(found.id);await audit(q,found.id,'login',found.id);
    return result({user:account(found,found),permissions:permissions(found.roles),csrf:session.csrf},200,headers);
   }
   if(route==='/logout'&&req.method==='POST') {const headers=await setSession(null);return result({csrf:session.csrf},200,headers);}
   if(route==='/events'&&req.method==='POST') {
    if(!['page','click','heartbeat','exit','question','start'].includes(body.event))error(422,'invalid_event');
    await q.query('INSERT INTO analytics(id,visitor,user_id,event,page,question,language) VALUES($1,$2,$3,$4,$5,$6,$7)',[id(),session.token_hash,user?.id||null,body.event,String(body.page||'').slice(0,160),String(body.question||'').slice(0,80),['fa','en','ar'].includes(body.language)?body.language:'fa']);return result({ok:true});
   }
   if(route==='/screenings'&&req.method==='POST') {
    if(!config.languages.includes(body.language))error(422,'invalid_language');
    if(body.memberId){requireUser();await getRecord(body.memberId,'member');}
    const row=await insertRecord('screening',{version:current.id,mode:body.mode==='symptoms'?'symptoms':'screening',language:body.language,answers:{},profile:{},status:'in_progress',startedAt:new Date().toISOString(),device:String(req.headers['user-agent']||'').slice(0,500),ip:req.clientIp||req.socket.remoteAddress},body.memberId||null);
    await audit(q,user?.id,'screening_started',row.id);return result({...open(row),config:screeningConfig(config,body.mode)},201);
   }
   const screening=route.match(/^\/screenings\/([a-f0-9-]{36})(\/complete)?$/);
   if(screening) {
    const row=await getRecord(screening[1],'screening'), data=open(row), storedVersion=await configAt(q,data.version),version={...storedVersion,payload:screeningConfig(storedVersion.payload,data.mode,req.method==='GET'?data.answers:body.answers)};
    if(req.method==='GET')return result({...data,config:version.payload});
    if(data.status==='complete')return result(data);
    if(body.revision!==row.revision)error(409,'revision_conflict');
    const answers=cleanAnswers(version.payload,body.answers), profile=safeProfile(body.profile);
    if(!object(body.answers))error(422,'invalid_answers');
    const errors=validateAnswers(version.payload,answers,profile,!!screening[2]);
    if(Object.keys(errors).length)return result({error:'invalid_fields',fields:errors},422);
    if(!screening[2]&&req.method==='PUT') {
     const nextQuestion=activeQuestions(version.payload,answers).find(q=>answers[q.id]===undefined||(Array.isArray(answers[q.id])&&!answers[q.id].length))?.id||'profile';
     await saveRecord(row,{...data,answers,profile,nextQuestion});return result({...data,answers,profile,nextQuestion,config:version.payload,revision:row.revision+1});
    }
    if(screening[2]&&req.method==='POST') {
     if(!body.consent)error(422,'consent_required');
     let headers={};
     if(!user) {
      let normalized;try{normalized=phone(body.phone);}catch{error(422,'invalid_phone');}
      let existing=(await q.query('SELECT * FROM accounts WHERE phone_key=$1 AND deleted_at IS NULL FOR UPDATE',[crypto.lookup(normalized)])).rows[0];
      if(existing&&(existing.locked||!await passwordMatches(body.password,existing.password_hash)))return result({error:'existing_account_login_required'},409);
      if(!existing){try{existing=await newAccount(q,normalized,body.password,['user'],profile);}catch(e){if(e.message==='invalid_password')error(422,e.message);throw e;}}
      user=existing;
      // Claim this guest's drafts before rotating the session token.
      await q.query('UPDATE records SET owner_id=$2,guest_hash=NULL WHERE guest_hash=$1 AND owner_id IS NULL',[session.token_hash,user.id]);
      await q.query('UPDATE analytics SET user_id=$2 WHERE visitor=$1 AND user_id IS NULL',[session.token_hash,user.id]);
      headers=await setSession(user.id);
     }
     const final=compute(version.payload,answers,profile,data.language);if(final.errors)return result({error:'invalid_fields',fields:final.errors},422);
     const completed={...data,answers,profile,result:final,status:'complete',completedAt:new Date().toISOString(),consentAt:new Date().toISOString(),consentText:version.payload.text.privacy,ownerId:user.id};
     await saveRecord(row,completed);await q.query('UPDATE records SET owner_id=$2,guest_hash=NULL WHERE id=$1',[row.id,user.id]);
     if(!row.member_id){const p={...crypto.open(user.encrypted,user.id),...profile};await q.query('UPDATE accounts SET encrypted=$2 WHERE id=$1',[user.id,crypto.seal(p,user.id)]);}
     await audit(q,user.id,'screening_completed',row.id);
     return result({...completed,revision:row.revision+1,csrf:session.csrf,user:account(user,user)},200,headers);
    }
   }
   if(route==='/dashboard'&&req.method==='GET') {
    requireUser();const rows=(await q.query('SELECT * FROM records WHERE owner_id=$1 AND deleted_at IS NULL ORDER BY created_at DESC',[user.id])).rows;
    return result({user:account(user,user),records:rows.map(open).map(r=>r.kind==='attachment'?{...r,base64:undefined}:r)});
   }
   if(route==='/profile'&&req.method==='PUT') {
    requireUser();const p={...crypto.open(user.encrypted,user.id),...safeProfile(body)};
    await q.query('UPDATE accounts SET encrypted=$2 WHERE id=$1',[user.id,crypto.seal(p,user.id)]);await audit(q,user.id,'profile_updated',user.id);return result({ok:true});
   }
   if(route==='/account'&&req.method==='DELETE') {
    requireUser();if(caps.owner)error(409,'owner_account_protected');if(body.confirm!==true)error(422,'confirmation_required');
    await q.query('UPDATE accounts SET deleted_at=now() WHERE id=$1',[user.id]);
    for(const row of (await q.query('SELECT * FROM records WHERE owner_id=$1 AND deleted_at IS NULL',[user.id])).rows)await saveRecord(row,{...open(row),deletedBy:'user'});
    await q.query('UPDATE records SET deleted_at=now() WHERE owner_id=$1 AND deleted_at IS NULL',[user.id]);
    await q.query('DELETE FROM login_sessions WHERE user_id=$1',[user.id]);await audit(q,user.id,'account_soft_deleted',user.id);return result({ok:true},200,{'Set-Cookie':'medscreen=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/'});
   }
   if(route==='/members'&&req.method==='POST') {
    requireUser();if(!body.name?.trim()||!body.consent)error(422,'member_consent_required');
    const row=await insertRecord('member',{name:String(body.name).slice(0,100),relation:String(body.relation||'other').slice(0,100),phone:String(body.phone||'').slice(0,30),nationalId:digits(body.nationalId||'').slice(0,30),consentAt:new Date().toISOString()});await audit(q,user.id,'member_created',row.id);return result(open(row),201);
   }
   const member=route.match(/^\/members\/([a-f0-9-]{36})$/);
   if(member&&req.method==='GET'){requireUser();return result(open(await getRecord(member[1],'member')));}
   if(member&&req.method==='PUT') {
    requireUser();const row=await getRecord(member[1],'member');if(!body.name?.trim())error(422,'name_required');
    await saveRecord(row,{...open(row),name:String(body.name).slice(0,100),relation:String(body.relation||'other').slice(0,100),phone:String(body.phone||'').slice(0,30),nationalId:digits(body.nationalId||'').slice(0,30)});await audit(q,user.id,'member_updated',row.id);return result({ok:true});
   }
   const deletion=route.match(/^\/(members|results|attachments)\/([a-f0-9-]{36})$/);
   if(deletion&&req.method==='DELETE') {
    requireUser();const kind={members:'member',results:'screening',attachments:'attachment'}[deletion[1]],row=await getRecord(deletion[2],kind);
    await saveRecord(row,{...open(row),deletedBy:'user'});
    await q.query('UPDATE records SET deleted_at=now() WHERE id=$1',[row.id]);if(kind==='member'){for(const child of (await q.query('SELECT * FROM records WHERE member_id=$1 AND owner_id=$2 AND deleted_at IS NULL',[row.id,user.id])).rows)await saveRecord(child,{...open(child),deletedBy:'user'});await q.query('UPDATE records SET deleted_at=now() WHERE member_id=$1 AND owner_id=$2',[row.id,user.id]);}await audit(q,user.id,kind+'_soft_deleted',row.id);return result({ok:true});
   }
   if(route==='/reminders'&&req.method==='POST') {
    requireUser();await getRecord(body.memberId,'member');if(!/^\d{4}-\d{2}-\d{2}$/.test(body.date||''))error(422,'invalid_date');
    const row=await insertRecord('reminder',{date:body.date,note:String(body.note||'').slice(0,500),status:'requested'},body.memberId);await audit(q,user.id,'reminder_requested',row.id);return result(open(row),201);
   }
   if(route==='/attachments'&&req.method==='POST') {
    requireUser();if(!['image/png','image/jpeg','application/pdf'].includes(body.type)||typeof body.base64!=='string'||body.base64.length>7000000)error(422,'invalid_file');
    const bytes=Buffer.from(body.base64,'base64');
    if(bytes.length>5000000||!(body.type==='application/pdf'?bytes.subarray(0,5).toString()==='%PDF-':body.type==='image/png'?bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a':bytes.subarray(0,3).toString('hex')==='ffd8ff'))error(422,'invalid_file');
    const row=await insertRecord('attachment',{name:String(body.name||'document').replace(/[\r\n"\\/]/g,'_').slice(0,150),type:body.type,base64:body.base64});await audit(q,user.id,'attachment_uploaded',row.id);return result({id:row.id},201);
   }
   const attachment=route.match(/^\/attachments\/([a-f0-9-]{36})$/);
   if(attachment&&req.method==='GET') {requireUser();const data=open(await getRecord(attachment[1],'attachment',true));await audit(q,user.id,'attachment_download',data.id);return {status:200,bytes:Buffer.from(data.base64,'base64'),headers:{'Content-Type':data.type,'Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(data.name)}`}};}
   if(route==='/admin/users'&&req.method==='GET') {permit('users');const rows=(await q.query('SELECT * FROM accounts ORDER BY created_at DESC')).rows;return result(rows.map(r=>account(r,user)));}
   if(route==='/admin/records'&&req.method==='GET'){permit('users');return result((await q.query("SELECT records.* FROM records WHERE kind='screening' AND ($1 OR NOT EXISTS (SELECT 1 FROM accounts WHERE accounts.id=records.owner_id AND accounts.roles ? 'owner')) ORDER BY created_at DESC",[!!caps.owner])).rows.map(open));}
   const manualMatch=route.match(/^\/admin\/records(?:\/([a-f0-9-]{36}))?$/);
   if(manualMatch&&['POST','PUT','DELETE'].includes(req.method)){
    permit('users');let row=manualMatch[1]?(await q.query("SELECT * FROM records WHERE id=$1 AND kind='screening'",[manualMatch[1]])).rows[0]:null;
    if(manualMatch[1]&&!row)error(404,'not_found');
    const targetId=row?.owner_id||body.ownerId,target=(await q.query('SELECT * FROM accounts WHERE id=$1',[targetId])).rows[0];
    if(!target||(target.roles.includes('owner')&&!caps.owner))error(404,'not_found');
    if(req.method==='DELETE'){await saveRecord(row,{...open(row),deletedBy:'manager'});await q.query('UPDATE records SET deleted_at=now() WHERE id=$1',[row.id]);await audit(q,user.id,'record_deleted',row.id);return result({ok:true});}
    const previous=row?open(row):null,version=previous?await configAt(q,previous.version):current;
    version.payload=screeningConfig(version.payload,previous?.mode,body.answers);
    const answers=cleanAnswers(version.payload,body.answers),profile=safeProfile(body.profile),language=previous?.language||body.language||'fa';
    const final=compute(version.payload,answers,profile,language);if(final.errors)return result({error:'invalid_fields',fields:final.errors},422);
    const data={...previous,answers,profile,result:final,language,version:version.id,status:'complete',source:'manual',startedAt:previous?.startedAt||new Date().toISOString(),completedAt:previous?.completedAt||new Date().toISOString()};
    if(row){await audit(q,user.id,'record_edited',row.id,{previousEncrypted:row.encrypted});await saveRecord(row,data);}
    else {row=await insertRecord('screening',data,null,target.id);await audit(q,user.id,'record_added',row.id);}
    return result({id:row.id});
   }
   if(route==='/admin/users'&&req.method==='POST') {permit('users');let row;try{row=await newAccount(q,body.phone,body.password,['user'],safeProfile(body.profile));}catch(e){if(['invalid_phone','invalid_password'].includes(e.message))error(422,e.message);if(e.code==='23505')error(409,'phone_exists');throw e;}await audit(q,user.id,'user_created',row.id);return result(account(row,user),201);}
   const targetMatch=route.match(/^\/admin\/users\/([a-f0-9-]{36})(\/dashboard)?$/);
   if(targetMatch){
    permit('users');const target=(await q.query('SELECT * FROM accounts WHERE id=$1',[targetMatch[1]])).rows[0];if(!target)error(404,'not_found');
    if(targetMatch[2]&&req.method==='GET') {await audit(q,user.id,'view_as_user',target.id);const rows=(await q.query('SELECT * FROM records WHERE owner_id=$1 AND deleted_at IS NULL ORDER BY created_at DESC',[target.id])).rows;return result({user:account(target,user),records:rows.map(open).map(r=>r.kind==='attachment'?{...r,base64:undefined}:r),readOnly:true});}
    if(target.roles.includes('owner')&&!caps.owner)error(404,'not_found');
    if(req.method==='PUT') {
     const profile={...crypto.open(target.encrypted,target.id),...safeProfile(body.profile)};
     let roles=target.roles;
     if(body.roles){permit('owner');if(!Array.isArray(body.roles)||!body.roles.length||body.roles.some(r=>!['user','manager','exporter','owner'].includes(r)))error(422,'invalid_roles');if(target.id===user.id&&!body.roles.includes('owner'))error(409,'owner_account_protected');roles=body.roles;}
     const hash=body.password?await passwordHash(body.password):target.password_hash;
     await q.query('UPDATE accounts SET encrypted=$2,roles=$3,password_hash=$4,locked=$5,failures=0 WHERE id=$1',[target.id,crypto.seal(profile,target.id),JSON.stringify(roles),hash,body.locked??target.locked]);
     if(body.password||body.roles||body.locked)await q.query('DELETE FROM login_sessions WHERE user_id=$1',[target.id]);await audit(q,user.id,'user_updated',target.id);return result({ok:true});
    }
    if(req.method==='DELETE'){if(target.roles.includes('owner'))error(409,'owner_account_protected');await q.query('UPDATE accounts SET deleted_at=now() WHERE id=$1',[target.id]);await q.query('DELETE FROM login_sessions WHERE user_id=$1',[target.id]);await audit(q,user.id,'user_deleted_by_manager',target.id);return result({ok:true});}
   }
   if(route==='/admin/versions'&&req.method==='GET'){permit('content');return result((await q.query('SELECT * FROM platform_versions ORDER BY created_at DESC')).rows);}
   if(route==='/admin/versions'&&req.method==='POST') {
    permit('content');const errors=validateConfiguration(body.config);if(errors.length)return result({error:'invalid_configuration',fields:errors},422);
    const vid=id(), report=runScenarios(body.config);await q.query('INSERT INTO platform_versions(id,payload,created_by,test_report) VALUES($1,$2,$3,$4)',[vid,JSON.stringify(body.config),user.id,JSON.stringify(report)]);await audit(q,user.id,'content_saved',vid);return result({id:vid,report},201);
   }
   if(route==='/admin/publish'&&req.method==='POST') {
    permit('content');const row=(await q.query('SELECT * FROM platform_versions WHERE id=$1',[body.id])).rows[0];if(!row)error(404,'not_found');
    const report=runScenarios(row.payload);if(report.some(r=>!r.passed)&&!body.acceptChangedResults)return result({error:'scenario_changes',report},409);
    if(!row.published_at)await q.query('UPDATE platform_versions SET published_at=now() WHERE id=$1',[row.id]);await q.query('UPDATE platform_settings SET active_version=$1 WHERE id=1',[row.id]);await audit(q,user.id,'content_published',row.id,{acceptedChangedResults:!!body.acceptChangedResults});return result({ok:true,report});
   }
   if(route==='/admin/simulate'&&req.method==='POST'){permit('content');const c=body.config||config;const errors=validateConfiguration(c);if(errors.length)return result({error:'invalid_configuration',fields:errors},422);return result({result:compute(c,body.answers||{},body.profile||{},body.language||'fa'),scenarios:runScenarios(c)});}
   if(route==='/admin/audit'&&req.method==='GET') {permit('users');return result((await q.query(`SELECT a.* FROM audit_log a LEFT JOIN accounts u ON a.actor_id=u.id ${caps.owner?'':"WHERE u.roles IS NULL OR NOT (u.roles @> '[\"owner\"]'::jsonb)"} ORDER BY a.created_at DESC LIMIT 1000`)).rows);}
   if(route==='/admin/analytics'&&req.method==='GET') {
    permit('analytics');const rows=(await q.query("SELECT event,page,question,language,created_at FROM analytics WHERE created_at>now()-interval '366 days' ORDER BY created_at")).rows;
    const live=(await q.query("SELECT count(DISTINCT visitor)::int AS count FROM analytics WHERE created_at>now()-interval '90 seconds'")).rows[0].count;
    const testing=(await q.query("SELECT count(DISTINCT visitor)::int AS count FROM analytics WHERE created_at>now()-interval '90 seconds' AND page='/screening'")).rows[0].count;
    const total=(await q.query("SELECT count(*)::int AS count FROM analytics WHERE event='page'")).rows[0].count;
    const dropoff={};for(const row of (await q.query("SELECT * FROM records WHERE kind='screening' AND deleted_at IS NULL AND updated_at<now()-interval '5 minutes'")).rows){const d=open(row);if(d.status==='in_progress'){const key=d.nextQuestion||'1';dropoff[key]=(dropoff[key]||0)+1;}}
    return result({live,testing,total,events:rows,dropoff});
   }
   if(route==='/admin/results'&&req.method==='GET'){permit('export');return result((await q.query("SELECT * FROM records WHERE kind='screening' ORDER BY created_at DESC")).rows.map(open));}
   if(route==='/exports'&&req.method==='GET'){permit('export');const rows=(await q.query("SELECT * FROM records WHERE kind='export' AND owner_id=$1 ORDER BY created_at DESC",[user.id])).rows;return result(rows.map(open).map(({base64,...row})=>row));}
   if(route==='/export-jobs'&&req.method==='POST'){
    permit('export');if(body.scope==='analytics')permit('analytics');
    const row=await insertRecord('export',{job:true,status:'queued',scope:body.scope==='analytics'?'analytics':'screenings',from:body.from,to:body.to});
    startJob={id:row.id,body,request:{method:'POST',headers:{'x-csrf-token':session.csrf,'user-agent':req.headers['user-agent']},socket:{remoteAddress:req.socket.remoteAddress}},cookie};
    await audit(q,user.id,'export_queued',row.id);return result({id:row.id,status:'queued'},202);
   }
   const jobMatch=route.match(/^\/export-jobs\/([a-f0-9-]{36})(\/download)?$/);
   if(jobMatch&&req.method==='GET'){
    permit('export');const data=open(await getRecord(jobMatch[1],'export'));if(data.scope==='analytics')permit('analytics');
    if(jobMatch[2]){if(data.status!=='ready'||new Date(data.expiresAt)<new Date())error(410,'export_expired');await audit(q,user.id,'export_file_download',data.id);return {status:200,bytes:Buffer.from(data.base64,'base64'),headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="medscreen.xlsx"'}};}
    const {base64,...safe}=data;return result(safe);
   }
   if(route==='/exports'&&req.method==='POST') {
    permit('export');const scope=body.scope==='analytics'?'analytics':'screenings';if(scope==='analytics')permit('analytics');
    const from=body.from?new Date(body.from):new Date(0), to=body.to?new Date(body.to):new Date();if(!Number.isFinite(+from)||!Number.isFinite(+to)||from>to)error(422,'invalid_dates');
    const workbook=new ExcelJS.Workbook(), sheet=workbook.addWorksheet(scope);let count=0;
    const calendars=date=>['gregory','persian','islamic'].map(calendar=>new Intl.DateTimeFormat('en-US',{calendar,timeZone:'Asia/Tehran',dateStyle:'short',timeStyle:'medium'}).format(new Date(date)));
    if(scope==='analytics'){
     const rows=(await q.query('SELECT * FROM analytics WHERE created_at >= $1 AND created_at <= $2 ORDER BY created_at',[from.toISOString(),to.toISOString()])).rows;
     sheet.addRow(['ID','Visitor','User','Event','Page','Question','Language','UTC','Gregorian','Persian','Islamic']);for(const r of rows)sheet.addRow([r.id,r.visitor,r.user_id,r.event,r.page,r.question,r.language,new Date(r.created_at).toISOString(),...calendars(r.created_at)]);count=rows.length;
    }else{
     const rows=(await q.query("SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY COALESCE(owner_id::text,guest_hash),member_id ORDER BY created_at,id) AS attempt FROM records WHERE kind='screening') ranked WHERE created_at >= $1 AND created_at <= $2 ORDER BY created_at",[from.toISOString(),to.toISOString()])).rows;
     sheet.addRow(['ID','Owner','Member','Name','Phone','National ID','Age','Sex','Height','Weight','BMI','Conditions','Answers','Result','Timing','Test','Language','IP','Device','Started','Completed','Attempt','Status','Deleted at','Relation','Gregorian','Persian','Islamic','Version','Full profile','Owner profile','Deleted by user','Total visits']);

     for(const r of rows){const d=open(r), u=r.owner_id?(await q.query('SELECT * FROM accounts WHERE id=$1',[r.owner_id])).rows[0]:null, p=u?crypto.open(u.encrypted,u.id):{}, member=r.member_id?(await q.query('SELECT * FROM records WHERE id=$1',[r.member_id])).rows[0]:null, m=member?open(member):{};const n=Number(r.attempt);const h=Number(d.profile?.height)/100,w=Number(d.profile?.weight);sheet.addRow([r.id,r.owner_id,r.member_id,d.profile?.name||m.name||p.name,r.member_id?m.phone:p.phone,d.profile?.nationalId||(r.member_id?m.nationalId:p.nationalId),d.profile?.age,d.profile?.gender,d.profile?.height,d.profile?.weight,h&&w?Math.round(w/h/h*10)/10:'',JSON.stringify(d.profile?.conditions||[]),JSON.stringify(d.answers),d.result?.description,d.result?.timing,d.result?.testLabel,d.language,d.ip,d.device,d.startedAt,d.completedAt,n,r.deleted_at?'deleted':d.status,r.deleted_at?new Date(r.deleted_at).toISOString():'',m.relation||'self',...calendars(r.created_at),d.version,JSON.stringify(d.profile||{}),JSON.stringify(p),r.deleted_at&&d.deletedBy==='user'?'yes':'',Number((await q.query("SELECT count(*) AS n FROM analytics WHERE event='page' AND (user_id=$1 OR visitor=$2)",[r.owner_id,r.guest_hash])).rows[0].n)]);}count=rows.length;
    }
    sheet.getRow(1).font={bold:true};sheet.views=[{state:'frozen',ySplit:1}];sheet.columns.forEach(c=>{c.width=22;});sheet.autoFilter={from:'A1',to:{row:1,column:sheet.columnCount}};
    const bytes=await workbook.xlsx.writeBuffer();await insertRecord('export',{scope,from:from.toISOString(),to:to.toISOString(),count});await audit(q,user.id,'export_download',scope,{count,from:from.toISOString(),to:to.toISOString()});
    return {status:200,bytes,headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':`attachment; filename="medscreen-${scope}.xlsx"`,'X-Row-Count':String(count)}};
   }
   error(404,'not_found');
  });
  if(startJob)setImmediate(async()=>{
   const job=startJob;
   try{
    const rendered=await handle(job.request,'/exports',job.body,job.cookie);
    if(!rendered.bytes)throw new Error('export_failed');
    await transaction(async q=>{const row=(await q.query('SELECT * FROM records WHERE id=$1',[job.id])).rows[0];const data=open(row);await q.query('UPDATE records SET encrypted=$2,updated_at=now() WHERE id=$1',[job.id,crypto.seal({...data,status:'ready',count:Number(rendered.headers['X-Row-Count']),base64:Buffer.from(rendered.bytes).toString('base64'),expiresAt:new Date(Date.now()+86400000).toISOString()},job.id)]);});
   }catch(e){await transaction(async q=>{const row=(await q.query('SELECT * FROM records WHERE id=$1',[job.id])).rows[0];if(row)await q.query('UPDATE records SET encrypted=$2 WHERE id=$1',[job.id,crypto.seal({...open(row),status:'failed',error:'export_failed'},job.id)]);}).catch(()=>{});}
  });
  return output;
 }
 return {initialize,handle,transaction};
}
