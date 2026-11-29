import React, { useState, useEffect } from 'react';
import { useScreening } from '../context/ScreeningContext';
import { useNavigate } from 'react-router-dom';
import { resultsData } from '../data/resultsData';
import LoadingScreen from './LoadingScreen';

const ResultsPage = () => {
  const { finalResult, restart } = useScreening();
  const navigate = useNavigate();
  const [showLoading, setShowLoading] = useState(true);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    // Reset loading state when component mounts or finalResult changes
    setShowLoading(true);
  }, [finalResult]);

  // Scroll to top right after loading finishes (when result becomes visible)
  useEffect(() => {
    if (!showLoading) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [showLoading]);

  const handleRestart = () => {
    restart();
    navigate('/instructions');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleLoadingComplete = () => {
    setShowLoading(false);
  };

  // CTA handlers
  const handleGoSymptoms = () => {
    navigate('/symptoms');
  };
  const handleContact = () => {
    navigate('/contact');
  };

  // Placeholder to satisfy linter for a disabled CTA block
  const handleCallEmergency = () => {
    // قصداً خالی است؛ دکمه تماس اورژانس غیرفعال شده است
    // در صورت نیاز می‌توان تماس را فعال کرد: window.location.href = 'tel:115';
  };

  // Show loading screen first
  if (showLoading) {
    return <LoadingScreen onComplete={handleLoadingComplete} duration={3000} />;
  }

  // Normalize final result into a display object
  let display = null;

  if (typeof finalResult === 'string') {
    const rd = resultsData[finalResult];
    if (rd) {
      display = {
        title: rd.title,
        description: rd.description,
        recommendation: rd.recommendation,
        urgency: rd.urgency,
        color: rd.color
      };
    }
  } else if (finalResult && typeof finalResult === 'object') {
    const { type } = finalResult;
    if (type === 'special_result' && finalResult.result) {
      const rd = resultsData[finalResult.result];
      if (rd) {
        display = {
          title: rd.title,
          description: rd.description,
          recommendation: rd.recommendation,
          urgency: rd.urgency,
          color: rd.color
        };
      }
    } else if (type === 'tag_result') {
      // Build a dynamic display for tag-based recommendation
      const baseDescription = finalResult.customDescription 
        ? finalResult.customDescription 
        : (finalResult.timing && finalResult.test) 
          ? `${finalResult.timing}، ${finalResult.test}` 
          : (finalResult.message || 'توصیه غربالگری بر اساس پاسخ‌های شما');
      display = {
        title: 'توصیه غربالگری',
        description: baseDescription,
        recommendation: finalResult.message || 'با توجه به شرایط شما، انجام غربالگری طبق زمان‌بندی پیشنهادی توصیه می‌شود.',
        urgency: 'medium',
        color: undefined
      };
    } else if (type === 'default_result') {
      // Use provided result key if available, otherwise fallback
      if (finalResult.result && resultsData[finalResult.result]) {
        const rd = resultsData[finalResult.result];
        display = {
          title: rd.title,
          description: rd.description,
          recommendation: rd.recommendation,
          urgency: rd.urgency,
          color: rd.color
        };
      } else {
        display = {
          title: 'نیازی به غربالگری فعلاً نیست',
          description: finalResult.message || 'بر اساس پاسخ‌های شما، در حال حاضر نیازی به غربالگری ندارید.',
          recommendation: 'در صورت تغییر شرایط یا رسیدن به سن توصیه شده، دوباره بررسی کنید.',
          urgency: 'low',
          color: undefined
        };
      }
    }
  }
  
  if (!display) {
    return (
      <div className="bg-dots-24" style={{ minHeight: '100vh' }}>
        <div className="container">
          <div className="card" style={{ maxWidth: 'min(600px, 95%)', margin: 'clamp(16px, 6vh, 40px) auto', padding: 'clamp(16px, 5vw, 40px)', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--primary-text)', marginBottom: 'clamp(12px, 4vw, 20px)', fontSize: 'clamp(18px, 4.8vw, 22px)' }}>خطا در نمایش نتیجه</h2>
            <p style={{ color: 'var(--muted-text)', marginBottom: 'clamp(16px, 5vw, 24px)', fontSize: 'clamp(14px, 4.4vw, 16px)' }}>متأسفانه نتیجه‌ای یافت نشد.</p>
            <button className="btn" onClick={handleGoHome}>
              بازگشت به صفحه اصلی
            </button>
          </div>
        </div>
      </div>
    );
  }

  // extract resultKey for CTA logic
  const resultKey = typeof finalResult === 'string' 
    ? finalResult 
    : (finalResult && typeof finalResult === 'object' && finalResult.result 
      ? finalResult.result 
      : null);

  const getResultIcon = (urgency) => {
    switch (urgency) {
      case 'urgent':
        return '🚨';
      case 'high':
        return '⚡';
      case 'general_doctor':
        return '👨‍⚕️';
      case 'education':
        return '📚';
      case 'screening_recommendation':
        return '🔍';
      default:
        return '✅';
    }
  };

  const getResultColor = (urgency) => {
    switch (urgency) {
      case 'urgent':
        return 'var(--status-urgent)';
      case 'high':
        return 'var(--status-high)';
      case 'medium':
        return 'var(--status-medium)';
      case 'low':
        return 'var(--status-low)';
      default:
        return 'var(--primary-color)';
    }
  };
  
  return (
    <div className="bg-dots-24" style={{ minHeight: '100vh' }}>
      <div className="container">
        <div className="fade-in">
          <div className="card" style={{ 
            maxWidth: 'min(700px, 95%)', 
            margin: 'clamp(16px, 5vh, 40px) auto', 
            padding: 'clamp(16px, 4vw, 40px)',
            textAlign: 'center',
            border: `3px solid ${getResultColor(display.urgency)}`,
            borderRadius: 'clamp(10px, 2.2vw, 16px)'
          }}>
            <div style={{ 
              fontSize: 'clamp(40px, 10vw, 60px)', 
              marginBottom: 'clamp(12px, 4vw, 20px)'
            }}>
              {getResultIcon(display.urgency)}
            </div>
            
            <h1 style={{
              fontSize: 'clamp(18px, 4.5vw, 24px)',
              color: getResultColor(display.urgency),
              marginBottom: 'clamp(12px, 4vw, 20px)',
              fontWeight: 'bold'
            }}>
              {display.title}
            </h1>
            
            <div style={{
              fontSize: 'clamp(14px, 4vw, 18px)',
              color: 'var(--primary-text)',
              lineHeight: '1.8',
              marginBottom: 'clamp(16px, 5vw, 30px)',
              textAlign: 'right',
              padding: 'clamp(12px, 3vw, 20px)',
              backgroundColor: 'var(--accent-bg)',
              borderRadius: 'clamp(8px, 2vw, 12px)'
            }}>
              {display.description}
            </div>
            
            {display.recommendation && (
              <div style={{
                fontSize: 'clamp(13px, 3.5vw, 16px)',
                color: 'var(--muted-text)',
                lineHeight: '1.6',
                marginBottom: 'clamp(16px, 5vw, 30px)',
                textAlign: 'right',
                padding: 'clamp(10px, 2.8vw, 15px)',
                backgroundColor: 'var(--secondary-bg)',
                borderRadius: 'clamp(8px, 2vw, 12px)',
                fontStyle: 'italic'
              }}>
                {display.recommendation}
              </div>
            )}

            {/* Contextual CTAs based on result */}
            <div style={{
              display: 'flex',
              gap: 'clamp(8px, 2.8vw, 14px)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 'clamp(8px, 2.5vw, 16px)',
              marginBottom: 'clamp(8px, 2.5vw, 16px)'
            }}>
              {false && (
                <button
                  className="btn"
                  onClick={handleCallEmergency}
                  style={{ 
                    padding: 'clamp(10px, 2.8vw, 14px) clamp(16px, 4vw, 24px)', 
                    fontSize: 'clamp(14px, 3.8vw, 16px)', 
                    minWidth: 'min(200px, 100%)', 
                    minHeight: 44,
                    borderRadius: 'clamp(8px, 2vw, 12px)',
                    backgroundColor: 'var(--status-urgent)', 
                    borderColor: 'var(--status-urgent)' 
                  }}
                >
                  {/* تماس با اورژانس ۱۱۵ - غیرفعال شده طبق نیاز */}
                </button>
              )}

              {resultKey === 'symptoms_education' && (
                <button
                  className="btn"
                  onClick={handleGoSymptoms}
                  style={{ 
                    padding: 'clamp(10px, 2.8vw, 14px) clamp(16px, 4vw, 24px)', 
                    fontSize: 'clamp(14px, 3.8vw, 16px)', 
                    minWidth: 'min(200px, 100%)',
                    minHeight: 44,
                    borderRadius: 'clamp(8px, 2vw, 12px)'
                  }}
                >
                  ورود به آموزش علائم
                </button>
              )}

              {['general_doctor', 'gastro_specialist'].includes(resultKey || '') && (
                <button
                  className="btn"
                  onClick={handleContact}
                  style={{ 
                    padding: 'clamp(10px, 2.8vw, 14px) clamp(16px, 4vw, 24px)', 
                    fontSize: 'clamp(14px, 3.8vw, 16px)', 
                    minWidth: 'min(200px, 100%)',
                    minHeight: 44,
                    borderRadius: 'clamp(8px, 2vw, 12px)'
                  }}
                >
                  رزرو وقت پزشک
                </button>
              )}
            </div>
            
            <div style={{
              display: 'flex',
              gap: 'clamp(8px, 2.8vw, 14px)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 'clamp(16px, 5vw, 32px)'
            }}>
              <button 
                className="btn"
                onClick={handleRestart}
                style={{
                  padding: 'clamp(10px, 2.8vw, 14px) clamp(16px, 4vw, 24px)',
                  fontSize: 'clamp(14px, 3.8vw, 16px)',
                  minWidth: 'min(150px, 100%)',
                  minHeight: 44,
                  borderRadius: 'clamp(8px, 2vw, 12px)'
                }}
              >
                شروع مجدد تست
              </button>
              
              <button 
                className="btn btn-secondary"
                onClick={handleGoHome}
                style={{
                  padding: 'clamp(10px, 2.8vw, 14px) clamp(16px, 4vw, 24px)',
                  fontSize: 'clamp(14px, 3.8vw, 16px)',
                  minWidth: 'min(150px, 100%)',
                  minHeight: 44,
                  borderRadius: 'clamp(8px, 2vw, 12px)'
                }}
              >
                صفحه اصلی
              </button>
            </div>
          </div>
          
          <div className="card" style={{
            maxWidth: 'min(700px, 95%)',
            margin: 'clamp(12px, 4vw, 24px) auto',
            padding: 'clamp(12px, 3vw, 20px)',
            textAlign: 'center',
            backgroundColor: 'var(--accent-bg)'
          }}>
            <p style={{
              fontSize: 'clamp(12px, 3.5vw, 14px)',
              color: 'var(--muted-text)',
              margin: 0,
              fontStyle: 'italic'
            }}>
              این ابزار هوشمند برای پیشنهاد زمان و روش غربالگری است و جای پزشک را نمی‌گیرد.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;