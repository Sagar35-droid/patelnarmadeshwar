import { BUSINESS_CONFIG } from './businessConfig';

/**
 * SINGLE CONFIGURABLE CANONICAL SITE URL CONSTANT
 * Used everywhere across:
 * - Canonical link tags
 * - Open Graph & Twitter URL tags
 * - JSON-LD Structured Data
 * - Sitemap generator
 * - Robots.txt
 */
export const SITE_URL = (
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
  'https://authenticnarmadeshwar.com'
).replace(/\/+$/, '');

export function getCanonicalUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return `${SITE_URL}/`;
  if (pathOrUrl.startsWith('#')) return pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    try {
      const u = new URL(pathOrUrl);
      if (
        u.hostname === 'authenticnarmadeshwar.com' ||
        u.hostname === 'www.authenticnarmadeshwar.com'
      ) {
        const cleanPath = u.pathname === '/' ? '/' : u.pathname.replace(/\/+$/, '');
        return `${SITE_URL}${cleanPath}${u.search}${u.hash}`;
      }
      return pathOrUrl;
    } catch {
      return pathOrUrl;
    }
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const hashIdx = normalized.indexOf('#');
  const withoutHash = hashIdx >= 0 ? normalized.slice(0, hashIdx) : normalized;
  const hash = hashIdx >= 0 ? normalized.slice(hashIdx) : '';
  const qIdx = withoutHash.indexOf('?');
  const pathPart = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;
  const query = qIdx >= 0 ? withoutHash.slice(qIdx) : '';
  const cleanPath = pathPart === '/' ? '/' : pathPart.replace(/\/+$/, '') || '/';
  return `${SITE_URL}${cleanPath}${query}${hash}`;
}

export function toInternalPath(pathOrUrl: string): string | null {
  if (!pathOrUrl) return '/';
  if (pathOrUrl.startsWith('/')) return pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    try {
      const u = new URL(pathOrUrl);
      if (
        u.origin === SITE_URL ||
        u.hostname === 'authenticnarmadeshwar.com' ||
        u.hostname === 'www.authenticnarmadeshwar.com'
      ) {
        return `${u.pathname || '/'}${u.search}${u.hash}`;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export const DEFAULT_SEO = {
  siteName: 'Authentic Narmadeshwar',
  brandAlternateName: BUSINESS_CONFIG.name,
  defaultTitle: 'Original Narmadeshwar Shivling | Natural Narmada Stone, Bakawan',
  defaultDescription:
    'Shop Original Narmadeshwar Shivling & Jaladhari sets from Bakawan, Madhya Pradesh. Natural Narmada river stone Shivlings (बकावा शिवलिंग) with measured weights.',
  defaultKeywords: [
    'Original Narmadeshwar Shivling',
    'Natural Narmada Shivling',
    'Bakawan Shivling',
    'बकावा शिवलिंग',
    'Narmadeshwar Shivling Jaladhari',
    'Narmadeshwar Shivling',
    'Authentic Narmadeshwar Shivling',
    'Natural Narmadeshwar Shivling',
    'Narmadeshwar Shivling online',
    'Narmadeshwar Shivling price',
    'Narmadeshwar Shivling with Jaladhari',
    'Narmada stone Shivling',
    'Akhand Shivling',
    'Narmadeshwar Shivling for home temple',
    'Narmadeshwar Shivling Bakawan',
    'Narmadeshwar Shivling Madhya Pradesh',
    'नर्मदेश्वर शिवलिंग',
    'प्राकृतिक नर्मदेश्वर शिवलिंग',
    'नर्मदा शिवलिंग',
    'असली नर्मदेश्वर शिवलिंग',
    'घर के लिए नर्मदेश्वर शिवलिंग',
    'नर्मदेश्वर शिवलिंग जलहरी',
    'अखंड नर्मदेश्वर शिवलिंग',
    'बकावां नर्मदेश्वर शिवलिंग'
  ],
  defaultImage: `${SITE_URL}/images/showcase/hero-shivling.jpg`,
  locale: 'en_IN',
};
