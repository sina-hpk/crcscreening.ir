import React, { createContext, useContext, useReducer } from 'react';
import { questionsData } from '../data/questionsData';
import { initialState, screeningReducer } from '../domain/screeningReducer';

const ScreeningContext = createContext();

export const ScreeningProvider = ({ children }) => {
  const [state, dispatch] = useReducer(screeningReducer, initialState);
  
  const answerQuestion = (questionId, answer) => {
    dispatch({
      type: 'ANSWER_QUESTION',
      payload: { questionId, answer }
    });
  };
  
  const goBack = () => {
    dispatch({ type: 'GO_BACK' });
  };
  
  const restart = () => {
    dispatch({ type: 'RESTART' });
  };
  
  const getCurrentQuestion = () => {
    return questionsData[state.currentQuestionId] || null;
  };
  
  const canGoBack = () => {
    // اگر در سوال 22 هستیم و گزینه 1 انتخاب شده، نمی‌توان برگشت
    if (state.currentQuestionId === '22' && state.answers['22'] === '1') {
      return false;
    }
    return state.history.length > 0;
  };
  
  const getProgressPercentage = () => {
    if (state.isCompleted) return 100;
    const steps = [...new Set(Object.values(questionsData).map(question => question.step))].sort((a, b) => a - b);
    return Math.round(100 * steps.indexOf(state.currentStep) / steps.length);
  };
  
  return (
    <ScreeningContext.Provider value={{
      ...state,
      dispatch,
      answerQuestion,
      goBack,
      restart,
      getCurrentQuestion,
      canGoBack,
      getProgressPercentage,
      currentStep: state.currentStep,
      visibleQuestions: state.visibleQuestions
    }}>
      {children}
    </ScreeningContext.Provider>
  );
};

export const useScreening = () => {
  const context = useContext(ScreeningContext);
  if (!context) {
    throw new Error('useScreening must be used within a ScreeningProvider');
  }
  return context;
};