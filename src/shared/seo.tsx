import React, { useEffect } from 'react';

const BASE_URL = 'https://www.joharfoundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/icon.png`;

interface SEOProps {
  title: string;
  description?: string;
  canonical?: string;
  noIndex?: boolean;
  ogImage?: string;
}

export const SEO: React.FC<SEOProps> = ({ title, description, canonical, noIndex, ogImage }) => {
  useEffect(() => {
    const fullTitle = `${title} | Johar Welfare Foundation`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        const [attrName, attrVal] = selector.replace('[', '').replace(']', '').split('=');
        el.setAttribute(attrName.trim(), attrVal.replace(/"/g, '').trim());
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const setLink = (rel: string, href: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    if (description) setMeta('meta[name="description"]', 'content', description);

    // Canonical
    const canonicalHref = canonical ? `${BASE_URL}${canonical}` : null;
    if (canonicalHref) setLink('canonical', canonicalHref);

    // noindex
    if (noIndex) setMeta('meta[name="robots"]', 'content', 'noindex, nofollow');

    // Per-page OG tags
    const pageUrl = canonicalHref || `${BASE_URL}${window.location.pathname}`;
    const pageDesc = description || '';
    const pageImage = ogImage || DEFAULT_IMAGE;

    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:url"]', 'content', pageUrl);
    if (pageDesc) setMeta('meta[property="og:description"]', 'content', pageDesc);
    setMeta('meta[property="og:image"]', 'content', pageImage);

    setMeta('meta[property="twitter:title"]', 'content', fullTitle);
    setMeta('meta[property="twitter:url"]', 'content', pageUrl);
    if (pageDesc) setMeta('meta[property="twitter:description"]', 'content', pageDesc);
    setMeta('meta[property="twitter:image"]', 'content', pageImage);
  }, [title, description, canonical, noIndex, ogImage]);

  return null;
};
