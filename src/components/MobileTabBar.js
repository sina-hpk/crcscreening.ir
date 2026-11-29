import React, { useEffect, useCallback } from 'react';

// Mobile sliding tab bar from right
// Props: isOpen, onClose, items, activeHref, onNavigate
const MobileTabBar = ({ isOpen, onClose, items = [], activeHref, onNavigate }) => {
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose?.();
    }
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleKeyDown]);

  return (
    <>
      <div
        className={`mtab-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="mtab-panel"
        data-testid="mtab-panel"
        role="tablist"
        aria-label="ناوبری موبایل"
        className={`mtab-panel ${isOpen ? 'open' : ''}`}
      >
        <div className="mtab-header">
          <button
            type="button"
            className="mtab-close"
            aria-label="بستن منوی موبایل"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <nav className="mtab-tabs">
          {items.map(({ label, href }) => {
            const selected = activeHref === href;
            return (
              <button
                key={href}
                type="button"
                role="tab"
                className="mtab-tab"
                aria-selected={selected}
                onClick={() => {
                  onNavigate?.(href);
                  onClose?.();
                }}
              >
                <span className="mtab-tab-label">{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default MobileTabBar;