export const AGE_QUESTION_IDS = ['32', '33', '47', '53', '61'];

export const normalizeDigits = (value) => String(value ?? '')
  .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
  .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

export function parseAge(value) {
  const text = normalizeDigits(value).trim();
  if (!/^\d{1,3}$/.test(text)) return null;
  const age = Number(text);
  return age >= 1 && age <= 100 ? age : null;
}

export function validateAge(value, ageBand) {
  const age = parseAge(value);
  if (age === null) return 'سن را به صورت عدد صحیح بین ۱ تا ۱۰۰ وارد کنید.';
  const ranges = { '1': [1, 17], '2': [18, 44], '3': [45, 75], '4': [76, 100] };
  const range = ranges[String(ageBand)];
  if (range && (age < range[0] || age > range[1])) {
    return 'سن واردشده با محدوده سنی انتخاب‌شده مطابقت ندارد. سن را اصلاح کنید یا به سؤال محدوده سنی برگردید.';
  }
  return null;
}

export function getAge(answers) {
  const values = [answers.age, ...AGE_QUESTION_IDS.map(id => answers[id])]
    .filter(value => value !== undefined && value !== null && value !== '');
  const ages = values.map(parseAge);
  if (!ages.length || ages.includes(null) || new Set(ages).size !== 1) return null;
  return validateAge(ages[0], answers['11']) ? null : ages[0];
}
