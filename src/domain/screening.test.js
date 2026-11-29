import { calculateFinalResult } from './calculateFinalResult';
import { getAge, validateAge } from './age';
import { initialState, screeningReducer } from './screeningReducer';

const answer = (state, questionId, value) => screeningReducer(state, {
  type: 'ANSWER_QUESTION', payload: { questionId, answer: value },
});
const back = state => screeningReducer(state, { type: 'GO_BACK' });

test.each([18, 19, 30, 44])('general result covers age %i', age => {
  expect(calculateFinalResult({ age }).result).toBe('age_19_44_low_risk');
});

test.each([[30, 50, 10], [20, 60, 20], [40, 50, 0], [45, 50, 0]])(
  'family recommendation remains specific at age %i and diagnosis age %i', (age, diagnosis, years) => {
    const result = calculateFinalResult({ age, '51': '1', '54': String(diagnosis) });
    expect(result.type).toBe('tag_result');
    expect(result.test).toContain('کولونوسکوپی');
    expect(result.dueInYears).toBe(years);
    expect(result.result).toBeUndefined();
  },
);

test('earliest follow-up wins among risk indications', () => {
  const result = calculateFinalResult({ age: 30, '25': ['3'], '26': '2', '45': '1', '51': '1', '54': '50' });
  expect(result.dueInYears).toBe(1);
});

test.each([45, 60, 75])('general result describes screening now for age %i', age => {
  expect(calculateFinalResult({ age }).customDescription).toContain('اکنون');
});

test('over 75 cannot receive routine FIT from the final calculator', () => {
  expect(calculateFinalResult({ age: 80 }).result).toBe('over_75');
});

test.each(['18.5', '-20', 'abc', '0', '101', ''])('invalid age %s is rejected', value => {
  expect(validateAge(value)).toBeTruthy();
});

test('Persian and Arabic digits are accepted; inconsistent ages are rejected', () => {
  expect(getAge({ age: '۳۰', '53': '٣٠', '11': '2' })).toBe(30);
  expect(getAge({ age: 30, '53': 31 })).toBeNull();
  expect(calculateFinalResult({ age: 30, '11': '3' }).type).toBe('validation_error');
});

test('back restores the immediate prior question and discards dependent answers', () => {
  let state = answer(initialState, '1', '11');
  state = answer(state, '11', '2');
  state = answer(state, '21', '1');
  expect(state.currentQuestionId).toBe('22');
  state = back(state);
  expect(state.currentQuestionId).toBe('21');
  expect(state.answers['21']).toBeUndefined();
  state = answer(state, '21', '2');
  expect(state.currentQuestionId).toBe('23');
  expect(state.answers['22']).toBeUndefined();
});

test('symptom toggles do not create navigation history entries', () => {
  let state = answer(initialState, '1', '1');
  state = answer(state, '1', '2');
  expect(state.history).toHaveLength(0);
});

test('report selections commit together and back returns to report once', () => {
  let state = answer(initialState, '1', '11');
  for (const [id, value] of [['11', '2'], ['21', '2'], ['23', '1'], ['24', '2']]) state = answer(state, id, value);
  state = answer(state, '25', ['2', '3']);
  expect(state.currentQuestionId).toBe('26');
  expect(state.answers['25']).toEqual(['2', '3']);
  expect(back(state).currentQuestionId).toBe('25');
});

test('full low-risk path completes with one canonical age', () => {
  let state = initialState;
  for (const [id, value] of [['1', '11'], ['11', '2'], ['21', '2'], ['23', '2'], ['31', '4'], ['34', '4'], ['41', '2'], ['46', '2'], ['51', '2'], ['61', '۱۸']]) {
    expect(state.currentQuestionId).toBe(id);
    state = answer(state, id, value);
  }
  expect(state.answers.age).toBe(18);
  expect(state.finalResult.result).toBe('age_19_44_low_risk');
  expect(state.isCompleted).toBe(true);
});

test('age mismatch stays at the question with a validation message', () => {
  const state = { ...initialState, currentStep: 6, currentQuestionId: '61', answers: { '11': '3' } };
  const next = answer(state, '61', '30');
  expect(next.isCompleted).toBe(false);
  expect(next.validationError).toBeTruthy();
});
