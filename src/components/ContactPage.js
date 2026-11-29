import React, { useState, useRef } from 'react';
import PageWrapper from './PageWrapper';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import { useNavigate } from 'react-router-dom';

const ContactPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const firstInvalidRef = useRef(null);

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.trim().length < 2) errs.name = 'نام را حداقل با ۲ کاراکتر وارد کنید.';
    if (!form.email) {
      errs.email = 'ایمیل الزامی است.';
    } else {
      const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRx.test(form.email)) errs.email = 'فرمت ایمیل معتبر نیست.';
    }
    if (!form.subject || form.subject.trim().length < 3) errs.subject = 'موضوع را حداقل با ۳ کاراکتر وارد کنید.';
    if (!form.message || form.message.trim().length < 10) errs.message = 'متن پیام را حداقل با ۱۰ کاراکتر بنویسید.';
    return errs;
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) {
      firstInvalidRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.REACT_APP_CONTACT_API_URL;
      if (apiUrl) {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        if (!res.ok) throw new Error('ارسال با خطا مواجه شد');
        setStatus({ type: 'success', message: 'پیام شما با موفقیت ارسال شد. متشکریم!' });
        setForm({ name: '', email: '', subject: '', message: '' });
      } else {
        // Fallback: open mail client
        const subject = encodeURIComponent(form.subject);
        const body = encodeURIComponent(`نام: ${form.name}\nایمیل: ${form.email}\n\n${form.message}`);
        window.location.href = `mailto:contact@crcscreening.ir?subject=${subject}&body=${body}`;
        setStatus({ type: 'info', message: 'برای تکمیل ارسال، برنامه ایمیل شما باز شد.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'متأسفانه ارسال انجام نشد. لطفاً مجدداً تلاش کنید.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <PageWrapper title="ارتباط با ما">
        <div className="card form-card">
          <p style={{ lineHeight: 1.9, color: 'var(--secondary-text)', margin: 0, fontSize: 'clamp(13px, 3.8vw, 16px)' }}>
            خوشحال می‌شویم نظرات، سوالات یا پیشنهادهای شما را دریافت کنیم. از فرم زیر یا روش‌های تماس دیگر استفاده کنید.
          </p>
        </div>

        <div className="card form-card">
          <form onSubmit={handleSubmit} className="form-grid" noValidate aria-describedby="form-status" aria-live="polite" style={{ gap: 'clamp(10px, 3vw, 16px)' }}>
            <div>
              <label htmlFor="name" className="form-label" style={{ fontSize: 'clamp(13px, 3.6vw, 15px)', marginBottom: 'clamp(6px, 2vw, 8px)' }}>نام و نام خانوادگی<span className="req">*</span></label>
              <input
                id="name"
                type="text"
                className="input-field form-control"
                placeholder="نام شما"
                value={form.name}
                onChange={handleChange}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
                ref={firstInvalidRef}
                required
                style={{ padding: 'clamp(10px, 3vw, 14px)', minHeight: 44 }}
              />
              {errors.name && <div id="name-error" role="alert" className="error-text">{errors.name}</div>}
            </div>
            <div>
              <label htmlFor="email" className="form-label" style={{ fontSize: 'clamp(13px, 3.6vw, 15px)', marginBottom: 'clamp(6px, 2vw, 8px)' }}>ایمیل<span className="req">*</span></label>
              <input
                id="email"
                type="email"
                className="input-field form-control"
                placeholder="example@mail.com"
                value={form.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                required
                style={{ padding: 'clamp(10px, 3vw, 14px)', minHeight: 44 }}
              />
              {errors.email && <div id="email-error" role="alert" className="error-text">{errors.email}</div>}
            </div>
            <div className="span-2">
              <label htmlFor="subject" className="form-label" style={{ fontSize: 'clamp(13px, 3.6vw, 15px)', marginBottom: 'clamp(6px, 2vw, 8px)' }}>موضوع<span className="req">*</span></label>
              <input
                id="subject"
                type="text"
                className="input-field form-control"
                placeholder="موضوع پیام"
                value={form.subject}
                onChange={handleChange}
                aria-invalid={!!errors.subject}
                aria-describedby={errors.subject ? 'subject-error' : undefined}
                required
                style={{ padding: 'clamp(10px, 3vw, 14px)', minHeight: 44 }}
              />
              {errors.subject && <div id="subject-error" role="alert" className="error-text">{errors.subject}</div>}
            </div>
            <div className="span-2">
              <label htmlFor="message" className="form-label" style={{ fontSize: 'clamp(13px, 3.6vw, 15px)', marginBottom: 'clamp(6px, 2vw, 8px)' }}>متن پیام<span className="req">*</span></label>
              <textarea
                id="message"
                rows={6}
                className="input-field form-control"
                placeholder="پیام خود را بنویسید"
                value={form.message}
                onChange={handleChange}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'message-error' : undefined}
                required
                style={{ padding: 'clamp(10px, 3vw, 14px)' }}
              />
              {errors.message && <div id="message-error" role="alert" className="error-text">{errors.message}</div>}
            </div>
            <div className="span-2 form-actions" style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(8px, 2.8vw, 12px)' }}>
              <button className="btn" type="submit" disabled={submitting} style={{ minHeight: 44, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>
                {submitting ? 'در حال ارسال...' : 'ارسال پیام'}
              </button>
              <small id="form-status" className="helper-text" style={{ display: 'block', marginTop: 4, fontSize: 'clamp(12px, 3.4vw, 13px)', color: 'var(--muted-text)' }}>
                {status.message || 'توجه: در صورت عدم تنظیم API، ارسال از طریق برنامه ایمیل شما انجام می‌شود.'}
              </small>
            </div>
          </form>
        </div>

        <div className="card form-card">
          <h3 className="section-title" style={{ fontSize: 'clamp(16px, 5vw, 20px)', marginBottom: 'clamp(8px, 2.6vw, 12px)' }}>راه‌های دیگر تماس</h3>
          <ul style={{ listStyle: 'disc', paddingRight: '1.2rem', lineHeight: 1.9, margin: 0, fontSize: 'clamp(13px, 3.8vw, 16px)' }}>
            <li>ایمیل: <a href="mailto:contact@crcscreening.ir">contact@crcscreening.ir</a></li>
            <li>اینستاگرام: <a href="https://instagram.com/crcscreening_official" target="_blank" rel="noopener noreferrer">crcscreening_official</a></li>
            <li>تلگرام: <a href="https://t.me/crcscreening_support" target="_blank" rel="noopener noreferrer">@crcscreening_support</a></li>
          </ul>
        </div>

        <div className="card form-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'clamp(8px, 3vw, 12px)' }}>
          <button className="btn" onClick={() => navigate('/faq')} style={{ minHeight: 44, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>مشاهده سوالات متداول</button>
          <button className="btn btn-secondary" onClick={() => navigate('/')} style={{ minHeight: 44, fontSize: 'clamp(14px, 4.2vw, 16px)' }}>بازگشت به صفحه اصلی</button>
        </div>
      </PageWrapper>
      <SiteFooter />
    </>
  );
};

export default ContactPage;