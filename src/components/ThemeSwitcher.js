import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'theme';

const ThemeSwitcher = () => {
  const initialTheme = useMemo(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'brand') return 'light-med'; // حذف مود سوم: نگاشت به تم روشن
      return saved || 'dark-gray';
    } catch {
      return 'dark-gray';
    }
  }, []);

  const [currentTheme, setCurrentTheme] = useState(initialTheme);

  const applyTheme = (theme) => {
    const root = document.documentElement;
    // فقط دو تم: dark-gray | light-med
    root.dataset.theme = theme;
    try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
    setCurrentTheme(theme);
  };

  useEffect(() => {
    // اعمال تم ذخیره‌شده در اولین رندر
    applyTheme(initialTheme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTheme]);

  const isDark = currentTheme === 'dark-gray';
  const handleToggle = (e) => {
    const checked = e.target.checked;
    applyTheme(checked ? 'dark-gray' : 'light-med');
  };

  return (
    <div className="checkbox-wrapper-54" aria-label="تغییر تم سایت">
      <label className="switch">
        <input type="checkbox" checked={isDark} onChange={handleToggle} aria-label={isDark ? 'تم تیره' : 'تم روشن'} />
        <span className="slider"></span>
      </label>
    </div>
  );
};

export default ThemeSwitcher;