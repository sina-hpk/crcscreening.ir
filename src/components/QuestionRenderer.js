import React, { useState, useEffect } from 'react';
import { useScreening } from '../context/ScreeningContext';
import { useNavigate } from 'react-router-dom';
import { normalizeDigits, validateAge } from '../domain/age';

const QuestionRenderer = () => {
  const { 
    getCurrentQuestion, 
    answerQuestion, 
    answers, 
    goBack, 
    restart, 
    canGoBack,
    isCompleted,
    finalResult,
    currentStep,
    validationError
  } = useScreening();
  const navigate = useNavigate();
  
  const question = getCurrentQuestion();

  // Local draft state for numeric inputs (e.g., exact age)
  const [ageDraft, setAgeDraft] = useState('');
  const [selectedReport, setSelectedReport] = useState([]);
  const [ageError, setAgeError] = useState(null);

  useEffect(() => {
    setAgeError(null);
    setSelectedReport(Array.isArray(answers['25']) ? answers['25'] : []);
  }, [question?.id, answers]);

  // Keep draft in sync when question changes
  useEffect(() => {
    const q = getCurrentQuestion();
    if (q && q.type === 'age_input') {
      setAgeDraft(answers[q.id] || '');
    } else {
      setAgeDraft('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, question?.type, answers]);
  
  if (!question) return null;
  
  const handleAnswer = (optionId) => {
    if (String(question.id) === '25') {
      const value = String(optionId);
      setSelectedReport(previous => previous.includes(value)
        ? previous.filter(item => item !== value) : [...previous, value]);
      return;
    }
    // For question 1, handle multiple selection
    if (String(question.id) === '1') {
      answerQuestion(String(question.id), String(optionId));
    } else {
      answerQuestion(String(question.id), String(optionId));
    }
  };
  
  const handleRestart = () => {
    restart();
    navigate('/instructions');
  };
  
  const handleGoBack = () => {
    if (canGoBack()) {
      goBack();
    } else {
      navigate('/instructions');
    }
  };

  const submitAgeIfValid = () => {
    const normalized = normalizeDigits(ageDraft);
    const error = validateAge(normalized, String(question.id) === '54' ? undefined : answers['11']);
    setAgeError(error);
    if (!error) handleAnswer(normalized.trim());
  };

  const renderQuestion = () => {
    const currentQuestion = getCurrentQuestion();
    if (!currentQuestion) return null;
    
    if (currentQuestion.type === 'age_input') {
      return (
        <div style={{ margin: 'clamp(12px, 4vw, 20px) 0' }}>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9۰-۹]{1,3}"
            maxLength={3}
            aria-label={currentQuestion.text}
            aria-invalid={Boolean(ageError || validationError)}
            aria-describedby={(ageError || validationError) ? 'age-error' : undefined}
            placeholder={String(currentQuestion.id) === '54' ? 'سن ابتلای فرد خانواده را وارد کنید' : 'سن خود را وارد کنید'}
            value={ageDraft}
            onChange={(e) => {
              setAgeDraft(normalizeDigits(e.target.value));
              setAgeError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submitAgeIfValid();
              }
            }}
            style={{
              width: '100%',
              padding: 'clamp(12px, 3.8vw, 16px)',
              fontSize: 'clamp(14px, 4.6vw, 16px)',
              border: (ageError || validationError) ? '2px solid #c62828' : '2px solid var(--border-color)',
              borderRadius: 'clamp(8px, 2.4vw, 10px)',
              textAlign: 'center',
              fontFamily: 'IRANSans, sans-serif',
              backgroundColor: 'var(--secondary-bg)',
              color: 'var(--primary-text)'
            }}
          />
          {(ageError || validationError) && <p id="age-error" role="alert" style={{ color: '#c62828' }}>{ageError || validationError}</p>}
          <button
            className="btn"
            onClick={submitAgeIfValid}
            disabled={normalizeDigits(ageDraft) === ''}
            style={{
              marginTop: 'clamp(10px, 2.6vw, 14px)',
              width: '100%'
            }}
          >
            ادامه
          </button>
        </div>
      );
    }
    
    return (
      <div className="question-options">
        {currentQuestion.options.map((option) => {
          // Special logic for question 1 option 11 ("هیچکدام")
          const currentAnswers = String(currentQuestion.id) === '25' ? selectedReport : (answers[currentQuestion.id] || []);
          const answersArray = Array.isArray(currentAnswers) ? currentAnswers : [currentAnswers];
          const isSelected = answersArray.includes(option.id.toString()) || answersArray.includes(option.id);
          
          const isOption11Disabled = String(currentQuestion.id) === '1' && option.id === 11 && 
            answersArray.some(answer => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].includes(answer.toString()));
          
          return (
            <div key={option.id} style={{ marginBottom: '12px' }}>
              <button
                className={`option-btn ${
                  isSelected ? 'selected' : ''
                }`}
                onClick={() => !isOption11Disabled && handleAnswer(option.id)}
                disabled={isOption11Disabled}
                style={{
                  width: '100%',
                  padding: 'clamp(12px, 3.6vw, 16px) clamp(16px, 4.2vw, 20px)',
                  backgroundColor: isSelected 
                    ? 'var(--accent-bg)'
                    : isOption11Disabled ? 'var(--accent-bg)' : 'var(--secondary-bg)',
                  color: isSelected 
                    ? 'var(--primary-text)'
                    : isOption11Disabled ? 'var(--muted-text)' : 'var(--primary-text)',
                  border: '2px solid',
                  borderColor: isSelected 
                    ? 'var(--primary-color)' 
                    : isOption11Disabled ? 'var(--border-color)' : 'var(--border-color)',
                  borderRadius: 'clamp(8px, 2.4vw, 12px)',
                  fontSize: 'clamp(14px, 4.6vw, 16px)',
                  textAlign: 'right',
                  cursor: isOption11Disabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  fontFamily: 'IRANSans, sans-serif',
                  opacity: isOption11Disabled ? 0.5 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isOption11Disabled && !isSelected) {
                    e.target.style.backgroundColor = 'var(--accent-bg)';
                    e.target.style.borderColor = 'var(--primary-color)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isOption11Disabled && !isSelected) {
                    e.target.style.backgroundColor = 'var(--secondary-bg)';
                    e.target.style.borderColor = 'var(--border-color)';
                  }
                }}
              >
                {option.text}
              </button>
              
              {option.description && (
                <p style={{
                  fontSize: 'clamp(12px, 3.8vw, 13px)',
                  color: 'var(--muted-text)',
                  margin: 'clamp(4px, 1.2vw, 6px) 0 0 clamp(12px, 3vw, 20px)',
                  textAlign: 'right',
                  fontStyle: 'italic'
                }}>
                  ({option.description})
                </p>
              )}
            </div>
          );
        })}
        {String(currentQuestion.id) === '25' && (
          <button className="btn" disabled={!selectedReport.length}
            onClick={() => answerQuestion('25', selectedReport)} style={{ width: '100%' }}>ادامه</button>
        )}
      </div>
    );
  };
  

  
  return (
    <div className="fade-in">
      {/* نمایش توضیحات ویژه برای قدم صفر حذف شد برای جلوگیری از تکرار متن خوش‌آمد */}
      <div className="card" style={{ 
        maxWidth: 'min(700px, 95%)', 
        margin: 'clamp(12px, 4vw, 20px) auto',
        padding: 'clamp(16px, 5vw, 30px)'
      }}>
        <h2 style={{
          fontSize: 'clamp(18px, 5vw, 22px)',
          marginBottom: 'clamp(14px, 4vw, 25px)',
          color: 'var(--primary-text)',
          textAlign: 'right',
          lineHeight: '1.7'
        }}>
          {question.text}
        </h2>
        
        {question.description && (
          <p style={{
            fontSize: 'clamp(13px, 4.2vw, 15px)',
            color: 'var(--muted-text)',
            marginBottom: 'clamp(12px, 4vw, 20px)',
            textAlign: 'right',
            fontStyle: 'italic'
          }}>
            ({question.description})
          </p>
        )}

        {renderQuestion()}

        {String(question.id) === '1' && currentStep === 0 && isCompleted && !!finalResult && (
          <button
            className="btn"
            onClick={() => navigate('/result')}
            style={{ marginTop: 'clamp(10px, 2.6vw, 14px)', width: '100%' }}
          >
            مشاهده نتیجه
          </button>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'clamp(16px, 4vw, 22px)', gap: 'clamp(10px, 3vw, 14px)' }}>
          <button className="btn btn-secondary" onClick={handleGoBack}>بازگشت</button>
          <button className="btn" onClick={handleRestart}>شروع مجدد</button>
        </div>
      </div>
    </div>
  );
};

export default QuestionRenderer;
