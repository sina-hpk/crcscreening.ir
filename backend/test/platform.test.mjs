import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { createPlatform } from '../src/platform.mjs';
import { migrate } from '../src/migrations.mjs';
import { createApp } from '../src/app.mjs';
import { createRepository } from '../src/database.mjs';
import { vault,passwordHash,passwordMatches } from '../src/security.mjs';
import { platformSeed } from '../src/platform-seed.mjs';
import { compute,validateConfiguration,runScenarios,activeQuestions,screeningConfig } from '../../src/domain/platformEngine.js';

test('encrypted fields are authenticated and passwords are salted',async()=>{
 const v=vault('ab'.repeat(32)),a=v.seal({age:30},'one'),b=v.seal({age:30},'one');
 assert.notEqual(a,b);assert.deepEqual(v.open(a,'one'),{age:30});assert.throws(()=>v.open(a,'two'));
 const hash=await passwordHash('۱۲۳۴');assert.equal(await passwordMatches('1234',hash),true);assert.equal(await passwordMatches('1235',hash),false);
});
test('configurable engine handles disabled/reordered symptoms and explicit priorities',()=>{
 const c=platformSeed();assert.deepEqual(validateConfiguration(c),[]);assert.ok(runScenarios(c).every(s=>s.passed));
 c.sections[0].order=99;assert.equal(activeQuestions(c,{}) .at(-1).id,'1');
 c.sections[0].enabled=false;
 const input={...c.scenarios[0].answers,'1':['1']};
 assert.equal(compute(c,input,c.scenarios[0].profile).id,'general_future');
 c.sections[0].enabled=true;assert.equal(compute(c,{'1':['1']},{age:30,gender:'female'}).id,'emergency');
});
test('complete authenticated platform lifecycle with role and ownership enforcement',async t=>{
 const pg=new PGlite(),db={query:async(sql,params)=>params?pg.query(sql,params):(await pg.exec(sql)).at(-1)};
 await migrate(db);let credentials;
 const platform=createPlatform({db,secret:'ac'.repeat(32),credentialWriter:async c=>{credentials=c;}});await platform.initialize();
 const app=createApp({repository:createRepository(db),platform,logger:{error:()=>{}}});await new Promise(r=>app.listen(0,'127.0.0.1',r));
 t.after(async()=>{await new Promise(r=>app.close(r));await pg.close();});
 const base=`http://127.0.0.1:${app.address().port}/api/v2`;
 function client(){let cookie='',csrf='';return async(path,body,method)=>{
  const response=await fetch(base+path,{method:method||(body?'POST':'GET'),headers:{Cookie:cookie,'Content-Type':'application/json','X-CSRF-Token':csrf},...(body?{body:JSON.stringify(body)}:{})});
  if(response.headers.get('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  if(response.headers.get('content-type')?.includes('spreadsheet'))return {status:response.status,bytes:await response.arrayBuffer()};
  const data=await response.json();if(data.csrf)csrf=data.csrf;return {status:response.status,data};
 };}
 const owner=client(),manager=client(),patient=client(),stranger=client();
 for(const c of [owner,manager,patient,stranger])assert.equal((await c('/session',{})).status,200);
 for(const [c,role] of [[owner,'owner'],[manager,'manager']]){const credential=credentials.find(v=>v.role===role);assert.equal((await c('/login',credential)).status,200);}
 const pub=(await patient('/config')).data,scenario=pub.config.scenarios[0];
 const warning=(await patient('/screenings',{language:'fa',mode:'symptoms'})).data;
 assert.equal(warning.mode,'symptoms');assert.deepEqual(warning.config.questions.map(q=>q.id),['1']);
 assert.equal((await patient('/screenings/'+warning.id)).data.config.mode,'symptoms');
 const continuedWarning=await patient('/screenings/'+warning.id,{revision:warning.revision,answers:{'1':['11']},profile:{}},'PUT');assert.equal(continuedWarning.status,200);assert.ok(continuedWarning.data.config.questions.some(q=>q.id==='11'));
 let draft=(await patient('/screenings',{language:'fa'})).data;
 const save=await patient('/screenings/'+draft.id,{revision:draft.revision,answers:scenario.answers,profile:scenario.profile},'PUT');assert.equal(save.status,200);draft=save.data;
 assert.equal((await stranger('/screenings/'+draft.id)).status,404);
 const completed=await patient('/screenings/'+draft.id+'/complete',{revision:draft.revision,answers:scenario.answers,profile:{...scenario.profile,name:'Test user'},phone:'09120000001',password:'۱۲۳۴۵۶',consent:true});
 assert.equal(completed.status,200);assert.equal(completed.data.result.id,'general_future');
 assert.equal((await patient('/dashboard')).data.records.filter(r=>r.status==='complete').length,1);
 const stored=(await db.query('SELECT encrypted,password_hash FROM accounts WHERE id=$1',[completed.data.user.id])).rows[0];assert.ok(!stored.encrypted.includes('Test user'));assert.ok(!stored.password_hash.includes('۱۲۳۴۵۶'));
 const member=await patient('/members',{name:'Parent',relation:'father',consent:true});assert.equal(member.status,201);
 assert.equal((await stranger('/members/'+member.data.id,{name:'Changed'},'PUT')).status,401);
 const familyDraft=(await patient('/screenings',{language:'en',memberId:member.data.id})).data;
 assert.equal((await patient('/screenings/'+familyDraft.id+'/complete',{revision:1,answers:scenario.answers,profile:scenario.profile,consent:true})).status,200);
 const owners=(await manager('/admin/users')).data.filter(u=>u.phone==='+989906008051');assert.equal(owners.length,1);assert.deepEqual(owners[0].roles,['user']);
 assert.equal((await manager('/admin/users/'+owners[0].id,{roles:['user']},'PUT')).status,404);
 assert.equal((await patient('/admin/users')).status,404);
 const expUser=await owner('/admin/users',{phone:'09120000002',password:'1234',profile:{name:'Exporter'}});assert.equal(expUser.status,201);
 assert.equal((await owner('/admin/users/'+expUser.data.id,{roles:['exporter']},'PUT')).status,200);
 const exporter=client();await exporter('/session',{});await exporter('/login',{phone:'09120000002',password:'1234'});
 assert.equal((await exporter('/admin/analytics')).status,404);
 assert.equal((await exporter('/exports',{scope:'analytics'})).status,404);
 const xlsx=await exporter('/exports',{scope:'screenings'});assert.equal(xlsx.status,200);assert.equal(Buffer.from(xlsx.bytes).subarray(0,2).toString(),'PK');
 assert.equal((await manager('/role-preview',{role:'owner'})).status,404);
 assert.equal((await owner('/role-preview',{role:'user'})).status,200);
 assert.equal((await owner('/admin/records')).status,404);
 assert.equal((await owner('/role-preview',{role:'owner'})).status,200);
 assert.equal((await owner('/session',{})).data.canPreviewRole,true);
 const manual=await manager('/admin/records',{ownerId:completed.data.user.id,answers:scenario.answers,profile:scenario.profile});assert.equal(manual.status,200);
 const records=await manager('/admin/records');assert.equal(records.status,200);assert.ok(records.data.some(r=>r.id===manual.data.id));
 assert.equal((await manager('/admin/records/'+manual.data.id,{answers:scenario.answers,profile:scenario.profile},'PUT')).status,200);
 assert.equal((await manager('/admin/records/'+manual.data.id,{},'DELETE')).status,200);
 const job=await exporter('/export-jobs',{scope:'screenings'});assert.equal(job.status,202);
 let jobState;
 for(let attempt=0;attempt<100;attempt++){jobState=await exporter('/export-jobs/'+job.data.id);if(['ready','failed'].includes(jobState.data.status))break;await new Promise(resolve=>setTimeout(resolve,25));}
 assert.equal(jobState.data.status,'ready');assert.equal(jobState.data.base64,undefined);
 assert.equal((await patient('/export-jobs/'+job.data.id+'/download')).status,404);
 const downloaded=await exporter('/export-jobs/'+job.data.id+'/download');assert.equal(downloaded.status,200);assert.equal(Buffer.from(downloaded.bytes).subarray(0,2).toString(),'PK');
 const changed=structuredClone(pub.config);changed.sections[0].order=90;
 const version=await manager('/admin/versions',{config:changed});assert.equal(version.status,201);
 assert.equal((await manager('/admin/publish',{id:version.data.id})).status,200);
 assert.equal((await patient('/config')).data.version,version.data.id);
 assert.equal((await patient('/screenings/'+completed.data.id)).data.version,pub.version);
 assert.equal((await owner('/admin/publish',{id:pub.version})).status,200);
 assert.equal((await patient('/results/'+completed.data.id,{},'DELETE')).status,200);
 const exported=(await exporter('/admin/results')).data.find(r=>r.id===completed.data.id);assert.ok(exported.deletedAt);
 await patient('/logout',{});const bad=(await patient('/screenings',{language:'fa'})).data;
 assert.equal((await patient('/screenings/'+bad.id+'/complete',{revision:1,answers:scenario.answers,profile:scenario.profile,phone:'09120000001',password:'9999',consent:true})).status,409);
 assert.equal((await patient('/login',{phone:'09120000001',password:'123456'})).status,200);
 assert.equal((await patient('/account',{confirm:true},'DELETE')).status,200);
 await patient('/session',{});const fresh=(await patient('/screenings',{language:'fa'})).data;
 assert.equal((await patient('/screenings/'+fresh.id+'/complete',{revision:1,answers:scenario.answers,profile:scenario.profile,phone:'09120000001',password:'654321',consent:true})).status,200);
});

test('invalid editor data is rejected without throwing',()=>{
 for(const value of [null,{}, {questions:[null]}, {...platformSeed(),languages:{}},{...platformSeed(),rules:[{when:{}}]},{...platformSeed(),questions:[{type:'single',when:[],options:[null]}]}])assert.ok(validateConfiguration(value).length);
 const c=platformSeed();delete c.parameters.familyStartAgeCap;assert.ok(validateConfiguration(c).includes('missing_parameter'));
 const d=platformSeed();d.rules[0].when=[{field:'1',op:'in',value:'bad'}];assert.ok(validateConfiguration(d).includes('condition_value'));
});
test('standalone warning check ignores disabled main section and unrelated risk rules',()=>{
 const config=platformSeed();config.sections[0].enabled=false;
 const isolated=screeningConfig(config,'symptoms');
 assert.deepEqual(activeQuestions(isolated,{}).map(q=>q.id),['1']);
 assert.equal(compute(isolated,{'1':['1']},{age:80,gender:'female'}).id,'emergency');
 const continued=screeningConfig(config,'symptoms',{'1':['11']});assert.ok(activeQuestions(continued,{'1':['11']}).some(q=>q.id==='11'));assert.equal(continued.mode,undefined);
 assert.equal(compute(isolated,{'1':['10']},{age:30,gender:'male'}).id,'education');
 assert.equal(config.sections[0].enabled,false);
});
test('independent custom rules override competitors while competition respects priority',()=>{
 const c=platformSeed(),s=c.scenarios[0];
 c.results.custom={title:{fa:'آزمایش'},description:{fa:'آزمایش'},color:'#146c94'};
 c.rules.push({id:'custom',when:[],result:'custom',priority:100,years:2,test:'fit',mode:'independent'});
 assert.equal(compute(c,s.answers,s.profile).id,'custom');
 c.rules.at(-1).mode='compete';c.rules.at(-1).priority=100;
 c.rules.push({id:'other',when:[],result:'doctor',priority:1,test:'consult'});
 assert.equal(compute(c,s.answers,s.profile).id,'doctor');
});