import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';

function InstructionsPage() {
  const navigate = useNavigate();
  const { dispatch } = useScreening();

  const handleStartScreening = () => {
    dispatch({ type: 'RESTART' });
    navigate('/screening');
  };

  return (
    <div className="bg-dots-24" style={{ minHeight: '100vh' }}>
      <div className="container">
        <div
          style={{
            paddingTop: 'clamp(20px, 6vw, 40px)',
            paddingBottom: 'clamp(20px, 6vw, 40px)',
          }}
        >
          <div className="card fade-in">
            <h1
              style={{
                fontSize: 'clamp(20px, 6vw, 32px)',
                color: 'var(--primary-text)',
                marginBottom: 'clamp(16px, 5vw, 30px)',
                textAlign: 'center',
              }}
            >
              راهنمای غربالگری سرطان روده بزرگ
            </h1>

            <div
              style={{
                fontSize: 'clamp(14px, 4.5vw, 18px)',
                lineHeight: '1.9',
                marginBottom: 'clamp(16px, 5vw, 30px)',
              }}
            >
              <h2
                style={{
                  color: 'var(--primary-text)',
                  marginBottom: 'clamp(10px, 3.5vw, 15px)',
                }}
              >
                توضیحات مهم:
              </h2>

              <ul
                style={{
                  paddingRight: 'clamp(12px, 3.5vw, 20px)',
                  marginBottom: 'clamp(14px, 4vw, 20px)',
                }}
              >
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  این غربالگری برای تشخیص زودهنگام مشکلات روده بزرگ طراحی شده است.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  پاسخ‌دهی به سوالات حدود ۵-۱۰ دقیقه زمان خواهد برد.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  لطفاً به تمام سوالات با دقت و صداقت پاسخ دهید.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  امکان بازگشت به سوالات قبلی و ویرایش پاسخ‌ها وجود دارد.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  نتایج این غربالگری جایگزین مشاوره پزشک نیست.
                </li>
              </ul>

              <h2
                style={{
                  color: 'var(--primary-text)',
                  marginBottom: 'clamp(10px, 3.5vw, 15px)',
                }}
              >
                قوانین و نکات:
              </h2>

              <ul
                style={{
                  paddingRight: 'clamp(12px, 3.5vw, 20px)',
                  marginBottom: 'clamp(20px, 5vw, 30px)',
                }}
              >
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  در صورت وجود علائم فوری (4 علامت اول سوال نخست غربالگری)،  بلافاصله به پزشک مراجعه کنید.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  این سیستم بر اساس آخرین دستورالعمل‌های پزشکی طراحی شده است.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  اطلاعات شما محفوظ بوده و ذخیره نمی‌شود.
                </li>
                <li style={{ marginBottom: 'clamp(6px, 2.5vw, 10px)' }}>
                  در صورت داشتن سابقه خانوادگی سرطان دستگاه گوارش، حتماً آن را اعلام کنید.
                </li>
              </ul>

              <div
                style={{
                  background: 'var(--accent-bg)',
                  padding: 'clamp(12px, 4vw, 20px)',
                  borderRadius: 'clamp(8px, 2vw, 12px)',
                  border: '1px solid var(--border-color)',
                  marginBottom: 'clamp(16px, 5vw, 30px)',
                }}
              >
                <strong style={{ color: 'var(--primary-text)' }}>توجه:</strong>
                <br />
                نتایج این غربالگری صرفاً جهت راهنمایی اولیه است و نمی‌تواند جایگزین مشاوره و معاینه پزشک باشد.
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 'clamp(10px, 3.5vw, 16px)',
                flexWrap: 'wrap',
              }}
            >
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/')}
                style={{
                  padding:
                    'clamp(10px, 3.6vw, 14px) clamp(14px, 4.2vw, 18px)',
                  fontSize: 'clamp(14px, 4.5vw, 16px)',
                  minHeight: 44,
                  borderRadius: 'clamp(8px, 2vw, 12px)',
                }}
              >
                بازگشت به صفحه اصلی
              </button>

              <button
                className="btn"
                onClick={handleStartScreening}
                style={{
                  fontSize: 'clamp(16px, 4.8vw, 18px)',
                  padding:
                    'clamp(12px, 3.8vw, 16px) clamp(20px, 5.2vw, 28px)',
                  minHeight: 44,
                  borderRadius: 'clamp(8px, 2vw, 12px)',
                }}
              >
                شروع غربالگری
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InstructionsPage;