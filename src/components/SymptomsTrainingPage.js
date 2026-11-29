import React from 'react';
import PageWrapper from './PageWrapper';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const SymptomsTrainingPage = () => {
  return (
    <>
      <SiteHeader />
      <PageWrapper title="آموزش علائم خطر">
        <div className="card" style={{ marginTop: 'clamp(6px, 2vw, 10px)' }}>
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 'clamp(10px, 3vw, 14px)' }}>چرا شناخت علائم مهم است؟</h3>
          <p style={{ lineHeight: 1.9, color: 'var(--secondary-text)', fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            آگاهی از علائم دستگاه گوارش به شما کمک می‌کند تا در صورت مشاهده نشانه‌های هشداردهنده، به‌موقع اقدام کنید و از عوارض بعدی پیشگیری شود. اگر هر یک از علائم زیر را به‌صورت تجربه می‌کنید، با پزشک مشورت کنید.
          </p>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 'clamp(10px, 3vw, 14px)' }}>علائم هشدار فوری (نیازمند ارزیابی اورژانسی)</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>خونریزی از مقعد یا مدفوع سیاه و قیری</li>
            <li>درد شکمی شدید و مداوم همراه با تب یا تهوع شدید</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 'clamp(10px, 3vw, 14px)' }}>علائمی که باید جدی بگیرید</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>تغییر در عادات دفع (یبوست یا اسهال جدید یا طولانی)</li>
            <li>مشاهده خون در مدفوع یا خونریزی مقعدی</li>
            <li>احساس دفع ناکامل یا باریک شدن غیرمعمول مدفوع</li>
            <li>نفخ یا دردهای شکمی مکرر و غیرعادی</li>
            <li>کاهش وزن بی‌دلیل، بی‌اشتهایی یا خستگی مفرط</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 'clamp(18px, 4.6vw, 20px)', marginBottom: 'clamp(10px, 3vw, 14px)' }}>چه زمانی به پزشک مراجعه کنیم؟</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>اگر سن شما به بازه غربالگری (45 تا 75 سال) رسیده و تاکنون غربالگری انجام نداده‌اید.</li>
            <li>درصورت وقوع هر گونه از علائم عنوان شده در سوال نخست غربالگری</li>
            <li>اگر سابقه خانوادگی یا شخصی پولیپ/سرطان روده بزرگ/ سندرم های خانوادگی ژنتیکی (لینچ، FAP، MAP)/ سابقه شخصی بیماری های التهابی روده/ سابقه شخصی رادیاسیون شکم و لگن/ سابقه شخصی سیستیک فیبروزیس، آکرومگالی  دارید.</li>
            <li>اگر نتیجه تست‌های غربالگری قبلی غیرطبیعی بوده است.</li>
          </ul>
        </div>

        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(10px, 3vw, 14px)' }}>
          <button className="btn" onClick={() => window.location.href = '/screening'}>شروع تست غربالگری</button>
          <button className="btn btn-secondary" onClick={() => window.location.href = '/faq'}>سوالات متداول</button>
        </div>
      </PageWrapper>
      <SiteFooter />
    </>
  );
};

export default SymptomsTrainingPage;