import { getAge } from './age.js';
import { ruleParameters } from './ruleParameters.js';

// کمکی برای تبدیل ورودی به عدد صحیح
const toInt = (v) => {
  if (v === undefined || v === null) return null;
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? null : n;
};

// محاسبه نتیجه نهایی بر اساس پاسخ‌ها
export const calculateFinalResult = (answers, parameters = ruleParameters) => {
  const tags = [];
  const age = getAge(answers);
  if (age === null) return { type: 'validation_error', message: 'سن معتبر و مطابق بازه انتخاب‌شده لازم است.' };
  if (age > parameters.generalEndAge) return { type: 'special_result', result: 'over_75' };
  
  // --- 1. بررسی سابقه کولونوسکوپی (Q25 & Q26) ---
  const q25Answers = answers['25'] || [];
  const q25Arr = Array.isArray(q25Answers) ? q25Answers : [q25Answers];
  const q26 = answers['26'];
  
  if (q26) {
    const hasHighRisk = q25Arr.some(a => ['3', '4', '5', '6'].includes(a));
    const hasLowRisk = q25Arr.includes('2');
    
    if (hasHighRisk) {
      if (q26 === '1') { // < 1 year
        tags.push({ dueInYears: 2, timing: '2 سال دیگر', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری 2 سال بعد', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: 2 سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      } else if (q26 === '2') { // 1-2 years
        tags.push({ dueInYears: 1, timing: '1 سال دیگر', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری 1 سال بعد', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: 1 سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      } else if (q26 === '3') { // > 3 years
        tags.push({ dueInYears: 0, timing: 'در اسرع وقت', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری فوری', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: در اسرع وقت ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      }
    } else if (hasLowRisk) {
      if (q26 === '1') { // < 1 year -> 6 years
        tags.push({ dueInYears: 6, timing: '6 سال دیگر', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری 6 سال بعد', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: 6 سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      } else if (q26 === '2') { // 1-2 years -> 5 years
        tags.push({ dueInYears: 5, timing: '5 سال دیگر', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری 5 سال بعد', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: 5 سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      } else if (q26 === '3') { // > 3 years -> 4 years
        tags.push({ dueInYears: 4, timing: '4 سال دیگر', test: 'کولونوسکوپی جهت پیگیری', message: 'پیگیری 4 سال بعد', customDescription: 'با توجه به آخرین کولونوسکوپی شما و سن و شرایط شما ، توصیه می‌شود: 4 سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.' });
      }
    }
  }

  // --- 2. بررسی IBD (Q45) ---
  const q45 = answers['45'];
  if (q45) {
    const yearsLater = parameters.ibdFollowUpYears - Number(q45);
    if (Number.isInteger(yearsLater) && yearsLater > 0 && Number(q45) >= 1 && Number(q45) <= 7) {
      tags.push({
        dueInYears: yearsLater,
        timing: `${yearsLater} سال دیگر`,
        test: 'کولونوسکوپی',
        message: `پیگیری ${yearsLater} سال بعد`,
        customDescription: `با توجه به شرایط بیماری شما، توصیه می‌شود: ${yearsLater} سال دیگر ، برای انجام کولونوسکوپی جهت پیگیری به پزشک فوق تخصص گوارش مراجعه کنید.`
      });
    }
  }

  // --- 3. بررسی پرتودرمانی (Q47) ---
  const hadRadiationBefore18 = answers['46'] === '1';
  if (hadRadiationBefore18 && age !== null && age < parameters.radiationStartAge) {
    // طبق منطق جدید: تگ را اضافه می‌کنیم و سیستم اولویت‌بندی بهترین نتیجه را انتخاب می‌کند.
    const yearsTo30 = parameters.radiationStartAge - age;
    tags.push({
      dueInYears: yearsTo30,
      timing: `${yearsTo30} سال دیگر`,
      test: 'کولونوسکوپی یا تست FIT/OB هر 5 سال',
      message: 'غربالگری از 30 سالگی',
      customDescription: `فرایند غربالگری شما از سن 30 سالگی با انجام کولونوسکوپی یا تست خون مخفی مدفوع (FIT یا OB) بصورت هر 5 سال یک بار می باشد.`
    });
  }
  // اگر سن >= 30 باشد، در ردیوسر هندل شده (فوری) اما اینجا هم می‌توانیم اضافه کنیم برای اطمینان
  if (hadRadiationBefore18 && age !== null && age >= parameters.radiationStartAge) {
    tags.push({ dueInYears: 0, timing: 'در اسرع وقت', test: 'کولونوسکوپی', message: 'غربالگری فوری (پرتودرمانی)', customDescription: 'در اسرع وقت جهت انجام کولونوسکوپی به پزشک فوق تخصص گوارش مراجعه فرمایید.' });
  }

  // --- 4. بررسی سابقه خانوادگی (Q54) ---
  const familyDxAgeB = toInt(answers['54']);
  if (answers['51'] === '1' && familyDxAgeB !== null && age !== null) {
    const startAge = Math.min(parameters.familyStartAgeCap, familyDxAgeB - parameters.familyYearsBeforeDiagnosis);
    if (startAge <= age) {
      tags.push({
        dueInYears: 0,
        timing: 'در اسرع وقت',
        test: 'کولونوسکوپی',
        message: 'انجام کولونوسکوپی در اسرع وقت',
        customDescription: 'با توجه به سوابق و سن شما، در اسرع وقت جهت انجام کولونوسکوپی به پزشک فوق تخصص گوارش مراجعه فرمایید.'
      });
    } else {
      const C = startAge - age;
      tags.push({
        dueInYears: C,
        timing: `${C} سال دیگر`,
        test: 'کولونوسکوپی',
        message: 'غربالگری بر اساس سابقه خانوادگی',
        customDescription: `با توجه به سابقه خانوادگی، ${C} سال دیگر انجام کولونوسکوپی توصیه می‌شود.`
      });
    }
  }

  // --- 5. بررسی سن عمومی (Q61) ---
  // اگر سن >= 45
  if (age !== null && age >= parameters.generalStartAge) {
    // اگر تگ کولونوسکوپی داریم -> فوری کولونوسکوپی
    const hasColonoscopyTag = tags.some(t => t.test.includes('کولونوسکوپی'));
    
    if (hasColonoscopyTag) {
      tags.unshift({
        dueInYears: 0, // Preserve the existing age + history override on equal timing.
        timing: 'در اسرع وقت',
        test: 'کولونوسکوپی',
        message: 'غربالگری فوری (سن + سوابق)',
        customDescription: 'با توجه به سن و سوابق شما توصیه میشود، در اسرع وقت جهت انجام کولونوسکوپی به پزشک فوق تخصص گوارش مراجعه فرمایید.'
      });
    } else {
      tags.push({
        dueInYears: 0,
        timing: 'در اسرع وقت',
        test: 'تست FIT یا OB یا کولونوسکوپی',
        message: 'غربالگری عمومی (بالای 45 سال)',
        customDescription: 'با توجه به سن و شرایط شما، اکنون زمان شروع غربالگری است که با انجام تست FIT و OB یا همان تست خون مخفی به صورت سالانه یا با مراجعه به فوق تخصص گوارش کولونوسکوپی به صورت هر ده سال یکبار می باشد.'
      });
    }
  } else if (age !== null && age < parameters.generalStartAge && tags.length === 0) {
    if (age < 18) {
         // General advice is a fallback only when no risk indication applies.
         tags.push({
            dueInYears: Infinity, resultId: 'under_18',
            timing: '20 سالگی',
            test: 'غربالگری مجدد',
            message: 'مراجعه مجدد از 20 سالگی',
            customDescription: 'به شما توصیه میشود از 20 سالگی، سالانه جهت ارزیابی مجددا به همین سایت برای غربالگری مراجعه کنید.'
         });
    } else if (age >= 18 && age < parameters.generalStartAge) {
         const F = parameters.generalStartAge - age;
         tags.push({
            dueInYears: F, resultId: 'age_19_44_low_risk',
            timing: `${F} سال دیگر`,
            test: 'کولونوسکوپی یا تست FIT',
            message: 'آغاز غربالگری از 45 سالگی',
            customDescription: 'با توجه به شرایطی که دارید، فرآیند غربالگری شما باید از سن 45 سالگی به بعد شروع شود که با انجام تست FIT و OB یا همان تست خون مخفی به صورت سالانه یا با مراجعه به فوق تخصص گوارش کولونوسکوپی به صورت هر ده سال یکبار می باشد.'
         });
    }
  }

  // --- انتخاب بهترین تگ ---
  if (tags.length > 0) {
    // Earliest due time wins; stable order preserves the existing tie policy.
    tags.sort((a, b) => a.dueInYears - b.dueInYears);
    
    // بازگرداندن تگ با بالاترین اولویت
    const bestTag = tags[0];
    
    // اگر بهترین تگ مربوط به زیر 18 سال است و هیچ تگ مهمتری نیست
    if (age < 18 && bestTag.resultId === 'under_18') {
        return {
            type: 'special_result',
            result: 'under_18'
        };
    }

    // Keep the legacy result ID so existing presentation data remains compatible.
    if (bestTag.resultId === 'age_19_44_low_risk') {
         return {
            type: 'special_result',
            result: 'age_19_44_low_risk'
         };
    }
    
    return {
      type: 'tag_result',
      ...bestTag
    };
  }

  return {
    type: 'default_result',
    message: 'اطلاعات کافی برای محاسبه نتیجه یافت نشد.'
  };
};

