import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Scroll-reveal for SVG icons (fade + slide from top)
if (!window.__revealInit) {
  window.__revealInit = true;
  (function initScrollReveal() {
    const reveal = () => {
      const els = document.querySelectorAll('.reveal-on-scroll:not(.in-view)');
      if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in-view'));
        return;
      }
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -10% 0px' });
      els.forEach(el => observer.observe(el));
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', reveal);
    } else {
      reveal();
    }

    const mo = new MutationObserver(() => reveal());
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });
  })();
}