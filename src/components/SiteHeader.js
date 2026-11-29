import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import MobileTabBar from './MobileTabBar';
import ThemeSwitcher from './ThemeSwitcher';

// واحد منبع ناوبری: لینک‌های فعلی هدر
const NAV_ITEMS = [
  { label: 'صفحه اصلی', href: '/' },
  { label: 'سوالات متداول', href: '/faq' },
  { label: 'درباره ما', href: '/about' },
  { label: 'ارتباط با ما', href: '/contact' },
  { label: 'آموزش علائم', href: '/symptoms' },
];

const SiteHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const activeHref = location?.pathname || '/';

  // قفل اسکرول هنگام باز بودن پنل موبایل
  useEffect(() => {
    if (isOpen) document.body.classList.add('no-scroll');
    else document.body.classList.remove('no-scroll');
  }, [isOpen]);

  const onNavigate = (href) => {
    // ناوبری با react-router
    navigate(href);
  };

  return (
    <header className="site-header thm-header-rel">
      {/* هاست ایزوله برای سوئیچر تم: چپ/مرکز عمودی */}
      <div className="thm-switch-host" aria-hidden="false">
        <ThemeSwitcher />
      </div>

      <div className="container header-inner">
        {/* دکمهٔ موبایل: فقط در CSS برای <768px نمایش داده می‌شود */}
        <button
          type="button"
          className="mtab-toggle"
          data-testid="mtab-toggle"
          aria-controls="mtab-panel"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'بستن منوی موبایل' : 'باز کردن منوی موبایل'}
          onClick={() => setIsOpen((v) => !v)}
        >
          <svg className="mtab-toggle-icn" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <div className="brand" onClick={() => navigate('/')} style={{ cursor: 'pointer', fontWeight: 700 }}>
          غربالگری سرطان روده بزرگ
        </div>

        {/* ناوبری دسکتاپ از روی NAV_ITEMS */}
        <nav className="nav-links mtab-desktop-nav" data-testid="desktop-nav">
          {NAV_ITEMS.map(({ label, href }) => (
            <Link key={href} to={href} aria-current={activeHref === href ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>

      {/* پنل تب‌بار موبایل */}
      <MobileTabBar
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        items={NAV_ITEMS}
        activeHref={activeHref}
        onNavigate={onNavigate}
      />
    </header>
  );
};

export default SiteHeader;