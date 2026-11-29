import { initialState, screeningReducer } from '../../src/domain/screeningReducer.js';
import { questionsData } from '../../src/data/questionsData.js';
import { ruleParameters } from '../../src/domain/ruleParameters.js';
import { normalizeDigits } from '../../src/domain/age.js';
import { HttpError } from './errors.mjs';

// Replay the submitted path. Never accept a client-computed result or skipped questions.
// This release supports the compiled foundation version only.
export function evaluateSubmission(input) {
  if (!input || Array.isArray(input) || typeof input !== 'object' ||
      Object.keys(input).some(key => !['version', 'responses'].includes(key))) {
    throw new HttpError(400, 'invalid_submission');
  }
  if (input.version !== ruleParameters.version) throw new HttpError(409, 'unsupported_version');
  if (!Array.isArray(input.responses) || input.responses.length < 1 || input.responses.length > 60) {
    throw new HttpError(400, 'invalid_responses');
  }
  let state = initialState;
  for (const response of input.responses) {
    if (!response || Array.isArray(response) || typeof response !== 'object' ||
        Object.keys(response).sort().join(',') !== 'answer,questionId') {
      throw new HttpError(400, 'invalid_response');
    }
    const { questionId, answer } = response;
    if (typeof questionId !== 'string' || questionId !== state.currentQuestionId ||
        (state.isCompleted && state.currentStep !== 0)) {
      throw new HttpError(422, 'invalid_question_path');
    }
    const question = questionsData[questionId];
    if (question.type === 'age_input') {
      if (typeof answer !== 'string' || normalizeDigits(answer).length > 3) {
        throw new HttpError(422, 'invalid_age');
      }
    } else {
      const allowed = new Set(question.options.map(option => String(option.id)));
      if (questionId === '25') {
        if (!Array.isArray(answer) || !answer.length || answer.length > allowed.size ||
            new Set(answer).size !== answer.length || answer.some(value => !allowed.has(value))) {
          throw new HttpError(422, 'invalid_option');
        }
      } else if (typeof answer !== 'string' || !allowed.has(answer)) {
        throw new HttpError(422, 'invalid_option');
      }
    }
    state = screeningReducer(state, { type: 'ANSWER_QUESTION', payload: response });
    if (state.validationError) throw new HttpError(422, 'invalid_age');
  }
  return {
    version: ruleParameters.version,
    status: state.isCompleted ? 'complete' : 'in_progress',
    nextQuestionId: state.isCompleted ? null : state.currentQuestionId,
    result: state.isCompleted ? state.finalResult : null,
  };
}
