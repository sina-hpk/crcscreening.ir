import { normalizeDigits, validateAge } from './age.js';

export const localize = (value, language='fa') => typeof value === 'string' ? value : value?.[language] ?? value?.fa ?? '';
export const warningClearResult={title:{fa:'علامت خطر گزارش نشده است',en:'No warning signs reported',ar:'لم تُذكر أعراض تحذيرية'},description:{fa:'در پاسخ‌های شما علامت خطر گزارش نشده است. این نتیجه جایگزین غربالگری کامل یا نظر پزشک نیست.',en:'You reported no warning signs. This does not replace full screening or medical assessment.',ar:'لم تذكر أعراضاً تحذيرية. لا تحل هذه النتيجة محل التحري الكامل أو تقييم الطبيب.'},color:'#146c94',urgency:'routine'};
export function screeningConfig(config,mode,answers={}){
 if(mode!=='symptoms')return config;
 const question=config.questions.find(q=>q.id==='1');
 if(answers['1']?.includes('11'))return {...config,sections:config.sections.map(s=>s.id===question?.section?{...s,enabled:true,order:Math.min(...config.sections.map(v=>v.order))-1}:s),questions:config.questions.map(q=>q.id==='1'?{...q,enabled:true,when:[]}:q)};
 return {...config,mode:'symptoms',sections:config.sections.map(s=>({...s,enabled:s.id===question?.section})),questions:question?[{...question,enabled:true,when:[]}]:[],rules:config.rules.filter(r=>r.when?.length&&r.when.every(c=>c.field==='1')),results:{...config.results,warning_clear:config.results.warning_clear||warningClearResult}};
}
export function matches(conditions=[], answers={}) {
 return conditions.every(c => {
  const value=answers[c.field], values=Array.isArray(value)?value:[value];
  if(c.op==='eq') return String(value)===String(c.value);
  if(c.op==='in') return values.some(v=>(c.value||[]).map(String).includes(String(v)));
  if(c.op==='notIn') return !values.some(v=>(c.value||[]).map(String).includes(String(v)));
  if(c.op==='gte') return value!==undefined && Number(value)>=Number(c.value);
  if(c.op==='lt') return value!==undefined && Number(value)<Number(c.value);
  return false;
 });
}
export function activeQuestions(config, answers) {
 return config.sections.filter(s=>s.enabled).sort((a,b)=>a.order-b.order)
 .flatMap(section=>config.questions.filter(q=>q.section===section.id&&q.enabled!==false&&matches(q.when,answers)).sort((a,b)=>a.order-b.order));
}
export function cleanAnswers(config, submitted) {
 const enabledSections=new Set(config.sections.filter(s=>s.enabled).map(s=>s.id));
 const known=new Set(config.questions.filter(q=>q.enabled!==false&&enabledSections.has(q.section)).map(q=>q.id));
 let answers=Object.fromEntries(Object.entries(submitted||{}).filter(([k])=>known.has(k)));
 for(let i=0;i<config.questions.length;i++) {
  const ids=new Set(activeQuestions(config,answers).map(q=>q.id));
  answers=Object.fromEntries(Object.entries(answers).filter(([k])=>ids.has(k)));
 }
 return answers;
}
export function validateAnswers(config, answers, profile={}, complete=true) {
 const errors={};
 for(const q of activeQuestions(config,answers)) {
  const value=answers[q.id];
  if(value===undefined||value===''||(Array.isArray(value)&&!value.length)) {if(complete&&q.required!==false)errors[q.id]='required';continue;}
  if(q.type==='number') {
   const n=Number(normalizeDigits(value));
   if(!/^\d+$/.test(normalizeDigits(value))||n<(q.min??1)||n>(q.max??100))errors[q.id]='invalid';
  } else {
   const values=q.type==='multi'?(Array.isArray(value)?value:[]):[value];
   if(!values.length||values.some(v=>!q.options.some(o=>String(o.id)===String(v))))errors[q.id]='invalid';
   if(q.exclusive?.some(v=>values.includes(v))&&values.length>1)errors[q.id]='exclusive';
  }
 }
 if(complete) {
  if(validateAge(profile.age,answers['11']))errors.age='invalid';
  for(const field of config.fields.filter(f=>f.visible&&f.required))if(!profile[field.id])errors[field.id]='required';
  if(profile.gender&&!['male','female'].includes(profile.gender))errors.gender='invalid';
  for(const id of ['height','weight'])if(profile[id]&&(!Number.isFinite(Number(profile[id]))||Number(profile[id])<=0||Number(profile[id])>500))errors[id]='invalid';
 }
 return errors;
}
export function compute(config, submitted, profile, language='fa') {
 const answers=cleanAnswers(config,submitted), errors=validateAnswers(config,answers,profile);
 if(Object.keys(errors).length)return {errors};
 const a={...answers,age:Number(normalizeDigits(profile.age))}, p=config.parameters, candidates=[];
 const add=(id,years=0,test='colonoscopy',priority=50)=>candidates.push({id,years:Math.max(0,years),test,priority});
 for(const rule of config.rules.filter(r=>r.enabled!==false))if(matches(rule.when,a))add(rule.result,rule.years||0,rule.test||'colonoscopy',rule.priority??50);
 const independent=new Set(config.rules.filter(r=>r.enabled!==false&&r.mode==='independent'&&matches(r.when,a)).map(r=>r.result));
 if(independent.size){for(let i=candidates.length-1;i>=0;i--)if(!independent.has(candidates[i].id))candidates.splice(i,1);}
 const special=independent.size>0||candidates.some(c=>c.priority<50);
 if(config.mode==='symptoms'&&!candidates.length)add('warning_clear',0,'review',90);
 if(!special&&config.mode!=='symptoms') {
  const report=a['25']||[];
  if(a['26']&&report.some(v=>['2','3','4','5','6'].includes(v))) {
   const high=report.some(v=>['3','4','5','6'].includes(v));
   add('follow_up',(high?[2,1,0]:[6,5,4])[Number(a['26'])-1]);
  }
  if(a['45'])add('ibd_follow_up',p.ibdFollowUpYears-Number(a['45']));
  if(a['46']==='1')add('radiation',p.radiationStartAge-a.age);
  if(a['51']==='1'&&a['54'])add('family',Math.min(p.familyStartAgeCap,Number(a['54'])-p.familyYearsBeforeDiagnosis)-a.age);
  if(['1','3'].includes(a['31']))add('lynch',p.lynchStartAge-a.age,'colonoscopy',20);
  if(a['31']==='2')add('fap',p.fapStartAge-a.age,'colonoscopy',20);
  if(a.age>=p.generalStartAge&&a.age<=p.generalEndAge&&candidates.length)add('risk_now',0);
  if(!candidates.length) {
   if(a.age>p.generalEndAge)add('over_75',0,'consult',30);
   else if(a.age<18)add('under_18',20-a.age,'review',90);
   else add(a.age<p.generalStartAge?'general_future':'general_now',p.generalStartAge-a.age,'fit',90);
  }
 }
 candidates.sort((x,y)=>x.priority-y.priority||x.years-y.years||config.testOrder.indexOf(x.test)-config.testOrder.indexOf(y.test)||x.id.localeCompare(y.id));
 const selected=candidates[0], result=config.results[selected.id];
 const timing=selected.years?localize(config.text.years,language).replace('{years}',selected.years):localize(config.text.now,language);
 const test=localize(config.tests[selected.test],language);
 const render=value=>localize(value,language).replaceAll('{years}',selected.years).replaceAll('{timing}',timing).replaceAll('{test}',test).replaceAll('{startAge}',p.generalStartAge);
 return {...selected,language,title:render(result.title),description:render(result.description),color:result.color,urgency:result.urgency,timing,testLabel:test};
}
export function validateConfiguration(c) {
 const errors=[];
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 if(!object(c)||!['questions','sections','rules','fields','pages','conditions','languages','testOrder','scenarios'].every(k=>Array.isArray(c[k]))||!['results','parameters','text','tests','settings','brand'].every(k=>object(c[k])))return ['invalid_configuration'];
 if(!['questions','sections','rules','fields','pages','scenarios'].every(k=>c[k].every(object)))return ['invalid_configuration'];
 if(c.questions.some(q=>!Array.isArray(q.when)||q.when.some(v=>!object(v))||(q.type!=='number'&&(!Array.isArray(q.options)||q.options.some(v=>!object(v)))))||c.rules.some(r=>!Array.isArray(r.when)||r.when.some(v=>!object(v))))return ['invalid_configuration'];
 const requiredParameters=['generalStartAge','generalEndAge','familyStartAgeCap','familyYearsBeforeDiagnosis','radiationStartAge','ibdFollowUpYears','lynchStartAge','fapStartAge'];
 if(requiredParameters.some(k=>!Number.isInteger(c.parameters[k])))errors.push('missing_parameter');
 const requiredResults=['follow_up','ibd_follow_up','radiation','family','lynch','fap','risk_now','over_75','under_18','general_future','general_now'];
 if(requiredResults.some(k=>!object(c.results[k])))errors.push('missing_result');
 if(['colonoscopy','consult','review','fit'].some(k=>!c.tests[k]||!c.testOrder.includes(k)))errors.push('missing_test');
 if(['years','now','privacy','finish'].some(k=>!c.text[k]))errors.push('missing_text');
 if(new Set(c.sections.map(s=>s.id)).size!==c.sections.length||c.sections.some(s=>typeof s.id!=='string'||!Number.isFinite(s.order)))errors.push('section');
 for(const item of [...c.questions,...c.rules])for(const cond of item.when){if(['in','notIn'].includes(cond.op)&&!Array.isArray(cond.value))errors.push('condition_value');if(['gte','lt'].includes(cond.op)&&!Number.isFinite(Number(cond.value)))errors.push('condition_value');}
 for(const r of c.rules)if((r.mode&&!['independent','compete'].includes(r.mode))||(r.test&&!c.tests[r.test])||(r.years!==undefined&&(!Number.isFinite(r.years)||r.years<0)))errors.push('rule_value');
 for(const value of Object.values(c.results))if(!object(value)||!value.title||!value.description)errors.push('result');
 if(c.scenarios.some(s=>!object(s.answers)||!object(s.profile)||typeof s.expected!=='string'))errors.push('scenario');
 if(!c||!Array.isArray(c.questions)||!Array.isArray(c.sections)||!Array.isArray(c.rules)||!c.results||!c.parameters||!c.text)return ['invalid_configuration'];
 if(!c.languages?.includes('fa')||c.languages.some(l=>!['fa','en','ar'].includes(l)))errors.push('languages');
 if(c.questions.length>200||c.rules.length>300)errors.push('too_many_items');
 if(new Set(c.questions.map(q=>q.id)).size!==c.questions.length)errors.push('duplicate_question');
 const sections=new Set(c.sections.map(s=>s.id)), ids=new Set(c.questions.map(q=>q.id));
 for(const q of c.questions) {
  if(!sections.has(q.section)||!['single','multi','number'].includes(q.type)||!Number.isFinite(q.order))errors.push('question:'+q.id);
  if(q.type!=='number'&&(!q.options?.length||new Set(q.options.map(o=>o.id)).size!==q.options.length))errors.push('options:'+q.id);
 }
 for(const item of [...c.questions,...c.rules])for(const cond of item.when||[])if(!['eq','in','notIn','gte','lt'].includes(cond.op)||(!ids.has(cond.field)&&cond.field!=='age'))errors.push('condition');
 for(const r of c.rules)if(!c.results[r.result]||!Number.isFinite(r.priority))errors.push('rule:'+r.id);
 for(const value of Object.values(c.parameters))if(!Number.isInteger(value)||value<0||value>100)errors.push('parameter');
 if(c.parameters.generalStartAge>=c.parameters.generalEndAge)errors.push('age_limits');
 if(!c.fields?.some(f=>f.id==='age'&&f.visible&&f.required))errors.push('age_required');
 if(c.settings?.smsEnabled)errors.push('sms_provider_not_configured');
 return [...new Set(errors)];
}
export function runScenarios(config) {
 return (config.scenarios||[]).map(s=>{const actual=compute(config,s.answers,s.profile);return {name:s.name,expected:s.expected,actual:actual.id||'invalid',passed:actual.id===s.expected&&(!('years'in s)||s.years===actual.years)};});
}
