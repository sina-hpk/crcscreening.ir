import React from 'react';
import PageWrapper from './PageWrapper';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const FaqPage = () => {
  return (
    <>
      <SiteHeader />
      <PageWrapper
        title="سوالات متداول"
        metaTitle="سوالات متداول | غربالگری سرطان روده بزرگ"
        metaDescription="پاسخ به رایج‌ترین سوالات درباره تست غربالگری آنلاین، محرمانگی اطلاعات، زمان و دقت نتایج در سیستم غربالگری سرطان روده بزرگ."
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': [
            {
              '@type': 'Question',
              'name': 'آیا این تست جایگزین مراجعه به پزشک است؟',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': 'خیر. این ابزار تنها نقش غربالگری اولیه و راهنمایی دارد و جایگزین تشخیص قطعی پزشک نیست.'
              }
            },
            {
              '@type': 'Question',
              'name': 'اطلاعات من چگونه محافظت می‌شود؟',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': 'ما حریم خصوصی شما را جدی می‌گیریم؛ اطلاعات شما محرمانه باقی می‌ماند و بدون اجازه شما با هیچ نهادی به اشتراک گذاشته نمی‌شود.'
              }
            },
            {
              '@type': 'Question',
              'name': 'تکمیل تست چقدر زمان می‌برد؟',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': 'تکمیل این پرسشنامه معمولاً ۲ تا ۵ دقیقه زمان می‌برد.'
              }
            }
          ]
        }}
      >
        <div className="card" style={{ marginTop: 8 }}>
          <p style={{ lineHeight: 1.9, color: 'var(--secondary-text)' }}>
            در این بخش به رایج‌ترین پرسش‌ها درباره تست «غربالگری سرطان روده بزرگ» پاسخ داده‌ایم. اگر پاسخ پرسش خود را پیدا نکردید، از طریق صفحه ارتباط با ما پیام بفرستید.
          </p>
        </div>

        <div className="card">
          <details open>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>آیا این تست جایگزین ویزیت پزشک است؟</summary>
            <p style={{ marginTop: 8 }}>خیر، این ابزار صرفاً یک راهنمای تصمیم‌گیری است و به هیچ عنوان جایگزین معاینه و ارزیابی حضوری توسط پزشک متخصص نیست.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>آیا نتیجه تست قطعی است؟</summary>
            <p style={{ marginTop: 8 }}>خیر، نتیجه ارائه شده بر اساس پاسخ‌های شما و صرفاً یک توصیه پزشکی است؛ تشخیص نهایی نیازمند معاینه و آزمایش‌های تکمیلی است.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>داده‌های من چگونه استفاده می‌شود؟</summary>
            <p style={{ marginTop: 8 }}>اطلاعات وارد شده تنها برای محاسبه نتیجه غربالگری استفاده می‌شود. ما به حفظ حریم خصوصی شما متعهد هستیم و اطلاعات پزشکی شما ذخیره یا منتشر نخواهد شد.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>این تست برای چه محدوده سنی مناسب است؟</summary>
            <p style={{ marginTop: 8 }}>این آزمون برای افراد بالای ۱۸ سال طراحی شده است. برای کودکان و نوجوانان، مشورت مستقیم با پزشک توصیه می‌شود.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>اگر علائم هشدار/اورژانسی دارم چه کنم؟</summary>
            <p style={{ marginTop: 8 }}>اگر علائمی مانند خونریزی شدید گوارشی، درد شکمی حاد، کاهش وزن ناگهانی یا استفراغ مکرر دارید، فوراً به اورژانس مراجعه کنید و منتظر نتیجه این تست نمانید.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>تست چقدر زمان می‌برد و آیا رایگان است؟</summary>
            <p style={{ marginTop: 8 }}>تکمیل این پرسشنامه معمولاً ۲ تا ۵ دقیقه زمان می‌برد و استفاده از آن کاملاً رایگان است.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>آیا اطلاعات من ذخیره می‌شود؟</summary>
            <p style={{ marginTop: 8 }}>خیر، در حال حاضر هیچ‌گونه اطلاعاتی ذخیره نمی‌شود و داده‌ها پس از دریافت نتیجه پاک می‌شوند.</p>
          </details>
        </div>

        <div className="card">
          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>اگر نتیجه «ارجاع فوری» یا «پیگیری سریع» بود چه کنم؟</summary>
            <p style={{ marginTop: 8 }}>در صورت دریافت چنین نتیجه‌ای، لطفاً در اسرع وقت به پزشک متخصص مراجعه کنید. در موارد اورژانسی، فوراً با ۱۱۵ تماس بگیرید.</p>
          </details>
        </div>

        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(8px, 3vw, 12px)' }}>
          <button className="btn" onClick={() => window.location.href = '/screening'}>شروع تست غربالگری</button>
          <button className="btn btn-secondary" onClick={() => window.location.href = '/contact'}>پرسیدن سوال جدید</button>
        </div>
      </PageWrapper>
      <SiteFooter />
    </>
  );
};

export default FaqPage;