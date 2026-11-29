import React from 'react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import { Link } from 'react-router-dom';

export default function HomePage() {
  // به‌روزرسانی آیکون‌ها و عناوین/توضیحات (حذف تست ۵ و SVG مرتبط)
  const features = [
    {
      icon: `${process.env.PUBLIC_URL}/photos/svg/undraw_medicine_hqqg.svg`,
      title: 'برپایه بهترین رفرنس‌ها',
      meta: 'بر اساس جدیدترین گایدلاین‌ها و منابع معتبر پزشکی.'
    },
    {
      icon: `${process.env.PUBLIC_URL}/photos/svg/undraw_time-management_4ss6.svg`,
      title: 'سریع و دقیق',
      meta: 'برنامه غربالگری شخصی تنها با چند کلیک.'
    },
    {
      icon: `${process.env.PUBLIC_URL}/photos/svg/undraw_cloud-sync_h1ig.svg`,
      title: 'در دسترس همگان',
      meta: 'همیشه آنلاین و رایگان برای همه مردم ایران.'
    }
  ];

  return (
    <>
      <SiteHeader />

      {/* Hero Section with Image and CTA Button */}
      <section
        className="hero-section"
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: 'clamp(10px, 2vw, 14px)',
          overflow: 'hidden',
          margin: 'clamp(12px, 3vw, 20px) auto',
          maxWidth: 'min(1100px, 96%)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
        }}
        aria-label="تصویر صفحه اصلی با دکمه شروع"
      >
        <img
          className="hero-img"
          src={`${process.env.PUBLIC_URL}/photos/home.png`}
          alt="Biocoach Hero"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          sizes="(max-width: 600px) 100vw, 75vw"
        />

        {/* CTA button centered at bottom */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 'clamp(16px, 4vw, 28px)',
            width: '100%',
            display: 'flex',
            justifyContent: 'center'
          }}
        >
          <Link
            to="/instructions"
            className="button-64"
          >
            <span>همین حالا شروع غربالگری</span>
          </Link>
        </div>
      </section>

      {/* Description Section - moved above Features with ~50px top spacing */}
      <section style={{ maxWidth: 'min(900px, 96%)', margin: '50px auto 40px' }}>
        <div
          className="card"
          style={{
            padding: 'clamp(14px, 3.2vw, 20px)',
            background: 'var(--secondary-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: 'clamp(10px, 2vw, 12px)'
          }}
        >
          <h3
            className="section-title"
            style={{ fontSize: 'clamp(18px, 4.8vw, 22px)', marginBottom: 'clamp(10px, 2.8vw, 14px)', textAlign: 'center', fontWeight: 800 }}
          >
            توضیحات
          </h3>
          <p style={{ lineHeight: 1.9, color: 'var(--primary-text)', fontWeight: 800, marginBottom: 10 }}>
            «غربالگری سرطان روده بزرگ» یک پلتفرم سلامت دیجیتال است که با هدف ارتقای آگاهی عمومی و تسهیل فرآیند غربالگری برای مردم ایران ایجاد شده است. ما می‌کوشیم مسیر تشخیص زودهنگام و پیشگیری را تسهیل کنیم.
          </p>
          <p style={{ lineHeight: 1.9, color: 'var(--secondary-text)', fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            این تست غربالگری هوشمند به شما کمک می‌کند تا با پاسخ به چند سوال ساده، وضعیت خود را از نظر نیاز به غربالگری های روده بزرگ ارزیابی کنید و توصیه‌های شخصی خودتان را دریافت نمایید.
          </p>
          <h4 className="section-title" style={{ fontSize: 'clamp(16px, 4.6vw, 18px)', margin: 'clamp(10px, 2.8vw, 14px) 0' }}>
            چرا «غربالگری سرطان روده بزرگ»؟
          </h4>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, color: 'var(--secondary-text)', fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
            <li>پیشنهاد شخصی بر اساس سن، سابقه خانوادگی، نتایج تست‌های قبلی و شرایط ویژه (IBD و…).</li>
            <li>پزشک‌محور؛ لحن و خروجی‌ها به‌صورت توصیه‌ی بالینی روشن و قابل اقدام نوشته شده‌اند.</li>
            <li>سریع و مینیمال؛ فقط اطلاعات لازم پرسیده می‌شود و در چند دقیقه به نتیجه می‌رسید.</li>
            <li>حفظ حریم خصوصی؛ داده‌ی اضافه جمع نمی‌کنیم و هیچ‌چیز بدون دلیل ذخیره نمی‌شود.</li>
            <li>در دسترس برای همه؛ رایگان، روی موبایل/تبلت/دسکتاپ، بدون نیاز به نصب اپ.</li>
          </ul>
          <p style={{ lineHeight: 1.9, color: 'var(--status-medium)', marginTop: 'clamp(10px, 2.8vw, 14px)', fontWeight: 600 }}>
            یادآوری مهم: این ابزار جایگزین پزشک نیست. نتایج این ابزار برای راهنمایی است و در صورت توصیه به ویزیت یا انجام تست، لطفاً با پزشک خود اقدام کنید.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ maxWidth: 'min(900px, 96%)', margin: '0 auto' }}>
        <h2
          className="section-title"
          style={{
            textAlign: 'center',
            marginBottom: 'clamp(12px, 3vw, 16px)',
            fontSize: 'clamp(18px, 4.8vw, 22px)',
            fontWeight: 800
          }}
        >
          ویژگی‌ها
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 'clamp(12px, 3.2vw, 18px)'
          }}
        >
          {features.map((f, idx) => (
            <div
              key={idx}
              className="feature-item"
              style={{
                background: 'var(--secondary-bg)',
                // border: '1px solid var(--border-color)', // حذف بوردر طبق درخواست
                borderRadius: 'clamp(10px, 2vw, 12px)',
                padding: 'clamp(12px, 3vw, 16px)',
                textAlign: 'center'
              }}
            >
              <div
                style={{
                  margin: '0 auto 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img
                  className="reveal-on-scroll"
                  src={f.icon}
                  alt={f.title}
                  style={{ width: 'clamp(97.2px, 21.6vw, 124.2px)', height: 'clamp(97.2px, 21.6vw, 124.2px)', display: 'block' }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div style={{ fontSize: 'clamp(14px, 4vw, 16px)', color: 'var(--primary-text)', fontWeight: 700 }}>{f.title}</div>
              <p style={{ fontSize: 'clamp(12px, 3.6vw, 14px)', color: 'var(--secondary-text)', marginTop: 6, lineHeight: 1.8 }}>{f.meta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Credits / Team Section */}
      <section style={{ maxWidth: 'min(1100px, 96%)', margin: 'clamp(16px, 3vw, 40px) auto 60px' }}>
        <div
          style={{
            background: 'var(--secondary-bg)',
            borderRadius: 'clamp(12px, 2.4vw, 16px)',
            padding: 'clamp(16px, 3.2vw, 24px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
          }}
        >
          <h3 className="section-title" style={{ textAlign: 'center', fontSize: 'clamp(18px, 4.8vw, 22px)', marginBottom: 'clamp(10px, 3vw, 16px)', fontWeight: 800 }}>
            یک پروژه مبتکرانه
          </h3>
          <p style={{ textAlign: 'center', color: 'var(--secondary-text)', lineHeight: 1.9, marginBottom: 'clamp(12px, 3vw, 18px)' }}>
            یک پروژه‌ی مبتکرانه و سلامت‌محور برای مردم عزیز ایران
            <br />
            به همت دکتر محسن رجب‌نیا و دکتر آرش حسن‌پور
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 'clamp(14px, 3.2vw, 20px)',
              alignItems: 'center',
              justifyItems: 'center',
              marginTop: 'clamp(12px, 3vw, 18px)'
            }}
          >
            {/* Dr. Mohsen Rajabnia */}
            <div className="fade-in-top" style={{ textAlign: 'center', animationDelay: '120ms' }}>
              <img
                src={`${process.env.PUBLIC_URL}/photos/Dr_Mohsen_Rajabnia.jpg`}
                alt="دکتر محسن رجب‌نیا"
                style={{
                  width: 'clamp(84px, 24vw, 120px)',
                  height: 'clamp(84px, 24vw, 120px)',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  display: 'inline-block',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
                }}
                loading="lazy"
                decoding="async"
              />
              <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--primary-text)' }}>دکتر محسن رجب‌نیا</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--secondary-text)', marginTop: 4 }}>فوق تخصص گوارش و کبد بالغین</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--secondary-text)', marginTop: 2 }}>هیئت علمی دانشگاه علوم پزشکی البرز</div>
            </div>

            {/* Dr. Arash Hasanpour */}
            <div className="fade-in-top" style={{ textAlign: 'center', animationDelay: '240ms' }}>
              <img
                src={`${process.env.PUBLIC_URL}/photos/Dr_Arash_Hasanpour.jpg`}
                alt="دکتر آرش حسن‌پور"
                style={{
                  width: 'clamp(84px, 24vw, 120px)',
                  height: 'clamp(84px, 24vw, 120px)',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  display: 'inline-block',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
                }}
                loading="lazy"
                decoding="async"
              />
              <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--primary-text)' }}>دکتر آرش حسن‌پور</div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}