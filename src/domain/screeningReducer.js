import { questionsData } from '../data/questionsData.js';
import { calculateFinalResult } from './calculateFinalResult.js';
import { AGE_QUESTION_IDS, normalizeDigits, validateAge } from './age.js';

export const initialState = {
  currentStep: 0,
  currentQuestionId: '1',
  answers: {},
  isCompleted: false,
  finalResult: null,
  history: [],
  visibleQuestions: []
};



const legacyReducer = (state, action) => {
  switch (action.type) {
    case 'ANSWER_QUESTION':
      const { questionId, answer } = action.payload;
      const newAnswers = { ...state.answers, [questionId]: answer };
      
      // Handle question 1 (symptoms)
      if (questionId === '1') {
        // Handle multiple selection with toggle behavior among 1-9; 10 overrides; 11 exclusive
        const prev = state.answers['1'];
        const prevArr = Array.isArray(prev) ? prev : (prev ? [prev] : []);
        const ansStr = String(answer);
        let nextArr = prevArr.includes(ansStr)
          ? prevArr.filter(a => a !== ansStr)
          : [...prevArr, ansStr];

        // Enforce selection domain and exclusivities
        if (ansStr === '10') {
          // Option 10 has priority over others
          nextArr = ['10'];
        } else if (['1','2','3','4','5','6','7','8','9'].includes(ansStr)) {
          // If any of 1-9 selected, remove 10 and 11
          nextArr = nextArr.filter(a => a !== '10' && a !== '11');
        } else if (ansStr === '11') {
          // 11 is exclusive and only valid if alone
          nextArr = ['11'];
        }

        const newState = {
          ...state,
          answers: { ...state.answers, '1': nextArr },
          history: state.history
        };

        // Immediate completion/result derivation for options 1-10 according to priority
        const q1 = questionsData['1'];
        const optionMap = new Map((q1?.options || []).map(opt => [String(opt.id), opt]));
        const resultKeys = nextArr
          .map(id => optionMap.get(String(id)))
          .filter(Boolean)
          .map(opt => opt.result)
          .filter(Boolean);

        // Priority: 1-3 > 4-6 > 7-9; and 10 overrides all
        const priorityOrder = ['emergency_visit','gastro_specialist','general_doctor','symptoms_education'];
        const chosenResult = priorityOrder.find(key => resultKeys.includes(key));

        if (chosenResult) {
          // Do not auto-navigate in step 0; just mark completed and keep step 0
          return {
            ...newState,
            isCompleted: true,
            finalResult: chosenResult,
            currentStep: 0,
            currentQuestionId: '1'
          };
        }

        // اگر هیچ گزینه‌ای انتخاب نشده، نتیجه و وضعیت تکمیل ریست شود
        if (nextArr.length === 0) {
          return {
            ...newState,
            isCompleted: false,
            finalResult: null,
            currentStep: 0,
            currentQuestionId: '1'
          };
        }

        // If only option 11 is selected, move to age question (step 1)
        if (nextArr.length === 1 && nextArr[0] === '11') {
          return {
            ...newState,
            currentStep: 1,
            currentQuestionId: '11',
            visibleQuestions: [],
            isCompleted: false,
            finalResult: null
          };
        }

        return newState;
      }
      
      // Handle question 11 (age)
      if (questionId === '11') {
        if (answer === '1') {
          // Under 18 - move to step 3 (genetic syndromes)
          return {
            ...state,
            currentStep: 3,
            currentQuestionId: '31',
            answers: newAnswers,
            history: state.history,
            visibleQuestions: ['31']
          };
        } else if (answer === '2' || answer === '3') {
          // 18-40 or 40-75 - move to step 2
          return {
            ...state,
            currentStep: 2,
            currentQuestionId: '21',
            answers: newAnswers,
            history: state.history,
            visibleQuestions: ['21']
          };
        } else if (answer === '4') {
          // Over 75 - show immediate result
          return {
            ...state,
            answers: newAnswers,
            isCompleted: true,
            finalResult: 'over_75',
            history: state.history
          };
        }
      }
      
      // Handle step 2 logic
      if (state.currentStep === 2) {
        if (questionId === '21') {
          if (answer === '1') {
            // Has screening - go to question 22
            return {
              ...state,
              currentQuestionId: '22',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['21', '22']
            };
          } else {
            // No screening - go to question 23 (stay in step 2)
            return {
              ...state,
              currentQuestionId: '23',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['21', '23']
            };
          }
        }

        if (questionId === '22') {
          if (answer === '1') {
            // Positive FIT/OB -> immediate result
            return {
              ...state,
              answers: newAnswers,
              isCompleted: true,
              finalResult: 'positive_test',
              history: state.history
            };
          } else {
            // Negative -> go to question 23
            return {
              ...state,
              currentQuestionId: '23',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['21', '22', '23']
            };
          }
        }

        if (questionId === '23') {
          if (answer === '1') {
            // Has colonoscopy -> go to question 24
            return {
              ...state,
              currentQuestionId: '24',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['21', '22', '23', '24']
            };
          } else {
            // No colonoscopy -> move to step 3
            return {
              ...state,
              currentStep: 3,
              currentQuestionId: '31',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['31']
            };
          }
        }

        if (questionId === '24') {
          if (answer === '1') {
            // پاسخ نرمال: ورود به قدم سوم
            return {
              ...state,
              currentStep: 3,
              currentQuestionId: '31',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['31']
            };
          } else {
            // پاسخ غیرنرمال: نمایش سوال 25
            return {
              ...state,
              currentQuestionId: '25',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['21', '22', '23', '24', '25']
            };
          }
        }

        if (questionId === '25') {
          // Enable multi-select with priority: options 2, 3, 4, 5, 6 override 1
          const nextArr = Array.isArray(answer) ? answer.map(String) : [String(answer)];

          const hasPriority = nextArr.some(a => ['2', '3', '4', '5', '6'].includes(a));
          const onlyLow = nextArr.length > 0 && nextArr.every(a => ['1'].includes(a));

          const baseState = {
            ...state,
            answers: { ...state.answers, '25': nextArr },
            history: state.history
          };

          if (hasPriority) {
            return {
              ...baseState,
              currentQuestionId: '26',
              visibleQuestions: ['21', '22', '23', '24', '25', '26']
            };
          }

          if (onlyLow) {
            return {
              ...baseState,
              currentStep: 3,
              currentQuestionId: '31',
              visibleQuestions: ['31']
            };
          }

          // If nothing selected after toggle, stay on Q25
          return baseState;
        }

        if (questionId === '26') {
          // Logic based on Q25 and Q26 -> Proceed to Step 3
          // Tags are calculated at the end in calculateFinalResult
          return {
            ...state,
            currentStep: 3,
            currentQuestionId: '31',
            answers: newAnswers,
            history: state.history,
            visibleQuestions: ['31']
          };
        }
      }
      
      // Handle step 3 logic (Genetic syndromes - updated flow)
      if (state.currentStep === 3) {
        const newState = {
          ...state,
          answers: newAnswers,
          history: state.history
        };
        
        if (questionId === '31') {
          if (answer === '1' || answer === '3') {
            // گزینه‌های «سندروم لینچ» یا «MAP» -> ورود سن دقیق (سؤال 32)
            newState.currentQuestionId = '32';
            newState.visibleQuestions = ['31', '32'];
          } else if (answer === '2') {
            // گزینه «FAP» -> نیز به همان ورودی سن (سؤال 32) هدایت شود
            newState.currentQuestionId = '32';
            newState.visibleQuestions = ['31', '32'];
          } else if (answer === '4') {
            // هیچ‌کدام (یا نمی‌دانم) -> ابتدا شرایط ویژه (سؤال 34)
            newState.currentQuestionId = '34';
            newState.visibleQuestions = ['31', '34'];
          } else {
            // سایر موارد (fallback) -> سؤال 34 (سوابق شرایط ویژه)
            newState.currentQuestionId = '34';
            newState.visibleQuestions = ['31', '34'];
          }
        } else if (questionId === '32') {
          // سن برای لینچ، MAP یا FAP
          const age = parseInt(answer, 10);
          const q31 = newAnswers['31'];
          if (q31 === '1' || q31 === '3') {
            // لینچ یا MAP
            newState.isCompleted = true;
            newState.finalResult = age < 20 ? 'lynch_under_20' : 'lynch_over_20';
          } else if (q31 === '2') {
            // FAP
            newState.isCompleted = true;
            newState.finalResult = age < 10 ? 'fap_under_10' : 'fap_over_10';
          } else {
            // اگر به هر دلیل 32 بدون انتخاب صحیح 31 پاسخ داده شد، به 31 برگردد
            newState.currentQuestionId = '31';
            newState.visibleQuestions = ['31'];
          }
        } else if (questionId === '33') {
          // سن برای FAP (مسیر قبلی - جهت سازگاری عقب‌رو)
          const age = parseInt(answer, 10);
          newState.isCompleted = true;
          newState.finalResult = age < 10 ? 'fap_under_10' : 'fap_over_10';
        } else if (questionId === '34') {
          if (['1', '2', '3'].includes(answer)) {
            // هر کدام از شرایط ویژه -> توصیه مراجعه فوری جهت ادامه فرآیند غربالگری
            newState.isCompleted = true;
            newState.finalResult = 'special_conditions_urgent';
          } else if (answer === '4') {
            // هیچ‌کدام -> ورود به قدم چهارم
            newState.currentStep = 4;
            newState.currentQuestionId = '41';
            newState.visibleQuestions = ['41'];
          }
        }
        
        return newState;
      }
      
      // Handle step 4 logic (IBD and radiation)
      if (state.currentStep === 4) {
        const newState = {
          ...state,
          answers: newAnswers,
          history: state.history
        };
        
        if (questionId === '41') {
          if (answer === '1') {
            // Has IBD - show IBD type question
            newState.currentQuestionId = '42';
            newState.visibleQuestions = ['41', '42'];
          } else {
            // No IBD - show radiation question
            newState.currentQuestionId = '46';
            newState.visibleQuestions = ['41', '46'];
          }
        } else if (questionId === '42') {
          // New logic based on updated order:
          // 1: Proctitis -> Low risk -> Q46
          // 2: UC extensive -> High risk -> Q43
          // 3: Crohn's colonic -> High risk -> Q43
          // 4: Crohn's no colonic -> Low risk -> Q46
          // 5: None/Unknown -> High risk (safety) -> Q43

          if (['2', '3', '5'].includes(answer)) {
            newState.currentQuestionId = '43';
            newState.visibleQuestions = ['41', '42', '43'];
          } else {
            // 1 or 4
            newState.currentQuestionId = '46';
            newState.visibleQuestions = ['41', '42', '46'];
          }
        } else if (questionId === '43') {
          // PSC question - if positive, immediate result; otherwise ask duration
          if (answer === '1') {
            return {
              ...state,
              currentStep: 4,
              answers: newAnswers,
              history: state.history,
              isCompleted: true,
              finalResult: 'psc_positive',
              visibleQuestions: []
            };
          } else {
            newState.currentQuestionId = '44';
            newState.visibleQuestions = ['41', '42', '43', '44'];
          }
        } else if (questionId === '44') {
          // IBD duration
          if (answer === '1') {
            // < 8 years -> ask exact years
            newState.currentQuestionId = '45';
            newState.visibleQuestions = ['41', '42', '43', '44', '45'];
          } else if (answer === '2' || answer === '3') {
            // >= 8 years or Unknown -> Immediate urgent result
            return {
              ...state,
              currentStep: 4,
              answers: newAnswers,
              history: state.history,
              isCompleted: true,
              finalResult: 'ibd_long_duration',
              visibleQuestions: []
            };
          }
        } else if (questionId === '45') {
          newState.currentQuestionId = '46';
          newState.visibleQuestions = ['41', '42', '43', '44', '45', '46'];
          
        } else if (questionId === '46') {
          // Radiation exposure before age 18
          if (answer === '1') {
            // Yes -> ask current exact age
            newState.currentQuestionId = '47';
            newState.visibleQuestions = [...newState.visibleQuestions, '47'];
          } else {
            // No (or don't know) -> move to step 5 (family history)
            newState.currentStep = 5;
            newState.currentQuestionId = '51';
            newState.visibleQuestions = ['51'];
          }
        } else if (questionId === '47') {
          // Age input captured
          const age = parseInt(answer, 10);
          
          if (age >= 30) {
            // Urgent
             return {
              ...state,
              answers: newAnswers,
              isCompleted: true,
              finalResult: 'radiation_over_30',
              history: state.history
            };
          } else {
             // < 30
             // Proceed to Step 5 regardless of other tags (tags are handled in calculateFinalResult)
             return {
                ...state,
                currentStep: 5,
                currentQuestionId: '51',
                answers: newAnswers,
                history: state.history,
                visibleQuestions: ['51']
              };
          }
        }
        
        return newState;
      }
      
      // Handle step 5 logic (Family history)
      if (state.currentStep === 5) {
        if (questionId === '51') {
          if (answer === '1') {
            // اگر سن کاربر قبلاً در هر قدمی ثبت شده باشد، از تکرار سوال سن جلوگیری کرده و مستقیماً به سوال سن فرد مبتلا در خانواده (Q54) برویم
            const knownAge = newAnswers.age;
            if (knownAge) {
              return {
                ...state,
                currentQuestionId: '54',
                answers: newAnswers,
                history: state.history,
                visibleQuestions: ['51', '54']
              };
            }
            // در غیر این صورت سن دقیق کاربر را بپرسیم (Q53)
            return {
              ...state,
              currentQuestionId: '53',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['51', '53']
            };
          } else {
            // No -> proceed to step 6, but if age is already known from previous steps, finalize immediately
            const hasAnyAge = Boolean(newAnswers.age);
            if (hasAnyAge) {
              const result = calculateFinalResult(newAnswers);
              return {
                ...state,
                currentStep: 6,
                answers: newAnswers,
                history: state.history,
                isCompleted: true,
                finalResult: result,
                visibleQuestions: []
              };
            }
            return {
              ...state,
              currentStep: 6,
              currentQuestionId: '61',
              answers: newAnswers,
              history: state.history,
              visibleQuestions: ['61']
            };
          }
        }

        if (questionId === '53') {
          // After capturing user's exact age, ask for affected relative age (Q54)
          return {
            ...state,
            currentQuestionId: '54',
            answers: newAnswers,
            history: state.history,
            visibleQuestions: ['51', '53', '54']
          };
        }

        if (questionId === '54') {
          // After capturing affected relative's diagnosis age, finalize (skip Q61 because we already have age)
          const result = calculateFinalResult(newAnswers);
          return {
            ...state,
            currentStep: 6,
            answers: newAnswers,
            history: state.history,
            isCompleted: true,
            finalResult: result,
            visibleQuestions: []
          };
        }
      }
      
      // Handle step 6 logic (Final age)
      if (state.currentStep === 6) {
        const newState = {
          ...state,
          answers: newAnswers,
          history: state.history
        };
        
        if (questionId === '61') {
          // Final age entered - calculate result
          const result = calculateFinalResult(newAnswers);
          newState.isCompleted = true;
          newState.finalResult = result;
        }
        
        return newState;
      }
      
      return state;
      
    case 'RESTART':
      return initialState;
      
    default:
      return state;
  }
};




export function screeningReducer(state, action) {
  if (action.type === 'GO_BACK') {
    const previous = state.history[state.history.length - 1];
    return previous ? { ...previous, validationError: null } : state;
  }
  if (action.type !== 'ANSWER_QUESTION') return legacyReducer(state, action);
  const questionId = String(action.payload.questionId);
  if (questionId !== state.currentQuestionId) return state;
  let answer = action.payload.answer;
  if (AGE_QUESTION_IDS.includes(questionId) || questionId === '54') {
    const error = validateAge(answer, questionId === '54' ? undefined : state.answers['11']);
    if (error) return { ...state, validationError: error };
    answer = normalizeDigits(answer).trim();
  }
  let next = legacyReducer(state, { ...action, payload: { questionId, answer } });
  if (AGE_QUESTION_IDS.includes(questionId)) {
    next = { ...next, answers: { ...next.answers, age: Number(answer) } };
  }
  const moved = next.currentQuestionId !== state.currentQuestionId ||
    (next.isCompleted && !state.isCompleted && state.currentStep !== 0);
  return { ...next, validationError: null,
    history: moved ? [...state.history, state] : state.history };
}
