import React from 'react';
import PageWrapper from './PageWrapper';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const AboutPage = () => {
  return (
    <>
      <SiteHeader />
      <PageWrapper title="درباره ما">
        <div className="card" style={{ marginTop: '8px' }}>
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 12 }}>ماموریت ما</h3>
          <p style={{ lineHeight: 1.9, color: 'var(--secondary-text)', fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            «غربالگری سرطان روده بزرگ» یک پلتفرم سلامت دیجیتال است که با هدف ارتقای آگاهی عمومی و تسهیل فرآیند غربالگری برای مردم ایران ایجاد شده است. ما می‌کوشیم مسیر تشخیص زودهنگام و پیشگیری را تسهیل کنیم.
          </p>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 12 }}>تیم ما</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>توسعه منطق بالینی و نظارت علمی: دکتر محسن رجب‌نیا</li>
            <li>توسعه نرم‌افزار و تجربه کاربری: حسن‌پور</li>
            <li>همکاری متخصصان تغذیه، گوارش و داده برای بهبود مستمر</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 12 }}>ارزش‌ها</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>پایبندی به شواهد علمی و به‌روز</li>
            <li>سادگی، دسترس‌پذیری و فارسی‌سازی دقیق</li>
            <li>حریم خصوصی و امنیت داده‌های کاربران</li>
            <li>بهبود مداوم بر اساس بازخورد کاربران و متخصصان</li>
          </ul>
        </div>

        <div className="card" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
          gap: '12px' 
        }}>
          <button className="btn" onClick={() => window.location.href = '/screening'}>شروع تست غربالگری</button>
          <button className="btn btn-secondary" onClick={() => window.location.href = '/contact'}>ارتباط با ما</button>
        </div>
      </PageWrapper>
      <SiteFooter />
    </>
  );
};

export default AboutPage;