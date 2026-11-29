import React, { useEffect } from 'react';
import { useScreening } from '../context/ScreeningContext';
import QuestionRenderer from './QuestionRenderer';
import ProgressBar from './ProgressBar';
import { useNavigate } from 'react-router-dom';
import { questionsData } from '../data/questionsData';

const ScreeningPage = () => {
  const {
    isCompleted,
    finalResult,
    getCurrentQuestion,
    getProgressPercentage,
    visibleQuestions,
    answers,
    currentQuestionId,
    currentStep,
  } = useScreening();
  const navigate = useNavigate();

  // Redirect to unified results route when completed
  useEffect(() => {
    if (isCompleted && finalResult && currentStep !== 0) {
      navigate('/result');
    }
  }, [isCompleted, finalResult, currentStep, navigate]);

  const currentQuestion = getCurrentQuestion();

  // Scroll to top when the current question changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentQuestionId]);

  const getAnswerText = (qid) => {
    const q = questionsData[qid];
    const val = answers[qid];
    if (!q || val == null) return '';
    const optionText = (optId) => {
      const opt = (q.options || []).find((o) => String(o.id) === String(optId));
      return opt ? opt.text : String(optId);
    };
    if (Array.isArray(val)) {
      return val.map(optionText).join('، ');
    }
    return optionText(val);
  };

  if (!currentQuestion) {
    return (
      <div className="container">
        <div className="card">
          <p>خطا در بارگذاری سوال</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dots-24" style={{ minHeight: '100vh' }}>
      <div className="container">
        <ProgressBar percentage={getProgressPercentage()} />

        {/* نمایش توضیحات قدم صفر */}
        {currentQuestion.stepDescription && (
          <div
            className="step-description"
            style={{
              backgroundColor: 'var(--accent-bg)',
              padding: 'clamp(12px, 3.5vw, 20px)',
              borderRadius: 'clamp(8px, 2vw, 12px)',
              marginBottom: 'clamp(12px, 4vw, 20px)',
              border: '1px solid var(--border-color)',
              textAlign: 'center',
            }}
          >
            {currentQuestion.stepDescription.split('\n').map((line, index) => (
              <p
                key={index}
                style={{
                  margin: index === 0 ? '0 0 clamp(8px, 2.8vw, 12px) 0' : 'clamp(4px, 1.8vw, 6px) 0',
                  fontSize: index === 0 ? 'clamp(16px, 4.8vw, 20px)' : 'clamp(13px, 3.8vw, 16px)',
                  fontWeight: index === 0 ? 'bold' : 'normal',
                  color: 'var(--primary-text)',
                }}
              >
                {line}
              </p>
            ))}
          </div>
        )}

        {/* خلاصه پاسخ‌های این قدم */}
        {currentStep >= 2 && Array.isArray(visibleQuestions) && visibleQuestions.length > 0 && (
          <div
            className="fade-in"
            style={{
              backgroundColor: 'var(--secondary-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: 'clamp(10px, 2.5vw, 14px)',
              padding: 'clamp(12px, 3.8vw, 16px)',
              marginBottom: 'clamp(12px, 4vw, 20px)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'clamp(8px, 2.8vw, 12px)',
              }}
            >
              <h3 style={{ margin: 0, color: 'var(--primary-text)', fontSize: 'clamp(14px, 4vw, 16px)' }}>
                خلاصه پاسخ‌های این قدم
              </h3>
              <span style={{ color: 'var(--muted-text)', fontSize: 'clamp(11px, 3.5vw, 13px)' }}>
                برای اطمینان از صحت پاسخ‌ها
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'clamp(8px, 2.8vw, 12px)' }}>
              {visibleQuestions
                .filter((qid) => qid !== currentQuestionId)
                .filter((qid) => answers[qid] != null)
                .map((qid) => (
                  <div
                    key={qid}
                    className="card"
                    style={{
                      padding: 'clamp(10px, 3.2vw, 14px)',
                      margin: 0,
                      backgroundColor: 'var(--card-bg)',
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 'bold',
                        color: 'var(--primary-text)',
                        marginBottom: 'clamp(4px, 1.8vw, 8px)',
                      }}
                    >
                      {questionsData[qid]?.text || `سوال ${qid}`}
                    </div>
                    <div style={{ color: 'var(--secondary-text)', fontSize: 'clamp(13px, 3.6vw, 15px)' }}>
                      {getAnswerText(qid)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <QuestionRenderer />
      </div>
    </div>
  );
};

export default ScreeningPage;