import { questionsData } from '../../src/data/questionsData.js';
export const L=(fa,en,ar)=>({fa,en,ar});
const qTranslations={
 '1':['Which symptoms have you experienced recently?','ما الأعراض التي ظهرت لديك مؤخراً؟', ['Blood in stool or rectal bleeding','Black, sticky or tarry stool','Inability to pass gas/stool or repeated vomiting','Persistent change in bowel habits','Incomplete evacuation or unusually narrow stool','Unexplained weight loss','Unexplained fever or night sweats','Recurrent abdominal pain or bloating','Iron deficiency anaemia','I do not know','None'],['دم في البراز أو نزيف شرجي','براز أسود لزج أو قطراني','عدم خروج الغازات أو البراز أو قيء متكرر','تغير مستمر في عادات التبرز','شعور بعدم الإفراغ أو براز رفيع','نقص وزن غير مفسر','حمى أو تعرق ليلي غير مفسر','ألم بطني أو انتفاخ متكرر','فقر الدم بنقص الحديد','لا أعلم','لا شيء مما سبق']],
 '11':['What is your age range?','ما فئتك العمرية؟',['Under 18','18–44','45–75','Over 75'],['أقل من ١٨','١٨–٤٤','٤٥–٧٥','أكثر من ٧٥']],
 '21':['Have you had a stool blood test (FIT/OB)?','هل أجريت فحص الدم الخفي في البراز؟'],
 '22':['Was your stool blood test positive?','هل كانت نتيجة فحص الدم الخفي إيجابية؟'],
 '23':['Have you had a colonoscopy?','هل أجريت تنظير القولون؟'],
 '24':['Was the colonoscopy normal without polyps or malignancy?','هل كان تنظير القولون طبيعياً دون سلائل أو ورم خبيث؟'],
 '25':['What did your latest colonoscopy/pathology report show?','ماذا أظهر تقرير تنظير القولون أو التشريح المرضي الأخير؟',['Small hyperplastic polyps under 10 mm','1–2 small adenomas under 10 mm','Three or more adenomas','Adenoma 10 mm or larger','Villous features or high-grade dysplasia','Hyperplastic polyp over 10 mm'],['سلائل مفرطة التنسج أصغر من ١٠ مم','ورم غدي واحد أو اثنان أصغر من ١٠ مم','ثلاثة أورام غدية أو أكثر','ورم غدي بحجم ١٠ مم أو أكثر','مكونات زغابية أو خلل تنسج عالي الدرجة','سليلة مفرطة التنسج أكبر من ١٠ مم']],
 '26':['When was your latest colonoscopy?','متى أجريت آخر تنظير للقولون؟',['Less than a year ago','1–2 years ago','More than 3 years ago'],['منذ أقل من سنة','منذ سنة إلى سنتين','منذ أكثر من ٣ سنوات']],
 '31':['Which hereditary syndrome has been diagnosed in you or a first-degree relative?','أي متلازمة وراثية شُخصت لديك أو لدى قريب من الدرجة الأولى؟',['Lynch syndrome','Familial adenomatous polyposis (FAP)','MUTYH-associated polyposis (MAP)','None / unknown'],['متلازمة لينش','داء السلائل الغدي العائلي FAP','داء السلائل المرتبط بـ MUTYH','لا شيء / لا أعلم']],
 '34':['Have you been diagnosed with any of these conditions?','هل شُخصت بأي من الحالات التالية؟',['Cystic fibrosis','Acromegaly','Kidney transplant','None'],['التليف الكيسي','ضخامة الأطراف','زرع الكلى','لا شيء']],
 '41':['Have you been diagnosed with inflammatory bowel disease (IBD)?','هل شُخصت بمرض الأمعاء الالتهابي؟'],
 '42':['Which description applies to your IBD?','أي وصف ينطبق على مرض الأمعاء لديك؟',['Proctitis limited to the rectum','Ulcerative colitis beyond the rectum','Crohn’s disease involving the colon','Crohn’s without colonic involvement','Unknown'],['التهاب المستقيم المحدود','التهاب قولون تقرحي يتجاوز المستقيم','داء كرون مع إصابة القولون','داء كرون دون إصابة القولون','لا أعلم']],
 '43':['Have you been diagnosed with primary sclerosing cholangitis (PSC)?','هل شُخصت بالتهاب الأقنية الصفراوية المصلب الأولي؟'],
 '44':['How long have you had colitis symptoms or an IBD diagnosis?','منذ متى بدأت أعراض التهاب القولون أو شُخص المرض؟',['Less than 8 years','8 years or longer','Unknown'],['أقل من ٨ سنوات','٨ سنوات أو أكثر','لا أعلم']],
 '45':['How many years ago did the symptoms/diagnosis begin?','منذ كم سنة بدأت الأعراض أو التشخيص؟',Array.from({length:7},(_,i)=>`${i+1} years`),Array.from({length:7},(_,i)=>`${i+1} سنة`)],
 '46':['Before age 18, did you have radiation treatment or imaging of the abdomen/pelvis?','هل خضعت قبل سن ١٨ للعلاج الإشعاعي أو تصوير البطن والحوض؟'],
 '51':['Has a first-degree relative had advanced polyps or colorectal cancer?','هل أُصيب قريب من الدرجة الأولى بسليلة متقدمة أو سرطان القولون والمستقيم؟'],
 '54':['At what age was the relative diagnosed?','كم كان عمر قريبك عند التشخيص؟']
};
export function platformSeed() {
 const noSymptoms={field:'1',op:'notIn',value:['1','2','3','4','5','6','7','8','9','10']};
 const normalAge={field:'11',op:'notIn',value:['4']};
 const noSyndrome={field:'31',op:'notIn',value:['1','2','3']};
 const noSpecial={field:'34',op:'notIn',value:['1','2','3']};
 const noPositive={field:'22',op:'notIn',value:['1']};
 const eq=(field,value)=>({field,op:'eq',value});
 const conditions={
 '11':[noSymptoms], '21':[noSymptoms,{field:'11',op:'in',value:['2','3']}],
 '22':[eq('21','1')], '23':[noSymptoms,{field:'11',op:'in',value:['2','3']},noPositive],
 '24':[eq('23','1')], '25':[eq('24','2')], '26':[{field:'25',op:'in',value:['2','3','4','5','6']}],
 '31':[noSymptoms,normalAge,noPositive], '34':[noSymptoms,normalAge,noPositive,noSyndrome],
 '41':[noSymptoms,normalAge,noPositive,noSyndrome,noSpecial], '42':[eq('41','1')],
 '43':[{field:'42',op:'in',value:['2','3','5']}], '44':[eq('43','2')], '45':[eq('44','1')],
 '46':[noSymptoms,normalAge,noPositive,noSyndrome,noSpecial,{field:'43',op:'notIn',value:['1']},{field:'44',op:'notIn',value:['2','3']}],
 '51':[noSymptoms,normalAge,noPositive,noSyndrome,noSpecial,{field:'43',op:'notIn',value:['1']},{field:'44',op:'notIn',value:['2','3']}], '54':[eq('51','1')]
 };
 const questions=Object.entries(questionsData).filter(([id])=>!['32','33','47','53','61'].includes(id)).map(([id,q])=>{
  const tr=qTranslations[id];
  return {id,section:String(q.step),order:Number(id),enabled:true,required:true,
   type:id==='54'?'number':['1','25'].includes(id)?'multi':'single',min:1,max:100,
   label:L(q.text,tr[0],tr[1]),help:L(q.description||'','',''),when:conditions[id]||[],
   exclusive:id==='1'?['10','11']:[],options:q.options.map((o,i)=>({id:String(o.id),label:L(o.text,tr[2]?.[i]||['Yes','No'][i],tr[3]?.[i]||['نعم','لا'][i])}))};
 });
 const result=(fa,en,ar,urgency='medium',color='#146c94')=>({title:L('نتیجه غربالگری','Screening result','نتيجة التحري'),description:L(fa,en,ar),urgency,color});
 const results={
 emergency:result('فوراً به اورژانس یا مرکز درمانی مراجعه کنید.','Seek emergency medical care immediately.','اطلب الرعاية الطبية الطارئة فوراً.','urgent','#b42318'),
 specialist:result('در اولین فرصت به فوق تخصص گوارش مراجعه کنید.','See a gastroenterologist as soon as possible.','راجع اختصاصي الجهاز الهضمي في أقرب وقت.','high'),
 doctor:result('برای ارزیابی به پزشک عمومی یا متخصص داخلی مراجعه کنید.','Consult a general practitioner or internist for assessment.','راجع طبيباً عاماً أو اختصاصي باطنية للتقييم.'),
 education:result('برای آشنایی با علائم خطر، صفحه آموزش علائم را مطالعه کنید.','Read the warning signs information page.','اقرأ صفحة التوعية بالأعراض التحذيرية.','low'),
 positive:result('آزمایش شما مثبت گزارش شده است؛ در اسرع وقت برای کولونوسکوپی به پزشک مراجعه کنید.','Your stool test was positive. Arrange a colonoscopy promptly with your doctor.','نتيجة فحص البراز إيجابية. راجع الطبيب لإجراء تنظير القولون في أقرب وقت.','high'),
 urgent:result('با توجه به سوابق بیماری، در اسرع وقت برای بررسی و کولونوسکوپی به فوق تخصص گوارش مراجعه کنید.','Based on your history, consult a gastroenterologist promptly for evaluation and colonoscopy.','استناداً إلى تاريخك المرضي، راجع اختصاصي الجهاز الهضمي سريعاً للتقييم والتنظير.','high'),
 over_75:result('برای تصمیم‌گیری بر اساس شرایط بالینی خود به پزشک مراجعه کنید.','Discuss an individualized screening decision with your doctor.','ناقش قرار التحري المناسب لحالتك مع طبيبك.'),
 under_18:result('از ۲۰ سالگی برای ارزیابی مجدد غربالگری مراجعه کنید.','Return for a screening reassessment at age 20.','عُد لإعادة تقييم التحري في سن ٢٠.','low'),
 general_future:result('غربالگری عمومی شما از {startAge} سالگی شروع می‌شود؛ {timing} برای ارزیابی مراجعه کنید.','Routine screening starts at age {startAge}; return {timing}.','يبدأ التحري الروتيني في سن {startAge}؛ راجع الطبيب {timing}.','low'),
 general_now:result('اکنون زمان غربالگری است؛ برای FIT/OB سالانه یا کولونوسکوپی طبق نظر پزشک مراجعه کنید.','Screening is due now. Discuss annual FIT/OB or colonoscopy with your doctor.','حان موعد التحري. ناقش مع الطبيب فحص FIT/OB السنوي أو تنظير القولون.'),
 };
 for(const [id,fa,en,ar] of [
 ['follow_up','بر اساس گزارش کولونوسکوپی','Based on your colonoscopy report','وفق تقرير تنظير القولون'],
 ['ibd_follow_up','با توجه به بیماری التهابی روده','Based on your inflammatory bowel disease','استناداً إلى مرض الأمعاء الالتهابي'],
 ['family','با توجه به سابقه خانوادگی','Based on your family history','استناداً إلى تاريخك العائلي'],
 ['radiation','با توجه به سابقه پرتودرمانی','Based on your radiation history','استناداً إلى تاريخ التعرض للإشعاع'],
 ['lynch','با توجه به سندرم لینچ یا MAP','Based on Lynch syndrome or MAP','استناداً إلى متلازمة لينش أو MAP'],
 ['fap','با توجه به سندرم FAP','Based on FAP','استناداً إلى متلازمة FAP'],
 ['risk_now','با توجه به سن و سوابق شما','Based on your age and history','استناداً إلى عمرك وتاريخك المرضي']])results[id]=result(`${fa}، {timing} برای {test} به پزشک مراجعه کنید.`,`${en}, arrange {test} {timing} with your doctor.`,`${ar}، راجع الطبيب لإجراء {test} {timing}.`);
 const rule=(id,when,res,priority)=>({id,when,result:res,priority,enabled:true,years:0,test:'colonoscopy'});
 const config={
  schemaVersion:2,languages:['fa','en','ar'],brand:L('مداسکرین | غربالگری روده بزرگ','MedScreen | Colorectal screening','ميدسكرين | تحري سرطان القولون'),logo:'/photos/logo.png',
  sections:[['0','علائم خطر','Warning signs','الأعراض التحذيرية'],['1','محدوده سنی','Age range','الفئة العمرية'],['2','سوابق غربالگری','Previous screening','التحري السابق'],['3','سوابق ژنتیکی','Hereditary conditions','الحالات الوراثية'],['4','سوابق بیماری','Medical history','التاريخ المرضي'],['5','سابقه خانوادگی','Family history','التاريخ العائلي']].map(([id,fa,en,ar],order)=>({id,label:L(fa,en,ar),order,enabled:true})),
  questions,results,
  parameters:{generalStartAge:45,generalEndAge:75,familyStartAgeCap:40,familyYearsBeforeDiagnosis:10,radiationStartAge:30,ibdFollowUpYears:8,lynchStartAge:20,fapStartAge:10},
  tests:{colonoscopy:L('کولونوسکوپی','colonoscopy','تنظير القولون'),fit:L('FIT یا OB','FIT or OB','FIT أو OB'),consult:L('مشاوره پزشک','medical consultation','استشارة طبية'),review:L('ارزیابی مجدد','reassessment','إعادة التقييم')},testOrder:['colonoscopy','fit','consult','review'],
  rules:[rule('symptom-emergency',[{field:'1',op:'in',value:['1','2','3']}],'emergency',0),rule('symptom-specialist',[{field:'1',op:'in',value:['4','5']}],'specialist',1),rule('symptom-doctor',[{field:'1',op:'in',value:['6','7','8','9']}],'doctor',2),rule('education',[{field:'1',op:'in',value:['10']}],'education',3),rule('over75',[{field:'age',op:'gte',value:76}],'over_75',10),rule('positive',[eq('22','1')],'positive',11),rule('special',[{field:'34',op:'in',value:['1','2','3']}],'urgent',12),rule('psc',[eq('43','1')],'urgent',13),rule('ibd',[{field:'44',op:'in',value:['2','3']}],'urgent',14)],
  fields:[['age','سن','Age','العمر',true],['gender','جنس','Sex','الجنس',true],['height','قد (سانتی‌متر)','Height (cm)','الطول (سم)',false],['weight','وزن (کیلوگرم)','Weight (kg)','الوزن (كغ)',false]].map(([id,fa,en,ar,required])=>({id,label:L(fa,en,ar),visible:true,required})),
  conditions:[L('دیابت','Diabetes','السكري'),L('فشار خون','Hypertension','ارتفاع ضغط الدم'),L('بیماری تیروئید','Thyroid disease','مرض الغدة الدرقية'),L('بیماری قلبی','Heart disease','مرض القلب'),L('سایر','Other','أخرى')],
  settings:{lockAfterSeven:false,smsEnabled:false},
  text:{years:L('{years} سال دیگر','in {years} years','بعد {years} سنة'),now:L('در اسرع وقت','as soon as possible','في أقرب وقت'),
   privacy:L('اطلاعات سلامت برای ارائه نتیجه و پژوهش ذخیره می‌شود. حذف از داشبورد، حذف نرم است؛ اطلاعات با زمان حذف برای مدیران مجاز باقی می‌ماند. اطلاعات خانواده را فقط با رضایت آنان وارد کنید.','Health data is stored for screening and research. Dashboard deletion is a soft deletion: authorized managers retain the record and deletion date. Enter relatives’ data only with their consent.','تُحفظ البيانات الصحية للتحري والبحث. الحذف من اللوحة حذف منطقي؛ تبقى البيانات وتاريخ الحذف لدى المديرين المخولين. أدخل بيانات الأقارب بموافقتهم فقط.'),
   finish:L('برای تکمیل نتیجه، اطلاعات زیر را وارد کنید.','Complete the details below to receive your result.','أكمل البيانات التالية للحصول على نتيجتك.')},
  pages:[
   {id:'home',enabled:true,title:L('سلامت فردا، با آگاهی امروز','A healthier future starts with awareness','صحة أفضل تبدأ بالوعي'),body:L('با پاسخ به چند سؤال، زمان مناسب بررسی سلامت روده بزرگ خود را بشناسید.','Answer a few questions to understand when to discuss colorectal screening.','أجب عن بعض الأسئلة لمعرفة الوقت المناسب لمناقشة تحري القولون.')},
   {id:'symptoms',enabled:true,title:L('آموزش علائم','Warning signs','التوعية بالأعراض'),body:L('خون در مدفوع، تغییر مداوم اجابت مزاج، کاهش وزن بی‌دلیل و درد شکم نیازمند بررسی پزشک هستند. در وضعیت اورژانسی منتظر نتیجه سایت نمانید.','Blood in stool, persistent bowel changes, unexplained weight loss and abdominal pain warrant medical assessment. Do not wait for this website in an emergency.','الدم في البراز وتغير التبرز المستمر ونقص الوزن غير المفسر وألم البطن تستدعي تقييماً طبياً. لا تنتظر الموقع في الحالات الطارئة.')},
   {id:'about',enabled:true,title:L('درباره ما','About','من نحن'),body:L('سامانه غربالگری سرطان کولورکتال با مدیریت دکتر رجب‌نیا و دکتر حسن‌پور.','Colorectal screening service managed by Dr Rajabnia and Dr Hasanpour.','خدمة تحري سرطان القولون بإشراف الدكتور رجب نيا والدكتور حسن بور.')},
   {id:'faq',enabled:true,title:L('سؤالات متداول','FAQ','الأسئلة الشائعة'),body:L('این ارزیابی جایگزین تشخیص پزشک نیست. نتیجه هر نوبت در پرونده شما ثبت می‌شود و می‌توانید دوباره تست بدهید.','This assessment does not replace a clinical diagnosis. Each completed assessment is recorded in your history and can be repeated.','لا يحل هذا التقييم محل التشخيص الطبي. تُسجل كل نتيجة في سجلك ويمكنك إعادة التحري.')},
   {id:'contact',enabled:true,title:L('ارتباط با ما','Contact','اتصل بنا'),body:L('برای پیگیری پزشکی با پزشک معالج خود تماس بگیرید.','Contact your treating physician for medical follow-up.','تواصل مع طبيبك المعالج للمتابعة الطبية.')}
  ],scenarios:[]
 };
 const base={'1':['11'],'11':'2','21':'2','23':'2','31':'4','34':'4','41':'2','46':'2','51':'2'};
 config.scenarios=[{name:'Age 18',answers:base,profile:{age:18,gender:'male'},expected:'general_future',years:27},{name:'Family 30 / 50',answers:{...base,'51':'1','54':'50'},profile:{age:30,gender:'female'},expected:'family',years:10},{name:'Family 20 / 60',answers:{...base,'51':'1','54':'60'},profile:{age:20,gender:'male'},expected:'family',years:20}];
 return config;
}
