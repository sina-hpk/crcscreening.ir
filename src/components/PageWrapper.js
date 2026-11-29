import React, { useEffect } from 'react';

const upsertMetaByName = (name, content) => {
  if (!content) return;
  let tag = document.head.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const upsertMetaByProperty = (property, content) => {
  if (!content) return;
  let tag = document.head.querySelector(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const PageWrapper = ({ title, children, metaTitle, metaDescription, structuredData }) => {
  useEffect(() => {
    const finalTitle = metaTitle || (title ? `${title} | غربالگری سرطان روده بزرگ` : 'غربالگری سرطان روده بزرگ');
    if (finalTitle) document.title = finalTitle;

    // Basic SEO metas
    if (metaDescription) {
      upsertMetaByName('description', metaDescription);
      upsertMetaByProperty('og:description', metaDescription);
      upsertMetaByName('twitter:description', metaDescription);
    }
    if (finalTitle) {
      upsertMetaByProperty('og:title', finalTitle);
      upsertMetaByName('twitter:title', finalTitle);
    }

    // Optional JSON-LD Structured Data
    let scriptEl;
    if (structuredData) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.setAttribute('data-injected', 'true');
      scriptEl.textContent = JSON.stringify(structuredData);
      document.head.appendChild(scriptEl);
    }

    return () => {
      if (scriptEl && scriptEl.parentNode) {
        scriptEl.parentNode.removeChild(scriptEl);
      }
    };
  }, [title, metaTitle, metaDescription, structuredData]);

  return (
    <div className="container fade-in" style={{ minHeight: '70vh', padding: 'clamp(12px, 4vw, 24px)' }}>
      <div className="card" style={{ maxWidth: 'min(900px, 95%)', margin: '0 auto' }}>
        {title && <h1 className="section-title" style={{ marginBottom: 'clamp(10px, 3vw, 16px)' }}>{title}</h1>}
        <div style={{ lineHeight: 1.9 }}>{children}</div>
      </div>
    </div>
  );
};

export default PageWrapper;