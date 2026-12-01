import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildSync } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html does not exist. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

/**
 * Compile pure-TS data modules in-memory with esbuild so every static HTML fallback
 * contains exact route-specific <title>, <meta description>, <link canonical>, OG tags,
 * hreflang links, and JSON-LD structured data for search engines and AI/GEO crawlers.
 */
async function loadModule(relPath) {
  const result = buildSync({
    entryPoints: [path.join(rootDir, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const code = result.outputFiles[0].text;
  const dataUri = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUri);
}

const { PRODUCTS } = await loadModule('src/data/products.ts');
const { BLOG_POSTS } = await loadModule('src/data/blogData.ts');
const { getPricingDetails } = await loadModule('src/utils/pricing.ts');
const { PRODUCT_SIZE_DEFINITIONS, parseProductDimensions } = await loadModule('src/utils/productCategories.ts');
const { BUSINESS_CONFIG } = await loadModule('src/config/businessConfig.ts');
const { SITE_URL, DEFAULT_SEO } = await loadModule('src/config/seoConfig.ts');

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function canonicalHref(pathOrUrl) {
  const raw = String(pathOrUrl || '/').trim();
  if (!raw || raw.startsWith('#')) return raw || `${SITE_URL}/`;
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const parsed = new URL(raw);
      if (parsed.hostname === 'authenticnarmadeshwar.com' || parsed.hostname === 'www.authenticnarmadeshwar.com') {
        const clean = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
        return `${SITE_URL}${clean}${parsed.search}${parsed.hash}`;
      }
    } catch {
      // fall through
    }
    return raw;
  }
  const withSlash = raw.startsWith('/') ? raw : `/${raw}`;
  const clean = withSlash === '/' ? '/' : withSlash.replace(/\/+$/, '');
  return `${SITE_URL}${clean}`;
}

function formatMarkdownInlineHtml(str) {
  const raw = String(str || '');
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let out = '';
  let lastIdx = 0;
  let match;

  while ((match = tokenRegex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(raw.slice(lastIdx, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('[')) {
      const m = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const rawTarget = m[2];
        const resolvedHref =
          rawTarget.startsWith('/') || rawTarget.includes('authenticnarmadeshwar.com')
            ? canonicalHref(rawTarget)
            : rawTarget;
        out += `<a href="${escapeAttr(resolvedHref)}">${escapeHtml(m[1])}</a>`;
      } else {
        out += escapeHtml(tok);
      }
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      out += `<strong>${escapeHtml(tok.slice(2, -2))}</strong>`;
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      out += `<em>${escapeHtml(tok.slice(1, -1))}</em>`;
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < raw.length) {
    out += escapeHtml(raw.slice(lastIdx));
  }
  return out;
}

function formatMarkdownParagraphsHtml(str) {
  if (!str) return '';
  return String(str)
    .split(/\n\s*\n/)
    .map((p) => `<p>${formatMarkdownInlineHtml(p.trim())}</p>`)
    .join('');
}

function serializeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/');
}

function buildWeightSchema(weight) {
  if (!weight) return undefined;
  const trimmed = String(weight).trim();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(kg|kgs|gm|grams?|g)\b/i);
  if (match) {
    const val = parseFloat(match[1]);
    const unitRaw = match[2].toLowerCase();
    const isKg = unitRaw.startsWith('k');
    return {
      '@type': 'QuantitativeValue',
      value: val,
      unitCode: isKg ? 'KGM' : 'GRM',
      unitText: trimmed,
    };
  }
  return { '@type': 'QuantitativeValue', name: trimmed };
}

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness', 'OnlineStore'],
  '@id': `${SITE_URL}/#organization`,
  name: DEFAULT_SEO.siteName,
  alternateName: Array.from(
    new Set([
      BUSINESS_CONFIG.name,
      'प्रामाणिक नर्मदेश्वर',
      'Authentic Narmadeshwar Shivling',
    ])
  ).filter((n) => n !== DEFAULT_SEO.siteName),
  description: BUSINESS_CONFIG.taglineEnglish,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#logo`,
    url: `${SITE_URL}/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png`,
    contentUrl: `${SITE_URL}/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png`,
    width: 1536,
    height: 1024,
    caption: 'Authentic Narmadeshwar Natural Narmada Shivling Logo',
  },
  image: [
    `${SITE_URL}/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png`,
    `${SITE_URL}/images/products/product-1.jpeg`,
  ],
  telephone: BUSINESS_CONFIG.phoneNumber,
  email: BUSINESS_CONFIG.email,
  ...(BUSINESS_CONFIG.gstin ? { taxID: BUSINESS_CONFIG.gstin } : {}),
  founder: {
    '@type': 'Person',
    '@id': `${SITE_URL}/#founder`,
    name: BUSINESS_CONFIG.ownerName,
    jobTitle: BUSINESS_CONFIG.ownerRole || 'Founder & Owner',
    worksFor: {
      '@id': `${SITE_URL}/#organization`,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: BUSINESS_CONFIG.address.city || 'Bakawan',
      addressRegion: BUSINESS_CONFIG.address.state || 'Madhya Pradesh',
      addressCountry: 'IN',
    },
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Village Bakawan, Tehsil Barwaha, District Khargone',
    addressLocality: BUSINESS_CONFIG.address.city || 'Bakawan',
    addressRegion: BUSINESS_CONFIG.address.state || 'Madhya Pradesh',
    postalCode: BUSINESS_CONFIG.address.pincode || '451113',
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: BUSINESS_CONFIG.phoneNumber,
    contactType: 'customer service',
    availableLanguage: ['English', 'Hindi'],
  },
  areaServed: [
    { '@type': 'Country', name: 'India' },
    { '@type': 'Place', name: 'Worldwide (where delivery is supported)' },
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: DEFAULT_SEO.siteName,
  alternateName: [BUSINESS_CONFIG.name, 'प्रामाणिक नर्मदेश्वर शिवलिंग'],
  description: DEFAULT_SEO.defaultDescription,
  publisher: { '@id': `${SITE_URL}/#organization` },
  inLanguage: ['en-IN', 'hi-IN'],
};

function wrapRootFallbackHtml(innerHtml, isRawSection = false, canonicalPath = '/', isDarkBlog = false, breadcrumbs = []) {
  const waHref = `https://wa.me/${escapeAttr(BUSINESS_CONFIG.whatsappNumber)}?text=${encodeURIComponent(
    'Namaste, mujhe Authentic Narmadeshwar Shivling order karna hai.'
  )}`;
  const breadcrumbsHtml =
    breadcrumbs && breadcrumbs.length > 0
      ? `<nav aria-label="Breadcrumb" style="max-width:1280px;margin:0 auto;padding:10px 24px 0;font-size:12px;color:${
          isDarkBlog ? '#A8A29E' : '#57534E'
        }">${breadcrumbs
          .map((b, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            const sep = idx > 0 ? ' <span aria-hidden="true">›</span> ' : '';
            if (isLast) {
              return `${sep}<span aria-current="page" style="font-weight:700;color:${
                isDarkBlog ? '#F5F2EB' : '#1A1A1A'
              }">${escapeHtml(b.name)}</span>`;
            }
            return `${sep}<a href="${escapeAttr(canonicalHref(b.url))}" style="color:${
              isDarkBlog ? '#C5A059' : '#8B6508'
            };text-decoration:none">${escapeHtml(b.name)}</a>`;
          })
          .join('')}</nav>`
      : '';
  const wrappedMain = isRawSection
    ? `${breadcrumbsHtml}${innerHtml}`
    : `${breadcrumbsHtml}<div class="an-page-wrap"><div class="an-page-card">${innerHtml}</div></div>`;

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Guides', href: '/blog' },
    { label: 'Enquiry', href: '/enquiry' },
    { label: 'Contact', href: '/contact' },
  ];
  const navLinksHtml = navItems
    .map((item) => {
      const isActive =
        item.href === '/'
          ? canonicalPath === '/'
          : canonicalPath === item.href || canonicalPath.startsWith(`${item.href}/`) || (item.href === '/blog' && canonicalPath.startsWith('/hi/blog'));
      return `<a href="${escapeAttr(canonicalHref(item.href))}"${isActive ? ' class="an-active"' : ''}>${item.label}</a>`;
    })
    .join('');

  return `<div id="root"><div class="an-shell"${
    isDarkBlog ? ' style="background:#1A1A1A;color:#EAE4D7"' : ''
  }><header class="an-header"><div class="an-bar"><div class="an-bar-in"><span>${escapeHtml(
    BUSINESS_CONFIG.announcementText
  )}</span><div class="an-bar-right"><span>Bakawan, MP</span><span>${escapeHtml(
    BUSINESS_CONFIG.phoneDisplay
  )}</span></div></div></div><div class="an-nav-wrap"><a href="${escapeAttr(canonicalHref('/'))}" class="an-brand" aria-label="${escapeAttr(
    BUSINESS_CONFIG.name
  )}"><span class="an-logo-box"><img src="/assets/logo-authentic-narmadeshwar.webp" alt="Authentic Narmadeshwar Natural Narmada Shivling Logo" width="84" height="56" class="an-logo-img" /></span><span class="an-brand-name" style="display:none">${escapeHtml(
    BUSINESS_CONFIG.name
  )}</span></a><nav class="an-links" aria-label="Primary">${navLinksHtml}</nav><div class="an-actions"><a href="${escapeAttr(canonicalHref('/cart'))}" class="an-btn-cart">Cart</a><a href="${escapeAttr(
    waHref
  )}" class="an-btn-wa">WhatsApp Order</a></div></div></header><main class="an-main${
    isDarkBlog ? ' an-blog-main' : ''
  }">${wrappedMain}</main><footer class="an-footer"><div class="an-footer-in"><p><a href="${escapeAttr(canonicalHref('/'))}" style="display:inline-block;background:#000;border:1px solid rgba(197,160,89,.45);border-radius:10px;padding:6px;margin-bottom:8px"><img src="/assets/logo-authentic-narmadeshwar.webp" alt="Authentic Narmadeshwar Natural Narmada Shivling Logo" width="168" height="112" style="width:168px;height:auto;display:block;object-fit:contain" /></a></p><p><strong>${escapeHtml(
    DEFAULT_SEO.siteName
  )}</strong> — Owner: ${escapeHtml(
    BUSINESS_CONFIG.ownerName
  )} — Narmada River, Village Bakawan, Tehsil Barwaha, District Khargone, Madhya Pradesh 451113, India. Phone: <a href="tel:${escapeAttr(
    BUSINESS_CONFIG.phoneNumber
  )}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> | <a href="https://wa.me/${escapeAttr(
    BUSINESS_CONFIG.whatsappNumber
  )}">WhatsApp</a></p><p><a href="${escapeAttr(canonicalHref('/about'))}">About Bakawan</a> • <a href="${escapeAttr(canonicalHref('/products'))}">Products Collection</a> • <a href="${escapeAttr(canonicalHref('/customer-reviews'))}">Customer Reviews</a> • <a href="${escapeAttr(canonicalHref('/blog'))}">Sacred Guides</a> • <a href="${escapeAttr(canonicalHref('/hi/blog'))}">हिंदी गाइड</a> • <a href="${escapeAttr(canonicalHref('/faq'))}">FAQ</a> • <a href="${escapeAttr(canonicalHref('/shipping-policy'))}">Shipping Policy</a> • <a href="${escapeAttr(canonicalHref('/return-policy'))}">Return Policy</a> • <a href="${escapeAttr(canonicalHref('/privacy-policy'))}">Privacy Policy</a></p></div></footer></div></div>`;
}

function renderPageHtml({
  title,
  description,
  keywords,
  canonicalPath,
  ogImage,
  imageAlt,
  ogType = 'website',
  webPageType = 'WebPage',
  locale = 'en_IN',
  lang = 'en',
  noindex = false,
  alternateLinks = [],
  breadcrumbs = [],
  extraSchemas = [],
  mainEntityId,
  bodyHtml = '',
  isRawSection = false,
  isDarkBlog = false,
}) {
  const cleanPath = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
  const fullImage = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${SITE_URL}${ogImage}`
    : DEFAULT_SEO.defaultImage;
  const altText = imageAlt || `${DEFAULT_SEO.siteName} - Natural Narmadeshwar Shivling from Bakawan, Madhya Pradesh`;
  const keywordsContent = Array.isArray(keywords)
    ? keywords.filter(Boolean).join(', ')
    : keywords || DEFAULT_SEO.defaultKeywords.join(', ');
  const robotsContent = noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let html = baseHtml;

  html = html.replace(/<html lang="[^"]*">/, `<html lang="${escapeAttr(lang)}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta name="keywords" content="[^"]*"\s*\/?>/,
    `<meta name="keywords" content="${escapeAttr(keywordsContent)}" />`
  );
  html = html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeAttr(robotsContent)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(fullImage)}" />`
  );
  html = html.replace(
    /<meta property="og:image:alt" content="[^"]*"\s*\/?>/,
    `<meta property="og:image:alt" content="${escapeAttr(altText)}" />`
  );
  html = html.replace(
    /<meta property="og:locale" content="[^"]*"\s*\/?>/,
    `<meta property="og:locale" content="${escapeAttr(locale)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(fullImage)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image:alt" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image:alt" content="${escapeAttr(altText)}" />`
  );

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': webPageType,
    '@id': canonicalUrl,
    url: canonicalUrl,
    name: title,
    description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    inLanguage: lang === 'hi' ? 'hi-IN' : ['en-IN', 'hi-IN'],
  };
  if (mainEntityId) {
    webPageSchema.mainEntity = { '@id': mainEntityId };
  }

  const injections = [];

  if (cleanPath === '/') {
    injections.push(
      `    <link rel="preload" as="image" href="/images/showcase/hero-shivling.jpg" fetchpriority="high" />`
    );
  }

  for (const alt of alternateLinks) {
    injections.push(
      `    <link rel="alternate" hreflang="${escapeAttr(alt.hreflang)}" href="${escapeAttr(alt.href)}" data-seo-alternate="true" />`
    );
  }

  injections.push(
    `    <script id="schema-business" type="application/ld+json">${serializeJsonLd(orgSchema)}</script>`,
    `    <script id="schema-website" type="application/ld+json">${serializeJsonLd(websiteSchema)}</script>`,
    `    <script id="schema-webpage" type="application/ld+json">${serializeJsonLd(webPageSchema)}</script>`
  );

  if (breadcrumbs.length > 0) {
    const bcSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.url.startsWith('http') ? b.url : `${SITE_URL}${b.url}`,
      })),
    };
    injections.push(
      `    <script id="schema-breadcrumbs" type="application/ld+json">${serializeJsonLd(bcSchema)}</script>`
    );
  }

  extraSchemas.forEach((s) => {
    injections.push(
      `    <script id="${escapeAttr(s.id)}" type="application/ld+json">${serializeJsonLd(s.data)}</script>`
    );
  });

  html = html.replace('  </head>', `${injections.join('\n')}\n  </head>`);
  const fallbackContent = bodyHtml || `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>`;
  html = html.replace(
    '<div id="root"></div>',
    wrapRootFallbackHtml(fallbackContent, isRawSection, cleanPath, isDarkBlog, breadcrumbs)
  );
  return html;
}

const HOME_CORE_FAQS = [
  {
    question: 'What is a Narmadeshwar Shivling?',
    answer:
      'A Narmadeshwar Shivling is a self-manifested (Swayambhu) sacred stone naturally formed by the rapid river currents and geological friction of the holy Narmada River. Unlike carved stone idols, each Narmadeshwar Shivling attains its smooth oval shape naturally in the riverbed and is considered naturally consecrated in Sanatan Dharma.',
  },
  {
    question: 'Where does an original Narmadeshwar Shivling come from?',
    answer:
      'Original Narmadeshwar Shivlings come exclusively from the Narmada River basin around Bakawan, Tehsil Barwaha, District Khargone, Madhya Pradesh, India. Bakawan is the historic village near Omkareshwar where hereditary artisan families collect and hand-finish natural Narmada river stones.',
  },
  {
    question: 'How can you identify a natural Narmadeshwar Shivling?',
    answer:
      'A natural Narmadeshwar Shivling is solid cryptocrystalline quartzite river stone that feels cool and heavy in hand. Its natural markings—such as Janeyu (sacred thread band), Tilak, or Surya lines—are deeply embedded inside the stone texture rather than painted or acid-etched on the surface.',
  },
  {
    question: 'What is the importance of a Narmada River Shivling?',
    answer:
      'In Hindu scriptures (Shiva Purana and Skanda Purana), the Narmada River is revered as Shiva-Putri, and every stone from its bed is worshipped as "Narmada Ka Har Kankar, Shiv Shankar." Because Narmadeshwar Shivlings are considered Swayambhu, households can establish them for daily worship with simple devotion without mandatory complex Pran Pratishtha rituals.',
  },
  {
    question: 'How to choose a Narmadeshwar Shivling for a home temple?',
    answer:
      'For a home temple, choose a compact 2-inch to 4-inch natural Narmadeshwar Shivling with smooth texture, balanced proportions, and authentic markings like natural Janeyu or Tilak. Always pair it with a well-fitted Narmada stone Jaladhari so Abhishek water drains cleanly towards the North.',
  },
  {
    question: 'How to choose the correct Narmadeshwar Shivling size?',
    answer:
      'Classical scriptures recommend a Shivling roughly thumb-sized (1.5 to 4 inches in height) for home temples, paired with a 3-inch to 8-inch Jaladhari depending on your mandir shelf width. Larger sizes (6 inches to 1 foot and above) are suited for large altars, ashrams, or public temples.',
  },
  {
    question: 'What is the difference between a Shivling and a Jaladhari?',
    answer:
      'The Shivling is the central sacred cylindrical/oval stone representing Lord Shiva, whereas the Jaladhari (also called Argha or Peetham) is the channeled base platform symbolizing Maa Parvati (Shakti) that holds the Shivling and directs Abhishek water and milk towards the North direction. In an Akhand Shivling, both are sculpted from one unbroken river stone.',
  },
  {
    question: 'How to perform daily Narmadeshwar Shivling puja at home?',
    answer:
      'Place the Shivling so the Jaladhari spout points North (Uttar) while you sit facing East or North. Offer clean fresh water, raw milk, or Ganga jal using a copper or brass kalash while chanting "Om Namah Shivaya", apply pure Chandan paste, offer Bilva patra and white flowers, light a ghee lamp, and conclude with silent prayer.',
  },
  {
    question: 'How should I care for a natural Narmadeshwar Shivling?',
    answer:
      'Rinse gently with clean water after daily Abhishek and pat dry with a soft cotton cloth. Never use soap, detergent, acid, or abrasive scrubbers. Applying a light touch of natural sandalwood paste or pure oil occasionally keeps the stone nourished and naturally lustrous.',
  },
  {
    question: 'Do you offer Free Delivery?',
    answer:
      'Yes, all orders include Free Delivery across India and supported international locations. Each Shivling and Jaladhari is packed securely in a cushioned wooden box.',
  },
];

// 1. Update root dist/index.html with verified homepage schemas
const homeFeaturedListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  numberOfItems: 20,
  itemListElement: PRODUCTS.slice(0, 20).map((p, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: p.name,
    url: `${SITE_URL}/products/${p.id}`,
    image: `${SITE_URL}${p.mainImage}`,
  })),
};

const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_CORE_FAQS.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
};

const homeWaHref = `https://wa.me/${escapeAttr(BUSINESS_CONFIG.whatsappNumber)}?text=${encodeURIComponent(
  'Namaste! Mujhe Original Narmadeshwar Shivling ke baare mein jankari chahiye.'
)}`;

const homeBodyHtml = `
<section class="an-hero">
  <div class="an-hero-in">
    <div class="an-top-strip">
      <div class="an-origin-text">Origin: Village Bakawan, Tehsil Barwaha, Madhya Pradesh · Pin 451113</div>
      <div class="an-owner-line">${escapeHtml(BUSINESS_CONFIG.name)} · Founder: ${escapeHtml(
        BUSINESS_CONFIG.ownerName
      )} · <a href="tel:${escapeAttr(BUSINESS_CONFIG.phoneNumber)}">${escapeHtml(
  BUSINESS_CONFIG.phoneDisplay
)}</a></div>
    </div>
    <p class="an-kicker">हर हर महादेव · बकावां मूल प्रामाणिक संग्रह</p>
    <h1 class="an-h1">Original &amp; Natural Narmadeshwar Shivling from the Narmada River</h1>
    <p class="an-sub">Authentic Natural Narmada River Stone Shivling &amp; Narmadeshwar Shivling with Jaladhari sets, carefully selected by ${escapeHtml(
      BUSINESS_CONFIG.ownerName
    )} in Bakawan, Madhya Pradesh.</p>
    <p class="an-hi">माँ नर्मदा के पावन प्रवाह से प्राप्त बकावां (बकावा) के असली व प्राकृतिक नर्मदेश्वर शिवलिंग, जिन पर प्राकृतिक जनेऊ एवं तिलक रेखाएं सुशोभित हैं। प्रत्येक शिवलिंग का सटीक आकार, ग्राम में वजन और जलाधारी माप स्पष्ट रूप से अंकित है।</p>
    <div class="an-cta-row">
      <a href="${escapeAttr(canonicalHref('/products'))}" class="an-btn-dark">Shop Shivlings →</a>
      <a href="${escapeAttr(homeWaHref)}" class="an-btn-green">WhatsApp Enquiry</a>
    </div>
    <div style="margin:24px auto 0;max-width:560px">
      <img src="/images/showcase/hero-shivling.jpg" alt="Original and Natural Narmadeshwar Shivling with stone Jaladhari from Bakawan, Madhya Pradesh" width="800" height="600" fetchpriority="high" decoding="async" style="width:100%;height:auto;border-radius:16px;display:block" />
    </div>
    <div class="an-trust-grid">
      <div class="an-card"><p class="an-card-t">Natural Narmada River Stone</p><p class="an-card-hi">प्राकृतिक नर्मदा नदी पाषाण</p><p class="an-card-d">Naturally formed river stones sourced directly from the sacred Narmada River</p></div>
      <div class="an-card"><p class="an-card-t">Carefully Selected Products</p><p class="an-card-hi">सावधानीपूर्वक चयनित उत्पाद</p><p class="an-card-d">Individually inspected for natural shape, balanced proportions &amp; markings</p></div>
      <div class="an-card"><p class="an-card-t">Secure Wooden Box Packaging</p><p class="an-card-hi">सुरक्षित काष्ठ बॉक्स पैकेजिंग</p><p class="an-card-d">Multi-layer protective foam &amp; cloth cushioning inside sturdy wooden crates</p></div>
      <div class="an-card"><p class="an-card-t">Free Delivery Across India &amp; Worldwide</p><p class="an-card-hi">भारत एवं विश्वव्यापी निशुल्क डिलीवरी</p><p class="an-card-d">Free Delivery with reliable doorstep dispatch across India &amp; supported global destinations</p></div>
    </div>
  </div>
</section>
<section class="an-sec" style="background:#fff">
  <div class="an-sec-in">
    <h2 class="an-h2">Shop Natural Narmadeshwar Shivling by Category &amp; Size</h2>
    <ul class="an-prod-list">${PRODUCT_SIZE_DEFINITIONS.map(
      (sz) =>
        `<li class="an-prod-item"><a href="${escapeAttr(canonicalHref(`/products?size=${sz.id}`))}">${escapeHtml(sz.name)} (${escapeHtml(sz.sizeRangeLabel)})</a><span>${escapeHtml(sz.description)}</span></li>`
    ).join('')}</ul>
  </div>
</section>
<section class="an-sec">
  <div class="an-sec-in">
    <h2 class="an-h2">Featured Natural Narmadeshwar Shivling Collection</h2>
    <p style="margin-bottom:16px;color:#57534E;font-size:14px">Learn how every <a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}" style="color:#8B6508;font-weight:700">Natural Narmada Shivling</a> is formed in the river currents of Bakawan before selecting your altar piece.</p>
    <ul class="an-prod-list">${PRODUCTS.slice(0, 20)
      .map((p) => {
        const pr = getPricingDetails(p);
        const dims = parseProductDimensions(p);
        return `<li class="an-prod-item"><a href="${escapeAttr(canonicalHref(`/products/${p.id}`))}">${escapeHtml(p.name)}</a><span>Shivling: ${escapeHtml(dims.shivlingDimension)} · Jaladhari: ${escapeHtml(dims.jaladhariDimension)} · ${escapeHtml(p.weight)}</span><br/><strong>₹${pr.sellingPrice}</strong></li>`;
      })
      .join('')}</ul>
    <p style="margin-top:20px"><a href="${escapeAttr(canonicalHref('/products'))}" class="an-btn-dark" style="max-width:340px">Explore all ${PRODUCTS.length} Narmadeshwar Shivlings</a></p>
  </div>
</section>
<section class="an-sec" style="background:#fff">
  <div class="an-sec-in">
    <h2 class="an-h2">Narmadeshwar Shivling from Bakawan, Madhya Pradesh</h2>
    <p style="color:#44403C;font-size:14px;line-height:1.7">Founded by <strong>${escapeHtml(BUSINESS_CONFIG.ownerName)}</strong> in Village Bakawan, Tehsil Barwaha, District Khargone (Madhya Pradesh 451113), our workshop inspects every stone, pairs matching stone or brass Jaladharis, and provides Free Delivery in cushioned wooden boxes. Connect on WhatsApp (${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}) for live stone video previews and personalized order consultation. Associated website by ${escapeHtml(BUSINESS_CONFIG.ownerName)}: <a href="https://sagarnarmadeshwarshivling.in/" rel="noopener noreferrer" style="color:#8B6508;font-weight:700">Sagar Narmadeshwar Shivling</a>.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:16px">
      <div><img src="/images/showcase/bakawan-river.jpg" alt="Sacred Narmada River stone banks near Bakawan, Madhya Pradesh" width="480" height="360" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px" /></div>
      <div><img src="/images/showcase/bakawan-workshop.jpg" alt="Artisan workbench in Bakawan with selected Narmada stone Shivlings and stone Jaladharis" width="480" height="360" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px" /></div>
      <div><img src="/images/showcase/wooden-packaging.jpg" alt="Multi-layer foam cushioning inside reinforced pine wooden shipping box for Narmadeshwar Shivling" width="480" height="360" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px" /></div>
    </div>
  </div>
</section>
<section class="an-sec" style="background:#faf6ee">
  <div class="an-sec-in">
    <h2 class="an-h2">Related Articles &amp; Sacred Knowledge</h2>
    <p style="margin-bottom:14px;color:#57534E;font-size:14px">Published by <a href="${escapeAttr(canonicalHref('/'))}" style="color:#8B6508;font-weight:700">Authentic Narmadeshwar</a> in Bakawan, Madhya Pradesh.</p>
    <ul>
      <li><a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}" style="color:#8B6508;font-weight:700">Original Narmadeshwar Shivling: Complete Guide to Natural Narmada Stone</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog/how-to-identify-original-narmadeshwar-shivling'))}" style="color:#8B6508;font-weight:700">Real Narmadeshwar Shivling: 7 Authenticity Checks</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog/narmadeshwar-shivling-puja-vidhi-at-home'))}" style="color:#8B6508;font-weight:700">Narmadeshwar Shivling Puja Vidhi at Home</a></li>
      <li><a href="${escapeAttr(canonicalHref('/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva'))}" style="color:#8B6508;font-weight:700">नर्मदा नदी का शिवलिंग व बकावां का महत्व (हिंदी गाइड)</a></li>
      <li><a href="${escapeAttr(canonicalHref('/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare'))}" style="color:#8B6508;font-weight:700">असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें? (हिंदी गाइड)</a></li>
      <li><a href="${escapeAttr(canonicalHref('/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai'))}" style="color:#8B6508;font-weight:700">घर के लिए कौन सा नर्मदेश्वर शिवलिंग सही है? (हिंदी गाइड)</a></li>
      <li><a href="${escapeAttr(canonicalHref('/hi/blog/shivling-ki-jaladhari-kis-disha-mein-rakhen'))}" style="color:#8B6508;font-weight:700">शिवलिंग की जलाधारी किस दिशा में रखें? (हिंदी गाइड)</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog'))}" style="color:#8B6508;font-weight:700">All Sacred Guides &amp; Articles</a></li>
    </ul>
  </div>
</section>
<section class="an-sec" style="background:#fff">
  <div class="an-sec-in">
    <h2 class="an-h2">Frequently Asked Questions about Narmadeshwar Shivling</h2>
    ${HOME_CORE_FAQS.map(
      (f) => `<article class="an-faq-item"><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`
    ).join('')}
  </div>
</section>`;

const homeHtml = renderPageHtml({
  title: DEFAULT_SEO.defaultTitle,
  description: DEFAULT_SEO.defaultDescription,
  keywords: DEFAULT_SEO.defaultKeywords,
  canonicalPath: '/',
  ogImage: '/images/showcase/hero-shivling.jpg',
  imageAlt: 'Original and Natural Narmadeshwar Shivling with stone Jaladhari from Bakawan, Madhya Pradesh',
  bodyHtml: homeBodyHtml,
  isRawSection: true,
  extraSchemas: [
    { id: 'schema-faq', data: homeFaqSchema },
    { id: 'schema-itemlist', data: homeFeaturedListSchema },
  ],
});
fs.writeFileSync(indexHtmlPath, homeHtml);

// 2. Define static routes with tailored SEO metadata
const staticPages = [
  {
    route: 'about',
    title: 'About Authentic Narmadeshwar | Bakawan Shivling & Heritage, MP',
    description:
      'Discover the Bakawan Shivling heritage (बकावा शिवलिंग) along the Narmada River in Barwaha, Khargone, MP. Meet founder Keshrilal Patel and explore natural Shivling & Jaladhari sets.',
    keywords: [
      'Bakawan Shivling',
      'बकावा शिवलिंग',
      'बकावां नर्मदेश्वर शिवलिंग',
      'Original Narmadeshwar Shivling',
      'Natural Narmada Shivling',
      'Narmadeshwar Shivling Jaladhari',
      'Keshrilal Patel Authentic Narmadeshwar',
    ],
    canonicalPath: '/about',
    webPageType: 'AboutPage',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'About Narmadeshwar Shivling', url: '/about' },
    ],
    bodyHtml: `<h1>About Authentic Narmadeshwar — Bakawan, Madhya Pradesh</h1><section><h2>Owner &amp; Founder: ${escapeHtml(BUSINESS_CONFIG.ownerName)}</h2><p>${escapeHtml(DEFAULT_SEO.siteName)} is founded and led by ${escapeHtml(BUSINESS_CONFIG.ownerName)} in Village Bakawan, Tehsil Barwaha, District Khargone, Madhya Pradesh (451113), India. Popularly sought as Bakawan Shivling (बकावा शिवलिंग), each natural Narmada River stone Shivling is weighed individually, paired with matching stone or brass Jaladharis, and shipped worldwide in cushioned wooden boxes. Contact: <a href="tel:${escapeAttr(BUSINESS_CONFIG.phoneNumber)}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> | <a href="https://wa.me/${escapeAttr(BUSINESS_CONFIG.whatsappNumber)}">WhatsApp</a>.</p></section><section><h2>Explore Natural Narmadeshwar Shivling Categories &amp; Sizes</h2><ul><li><a href="${escapeAttr(canonicalHref('/products?category=shivling-jaladhari'))}">Shivling with Stone Jaladhari</a></li><li><a href="${escapeAttr(canonicalHref('/products?category=akhand-shivling'))}">Akhand Narmadeshwar Shivling</a></li><li><a href="${escapeAttr(canonicalHref('/products?category=brass-puja-sets'))}">Brass Jaladhari &amp; Puja Sets</a></li><li><a href="${escapeAttr(canonicalHref('/products?category=nandi-murti'))}">Nandi Ji &amp; Stone Murtis</a></li><li><a href="${escapeAttr(canonicalHref('/products/product-1'))}">1.5 Inch Shivling with 3 Inch Jaladhari (#1)</a></li><li><a href="${escapeAttr(canonicalHref('/products/product-3'))}">2 Inch Shivling with 4 Inch Jaladhari (#3)</a></li><li><a href="${escapeAttr(canonicalHref('/products/product-6'))}">4 Inch Akhand Shivling (#6)</a></li><li><a href="${escapeAttr(canonicalHref('/products/product-13'))}">4 Inch Shivling with 8 Inch Jaladhari (#13)</a></li><li><a href="${escapeAttr(canonicalHref('/products/product-35'))}">3 Inch Shivling Set with Brass Jaladhari (#35)</a></li><li><a href="${escapeAttr(canonicalHref('/products'))}">Browse All ${PRODUCTS.length} Natural Narmadeshwar Shivlings</a></li></ul></section><section><h2>Related Articles &amp; Hindi Guides</h2><ul><li><a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}">Original Narmadeshwar Shivling: Complete Guide to Natural Narmada Stone</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva'))}">नर्मदा नदी का शिवलिंग व बकावां का महत्व (हिंदी गाइड)</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare'))}">असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें?</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai'))}">घर के लिए कौन सा नर्मदेश्वर शिवलिंग सही है?</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/shivling-ki-jaladhari-kis-disha-mein-rakhen'))}">शिवलिंग की जलाधारी किस दिशा में रखें?</a></li><li><a href="${escapeAttr(canonicalHref('/blog/narmada-river-shivling-bakawan-history'))}">Narmadeshwar Shivling from Bakawan Heritage &amp; History</a></li></ul></section>`,
  },
  {
    route: 'products',
    title: 'Original Narmadeshwar Shivling & Jaladhari Collection | Authentic Narmadeshwar',
    description:
      'Browse 38 natural Narmadeshwar Shivlings, Narmadeshwar Shivling Jaladhari sets, Akhand Shivlings and Nandi Ji from Bakawan, MP (बकावा शिवलिंग) with exact dimensions & weights.',
    keywords: [
      'Original Narmadeshwar Shivling',
      'Natural Narmadeshwar Shivling',
      'Narmadeshwar Shivling with Jaladhari',
      'Akhand Narmadeshwar Shivling',
      'Bakawan Shivling',
      'बकावा शिवलिंग',
      'Narmada River Stone Shivling Collection',
    ],
    canonicalPath: '/products',
    webPageType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Products Collection', url: '/products' },
    ],
    extraSchemas: [
      {
        id: 'schema-itemlist',
        data: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          numberOfItems: PRODUCTS.length,
          itemListElement: PRODUCTS.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.name,
            url: `${SITE_URL}/products/${p.id}`,
            image: `${SITE_URL}${p.mainImage}`,
          })),
        },
      },
    ],
    bodyHtml: `<h1>Original Narmadeshwar Shivling &amp; Jaladhari Collection (${PRODUCTS.length} Natural Pieces)</h1><p>Direct from the Narmada River, Bakawan, Barwaha, Madhya Pradesh. Free Delivery.</p><ul>${PRODUCTS.map((p) => {
      const pr = getPricingDetails(p);
      const dims = parseProductDimensions(p);
      return `<li><a href="${escapeAttr(canonicalHref(`/products/${p.id}`))}">${escapeHtml(p.name)}</a> — Shivling: ${escapeHtml(dims.shivlingDimension)} · Jaladhari: ${escapeHtml(dims.jaladhariDimension)} · ${escapeHtml(p.weight)} — ₹${pr.sellingPrice} (Free Delivery)</li>`;
    }).join('')}</ul><h2>Related Articles</h2><ul><li><a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}">Original Narmadeshwar Shivling: Complete Guide</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/asli-narmadeshwar-shivling-ki-pahchan-kaise-kare'))}">असली नर्मदेश्वर शिवलिंग की पहचान कैसे करें?</a></li><li><a href="${escapeAttr(canonicalHref('/hi/blog/ghar-ke-liye-kaun-sa-narmadeshwar-shivling-sahi-hai'))}">घर के लिए कौन सा नर्मदेश्वर शिवलिंग सही है?</a></li></ul>`,
  },
  {
    route: 'product',
    title: 'Narmadeshwar Shivling Collection | Prices & Sizes | Authentic Narmadeshwar',
    description:
      'Explore all 38 natural Narmadeshwar Shivlings, Jaladhari bases, Akhand Shivlings and Nandi Ji statues from Bakawan, Madhya Pradesh.',
    canonicalPath: '/products',
    webPageType: 'CollectionPage',
    noindex: true,
  },
  {
    route: 'blog',
    title: 'Sacred Knowledge & Puja Guides | Narmadeshwar Shivling Blog',
    description:
      'Explore authentic guides on Narmadeshwar Shivling identification, daily puja vidhi, Jaladhari placement, Vastu rules, size guide, and Bakawan heritage.',
    keywords: [
      'Narmadeshwar Shivling Blog',
      'Natural Narmada Stone Guides',
      'Original Narmadeshwar Shivling Identification',
      'Narmadeshwar Shivling Puja Vidhi',
      'Bakawan Narmadeshwar Heritage',
    ],
    canonicalPath: '/blog',
    webPageType: 'CollectionPage',
    isRawSection: true,
    isDarkBlog: true,
    alternateLinks: [
      { hreflang: 'en', href: `${SITE_URL}/blog` },
      { hreflang: 'hi', href: `${SITE_URL}/hi/blog` },
      { hreflang: 'x-default', href: `${SITE_URL}/blog` },
    ],
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Sacred Guides & Blog', url: '/blog' },
    ],
    extraSchemas: [
      {
        id: 'schema-itemlist',
        data: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          numberOfItems: BLOG_POSTS.length,
          itemListElement: BLOG_POSTS.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.title,
            url: `${SITE_URL}${p.canonicalUrlPath || `/blog/${p.slug}`}`,
            image: `${SITE_URL}${p.featuredImage}`,
          })),
        },
      },
    ],
    bodyHtml: `<section class="an-blog-hero"><p style="color:#C5A059;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.15em">Authentic Bakawan Heritage</p><h1>Sacred Narmadeshwar Shivling Guides &amp; Knowledge</h1><p>In-depth guides from Bakawan, Madhya Pradesh covering natural Narmada River stones, authenticity checks, sizing, Jaladhari pairing, and daily care.</p></section><div class="an-blog-wrap-wide"><div class="an-blog-grid">${BLOG_POSTS.map((p) => {
      const href = canonicalHref(p.canonicalUrlPath || `/blog/${p.slug}`);
      return `<article class="an-blog-item"><p style="color:#C5A059;font-size:11px;font-weight:700;margin:0">${escapeHtml(p.category)} · ${escapeHtml(p.readingTime)}</p><h2><a href="${escapeAttr(href)}">${escapeHtml(p.title)}</a></h2><p style="color:#D6D1C7;font-size:13px;line-height:1.6">${escapeHtml(p.excerpt)}</p><p style="margin-top:12px"><a href="${escapeAttr(href)}">Read Article →</a></p></article>`;
    }).join('')}</div><p style="margin-top:28px"><a href="${escapeAttr(canonicalHref('/products'))}" class="an-blog-btn">Explore Natural Narmadeshwar Shivlings</a></p></div>`,
  },
  {
    route: 'hi/blog',
    title: 'नर्मदेश्वर शिवलिंग ज्ञान एवं पूजा मार्गदर्शिका | हिंदी लेख',
    description:
      'नर्मदेश्वर शिवलिंग की पहचान, घर के मंदिर हेतु सही आकार, नित्य पूजा विधि, जलाधारी नियम और बकावां (मध्य प्रदेश) की परंपरा की संपूर्ण जानकारी हिंदी में पढ़ें।',
    keywords: [
      'असली नर्मदेश्वर शिवलिंग',
      'प्राकृतिक नर्मदेश्वर शिवलिंग',
      'नर्मदा नदी का शिवलिंग',
      'बकावां शिवलिंग',
      'बकावा शिवलिंग',
      'नर्मदेश्वर शिवलिंग पूजा विधि',
    ],
    canonicalPath: '/hi/blog',
    webPageType: 'CollectionPage',
    isRawSection: true,
    isDarkBlog: true,
    locale: 'hi_IN',
    lang: 'hi',
    alternateLinks: [
      { hreflang: 'en', href: `${SITE_URL}/blog` },
      { hreflang: 'hi', href: `${SITE_URL}/hi/blog` },
      { hreflang: 'x-default', href: `${SITE_URL}/blog` },
    ],
    breadcrumbs: [
      { name: 'मुख्य पृष्ठ', url: '/' },
      { name: 'धार्मिक ज्ञान व लेख', url: '/hi/blog' },
    ],
    extraSchemas: [
      {
        id: 'schema-itemlist',
        data: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          numberOfItems: BLOG_POSTS.length,
          itemListElement: BLOG_POSTS.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.title,
            url: `${SITE_URL}${p.canonicalUrlPath || `/blog/${p.slug}`}`,
            image: `${SITE_URL}${p.featuredImage}`,
          })),
        },
      },
    ],
    bodyHtml: `<section class="an-blog-hero"><p style="color:#C5A059;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.15em">बकावां, मध्य प्रदेश</p><h1>नर्मदेश्वर शिवलिंग ज्ञान व धार्मिक मार्गदर्शिका</h1><p>प्राकृतिक नर्मदा पाषाण शिवलिंग की पहचान, दैनिक अभिषेक, आकार चयन और पूजा विधि से जुड़े प्रामाणिक लेख।</p></section><div class="an-blog-wrap-wide"><div class="an-blog-grid">${[...BLOG_POSTS].sort((a, b) => (a.language === 'hi' ? -1 : 1) - (b.language === 'hi' ? -1 : 1)).map((p) => {
      const href = canonicalHref(p.canonicalUrlPath || `/blog/${p.slug}`);
      return `<article class="an-blog-item"><p style="color:#C5A059;font-size:11px;font-weight:700;margin:0">${escapeHtml(p.categoryHindi || p.category)} · ${escapeHtml(p.readingTime)}</p><h2><a href="${escapeAttr(href)}">${escapeHtml(p.titleHindi || p.title)}</a></h2><p style="color:#D6D1C7;font-size:13px;line-height:1.6">${escapeHtml(p.excerptHindi || p.excerpt)}</p><p style="margin-top:12px"><a href="${escapeAttr(href)}">पूरा लेख पढ़ें →</a></p></article>`;
    }).join('')}</div></div>`,
  },
  {
    route: 'faq',
    title: 'Frequently Asked Questions (FAQ) | Authentic Narmadeshwar Shivling',
    description:
      'Answers on natural Narmadeshwar Shivling identification, Bakawan origin, home temple sizing, Jaladhari placement, wooden crate packing, and Free Delivery.',
    keywords: [
      'Narmadeshwar Shivling FAQ',
      'Real Narmadeshwar Shivling Identification',
      'Narmadeshwar Shivling with Jaladhari Placement',
      'Original Narmada River Stone Shivling Care',
    ],
    canonicalPath: '/faq',
    webPageType: 'FAQPage',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Frequently Asked Questions (FAQ)', url: '/faq' },
    ],
    extraSchemas: [{ id: 'schema-faq', data: homeFaqSchema }],
    bodyHtml: `<h1>Frequently Asked Questions — Authentic Narmadeshwar Shivling</h1>${HOME_CORE_FAQS.map(
      (f) => `<section><h2>${escapeHtml(f.question)}</h2><p>${escapeHtml(f.answer)}</p></section>`
    ).join('')}<h2>Related Articles</h2><ul><li><a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}">Original Narmadeshwar Shivling: Complete Guide</a></li><li><a href="${escapeAttr(canonicalHref('/blog/how-to-identify-original-narmadeshwar-shivling'))}">Real Narmadeshwar Shivling: 7 Authenticity Checks</a></li><li><a href="${escapeAttr(canonicalHref('/products'))}">Explore Shivling Collection</a></li></ul>`,
  },
  {
    route: 'contact',
    title: 'Contact Us | Authentic Narmadeshwar — Bakawan, Madhya Pradesh',
    description: `Contact Authentic Narmadeshwar in Bakawan, Barwaha, Madhya Pradesh. Call or WhatsApp ${BUSINESS_CONFIG.phoneDisplay} for Natural Narmadeshwar Shivling enquiries and worldwide delivery.`,
    keywords: [
      'Authentic Narmadeshwar Contact',
      'Keshrilal Patel Bakawan',
      'Narmadeshwar Shivling Bakawan Address',
      'Bakawan Madhya Pradesh 451113',
    ],
    canonicalPath: '/contact',
    webPageType: 'ContactPage',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Contact Us', url: '/contact' },
    ],
  },
  {
    route: 'enquiry',
    title: 'Enquiry & Custom Order Form | Authentic Narmadeshwar',
    description:
      'Submit an enquiry for Natural Narmadeshwar Shivlings, Jaladhari bases and custom sizes from Bakawan, Madhya Pradesh. Direct WhatsApp assistance and worldwide delivery.',
    keywords: [
      'Narmadeshwar Shivling Custom Size Enquiry',
      'Temple Narmada Shivling Order Bakawan',
      'Authentic Narmadeshwar WhatsApp Enquiry',
    ],
    canonicalPath: '/enquiry',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Enquiry Form', url: '/enquiry' },
    ],
  },
  {
    route: 'shipping-policy',
    title: 'Free Delivery & Shipping Policy | Authentic Narmadeshwar',
    description:
      'Free Delivery and Shipping Policy for Authentic Narmadeshwar. Free Delivery across India & supported worldwide locations, wooden box packaging, transit details, and Cash on Delivery terms.',
    keywords: [
      'Authentic Narmadeshwar Shipping Policy',
      'Narmadeshwar Shivling Wooden Box Packaging',
      'Worldwide Narmada Shivling Delivery',
    ],
    canonicalPath: '/shipping-policy',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Shipping Policy', url: '/shipping-policy' },
    ],
  },
  {
    route: 'return-policy',
    title: 'Return & Replacement Policy | Authentic Narmadeshwar',
    description:
      'Official Return and Transit-Damage Replacement Policy for natural Narmadeshwar Shivling orders from Authentic Narmadeshwar, Bakawan, Madhya Pradesh.',
    keywords: [
      'Authentic Narmadeshwar Return Policy',
      'Transit Damage Replacement Narmadeshwar Shivling',
    ],
    canonicalPath: '/return-policy',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Return Policy', url: '/return-policy' },
    ],
  },
  {
    route: 'cancellation-policy',
    title: 'Cancellation Policy | Authentic Narmadeshwar',
    description:
      'Official Order Cancellation guidelines for WhatsApp-confirmed orders from Authentic Narmadeshwar, Bakawan, Madhya Pradesh.',
    keywords: ['Authentic Narmadeshwar Cancellation Policy', 'WhatsApp Order Cancellation Terms'],
    canonicalPath: '/cancellation-policy',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Cancellation Policy', url: '/cancellation-policy' },
    ],
  },
  {
    route: 'privacy-policy',
    title: 'Privacy Policy | Authentic Narmadeshwar',
    description:
      'Privacy Policy for Authentic Narmadeshwar. How customer enquiry details are collected and used strictly for support and order communication.',
    keywords: ['Authentic Narmadeshwar Privacy Policy'],
    canonicalPath: '/privacy-policy',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Privacy Policy', url: '/privacy-policy' },
    ],
  },
  {
    route: 'terms-and-conditions',
    title: 'Terms & Conditions | Authentic Narmadeshwar',
    description:
      'Terms and Conditions covering website usage, natural stone variations in Narmadeshwar Shivlings, and customer enquiry guidelines.',
    keywords: ['Authentic Narmadeshwar Terms and Conditions', 'Natural Stone Variation Notice'],
    canonicalPath: '/terms-and-conditions',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Terms & Conditions', url: '/terms-and-conditions' },
    ],
  },
  {
    route: 'disclaimer',
    title: 'Disclaimer (अस्वीकरण) | Authentic Narmadeshwar',
    description:
      'Natural River Stone variation notice and traditional devotional disclaimer for Authentic Narmadeshwar, Bakawan, Madhya Pradesh.',
    keywords: ['Authentic Narmadeshwar Disclaimer', 'Natural Narmada Stone Variation Disclosure'],
    canonicalPath: '/disclaimer',
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Disclaimer', url: '/disclaimer' },
    ],
  },
  {
    route: 'track-order',
    title: 'Narmadeshwar Shivling Collection | Authentic Narmadeshwar',
    description: 'Browse our collection of authentic Narmadeshwar Shivlings from Bakawan, Madhya Pradesh.',
    canonicalPath: '/products',
    noindex: true,
  },
  {
    route: 'login',
    title: 'Narmadeshwar Shivling Collection | Authentic Narmadeshwar',
    description: 'Browse our collection of authentic Narmadeshwar Shivlings from Bakawan, Madhya Pradesh.',
    canonicalPath: '/products',
    noindex: true,
  },
  {
    route: 'signup',
    title: 'Narmadeshwar Shivling Collection | Authentic Narmadeshwar',
    description: 'Browse our collection of authentic Narmadeshwar Shivlings from Bakawan, Madhya Pradesh.',
    canonicalPath: '/products',
    noindex: true,
  },
  {
    route: 'my-orders',
    title: 'Narmadeshwar Shivling Collection | Authentic Narmadeshwar',
    description: 'Browse our collection of authentic Narmadeshwar Shivlings from Bakawan, Madhya Pradesh.',
    canonicalPath: '/products',
    noindex: true,
  },
  {
    route: 'cart',
    title: 'Shopping Cart | Authentic Narmadeshwar',
    description: 'Review your selected Natural Narmadeshwar Shivlings in your shopping cart before checkout or WhatsApp ordering.',
    canonicalPath: '/cart',
    noindex: true,
  },
  {
    route: 'checkout',
    title: 'Checkout via WhatsApp | Authentic Narmadeshwar',
    description: 'Enter your delivery details to prepare and send your Natural Narmadeshwar Shivling order via WhatsApp.',
    canonicalPath: '/checkout',
    noindex: true,
  },
  {
    route: 'customer-reviews',
    title: 'Real Customer Reviews & Videos | Authentic Narmadeshwar',
    description:
      'Watch genuine devotee video reviews, unboxing photos, and written experiences for Authentic Narmadeshwar Shivlings from Bakawan, Madhya Pradesh.',
    keywords: [
      'Authentic Narmadeshwar Reviews',
      'Narmadeshwar Shivling Customer Photos & Videos',
      'Bakawan Shivling Devotee Testimonials',
    ],
    canonicalPath: '/customer-reviews',
    webPageType: 'CollectionPage',
    isRawSection: true,
    isDarkBlog: true,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Customer Reviews & Videos', url: '/customer-reviews' },
    ],
    bodyHtml: `<section class="an-blog-hero"><p style="color:#C5A059;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.15em">Verified Devotee Proof · Bakawan, MP</p><h1>Real Customer Reviews &amp; Videos</h1><p>Verified unboxing videos, temple installation photos, and genuine feedback shared with permission by Authentic Narmadeshwar devotees.</p><p style="margin-top:20px"><a href="${escapeAttr(canonicalHref('/products'))}" class="an-blog-btn">Browse Narmadeshwar Shivlings</a></p></section>`,
  },
  {
    route: 'admin',
    title: 'Customer Reviews Admin | Authentic Narmadeshwar',
    description: 'Private admin management dashboard for Authentic Narmadeshwar customer reviews.',
    canonicalPath: '/admin',
    noindex: true,
  },
  {
    route: 'order-confirmed',
    title: 'Order Reference | Authentic Narmadeshwar',
    description: 'Order summary and WhatsApp confirmation reference for Authentic Narmadeshwar, Bakawan, Madhya Pradesh.',
    canonicalPath: '/order-confirmed',
    noindex: true,
  },
];

let createdCount = 0;

function writeRouteFallback(routePath, html) {
  const targetDir = path.join(distDir, routePath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  createdCount++;
}

for (const page of staticPages) {
  writeRouteFallback(page.route, renderPageHtml(page));
}

// 3. Canonical Product Pages (all 38 actual products) + Legacy Aliases (canonical -> real product, noindex)
function buildProductHtml(product, isAlias = false) {
  const isProduct11 = product.id === 'product-11';
  const itemNum = product.id.replace('product-', '');
  const pieceLabel = `#${itemNum}`;
  const pricing = getPricingDetails(product);
  const isInStock = pricing.inStock && (pricing.stock === undefined || pricing.stock > 0);
  const productType = product.name.toLowerCase().includes('nandi')
    ? 'Natural Stone Nandi Ji'
    : product.name.toLowerCase().includes('murti')
    ? 'Narmada Stone Murti'
    : 'Natural Narmadeshwar Shivling';

  const dims = parseProductDimensions(product);
  const title = isProduct11
    ? '4 Inch Akhand Narmadeshwar Shivling | Natural Narmada Stone'
    : product.seoTitle || `${product.name} (${pieceLabel}, ${product.weight}) | Authentic Narmadeshwar`;
  const description = isProduct11
    ? 'Buy 4 Inch Akhand Narmadeshwar Shivling, a 2 kg natural Narmada River stone Shivling from Bakawan, Madhya Pradesh. Single-piece integrated stone design from Authentic Narmadeshwar.'
    : product.seoDescription ||
      (dims.jaladhariDimension.startsWith('Not Included')
        ? `Natural Narmada Stone ${product.name} (${pieceLabel}): Size ${dims.shivlingDimension}, Weight ${product.weight}, ₹${pricing.sellingPrice}. Handcrafted in Bakawan, MP.`
        : dims.jaladhariDimension.includes('Akhand')
        ? `Original Bakawan Shivling ${pieceLabel}: ${dims.shivlingDimension} with single-piece stone Jaladhari, ${product.weight}, ₹${pricing.sellingPrice}. Natural Narmada stone.`
        : `Original Bakawan Shivling ${pieceLabel}: ${dims.shivlingDimension}, Jaladhari: ${dims.jaladhariDimension}, Weight ${product.weight}, ₹${pricing.sellingPrice}. Natural Narmada stone.`);
  const imageAlt = isProduct11
    ? '4 Inch Akhand Narmadeshwar Shivling made from natural Narmada River stone from Bakawan, Madhya Pradesh.'
    : product.imageAlt ||
      `${product.name} (${pieceLabel}) - ${productType} (Shivling: ${dims.shivlingDimension}; Jaladhari: ${dims.jaladhariDimension}; Weight: ${product.weight}) from Bakawan, MP`;
  const canonicalUrl = `${SITE_URL}/products/${product.id}`;
  const rawImages = [product.mainImage, ...(product.galleryImages || [])].filter(Boolean);
  const uniqueImages = Array.from(
    new Set(rawImages.map((img) => (img.startsWith('http') ? img : `${SITE_URL}${img}`)))
  );

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${canonicalUrl}#product`,
    name: isProduct11
      ? '4 Inch Akhand Narmadeshwar Shivling – Natural Narmada Stone'
      : product.h1Title || `${product.name} (${pieceLabel})`,
    image: uniqueImages.length > 1 ? uniqueImages : uniqueImages[0],
    description,
    sku: product.id.toUpperCase(),
    mpn: product.id,
    material: 'Natural Narmada River Stone',
    countryOfOrigin: { '@type': 'Country', name: 'India' },
    brand: { '@type': 'Brand', name: DEFAULT_SEO.siteName },
    category: product.category || 'Natural Narmadeshwar Shivling',
    size: product.size,
    weight: buildWeightSchema(product.weight),
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Origin',
        value: 'Narmada River, Bakawan, Tehsil Barwaha, District Khargone, Madhya Pradesh, India',
      },
      {
        '@type': 'PropertyValue',
        name: 'Shivling Dimensions',
        value: dims.shivlingDimension,
      },
      {
        '@type': 'PropertyValue',
        name: 'Jaladhari Dimensions',
        value: dims.jaladhariDimension,
      },
      {
        '@type': 'PropertyValue',
        name: 'Measured Weight',
        value: product.weight,
      },
    ],
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: pricing.sellingPrice,
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: isInStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: {
        '@id': `${SITE_URL}/#organization`,
        '@type': 'Organization',
        name: DEFAULT_SEO.siteName,
      },
    },
  };

  const recommendedGuideHtml =
    productType === 'Natural Narmadeshwar Shivling' && product.recommendedBlogSlug
      ? `<p>Helpful reading: <a href="${escapeAttr(
          canonicalHref(`/blog/${product.recommendedBlogSlug}`)
        )}">${escapeHtml(
          product.recommendedBlogTitle || 'Natural Narmadeshwar Shivling Guide'
        )}</a> or read our <a href="${escapeAttr(
          canonicalHref('/blog/what-is-narmadeshwar-shivling')
        )}">Original Narmadeshwar Shivling Guide</a> at <a href="${escapeAttr(
          canonicalHref('/')
        )}">Authentic Narmadeshwar</a>.</p>`
      : productType === 'Natural Narmadeshwar Shivling'
      ? `<p>Explore how every <a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}">Original Narmadeshwar Shivling</a> is naturally formed in the Narmada River at Bakawan, or browse the complete catalog at <a href="${escapeAttr(canonicalHref('/'))}">Authentic Narmadeshwar</a>.</p>`
      : `<p>Learn more about natural Narmada River stone heritage from Bakawan at <a href="${escapeAttr(canonicalHref('/'))}">Authentic Narmadeshwar</a>.</p>`;

  const headingHtml = isProduct11
    ? `<h1>${escapeHtml(product.name)}</h1>`
    : `<h1>${escapeHtml(product.h1Title || `${product.name} (${pieceLabel})`)}</h1>`;
  const productImgHtml = `<p><img src="${escapeAttr(product.mainImage)}" alt="${escapeAttr(
    imageAlt
  )}" width="600" height="600" decoding="async" style="max-width:420px;width:100%;height:auto;border-radius:14px" /></p>`;

  const recommendedLi =
    product.recommendedBlogSlug &&
    ![
      'what-is-narmadeshwar-shivling',
      'how-to-identify-original-narmadeshwar-shivling',
      'narmadeshwar-shivling-size-for-home',
      'narmadeshwar-shivling-puja-vidhi-at-home',
    ].includes(product.recommendedBlogSlug)
      ? `<li><a href="${escapeAttr(canonicalHref(`/blog/${product.recommendedBlogSlug}`))}">${escapeHtml(
          product.recommendedBlogTitle || 'Natural Narmadeshwar Shivling Guide'
        )}</a></li>`
      : '';

  const productKeywords = [
    ...(isProduct11
      ? [
          'Akhand Narmadeshwar Shivling',
          'Natural Narmada Stone Shivling',
          '4 Inch Akhand Shivling',
          'Bakawan Madhya Pradesh',
        ]
      : []),
    product.h1Title || product.name,
    product.name,
    `${product.name} ${pieceLabel}`,
    product.nameHindi,
    product.markingType,
    'Original Narmadeshwar Shivling',
    'Natural Narmada Shivling',
    'Bakawan Shivling',
    'बकावा शिवलिंग',
    'Narmadeshwar Shivling Jaladhari',
    'Narmadeshwar Shivling',
    'Shivling with Jaladhari',
    'Narmada stone Shivling',
    'Akhand Shivling',
    'Shivling for home temple',
    'Narmadeshwar Shivling price',
    'शिवलिंग',
    'नर्मदेश्वर शिवलिंग',
    'नर्मदा शिवलिंग',
  ];

  const productBodyHtml = `
<article>
  ${headingHtml}
  ${productImgHtml}
  <p>${escapeHtml(product.shortDescription || description)}</p>
  <p>${escapeHtml(product.fullDescription || '')}</p>
  <ul>
    <li>Piece ID: ${escapeHtml(pieceLabel)} (${escapeHtml(product.id.toUpperCase())})</li>
    <li>Price: ₹${pricing.sellingPrice}</li>
    <li>Shivling Size: ${escapeHtml(dims.shivlingDimension)}</li>
    <li>Jaladhari Dimensions: ${escapeHtml(dims.jaladhariDimension)}</li>
    <li>Measured Weight: ${escapeHtml(product.weight)}</li>
    <li>Material: Natural Narmada River Stone (${escapeHtml(product.markingType)})</li>
    <li>Packaging: Cushioned Wooden Box with Protective Foam &amp; Cloth</li>
    <li>Delivery: Free Delivery (Across India &amp; Worldwide)</li>
    <li>Origin: Narmada River, Bakawan, Barwaha, Madhya Pradesh (451113), India</li>
    <li>Availability: ${isInStock ? 'In Stock' : 'Out of Stock'}</li>
  </ul>
  <p><strong>Natural Stone Variation Disclosure:</strong> Every Narmadeshwar Shivling is naturally formed in the Narmada River. Each stone has its own unique shape, colour tone, natural markings, and texture — no two natural pieces are identical.</p>
  ${recommendedGuideHtml}
  <p>Order or inquire on WhatsApp with ${escapeHtml(BUSINESS_CONFIG.ownerName)}: <a href="https://wa.me/${escapeAttr(BUSINESS_CONFIG.whatsappNumber)}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a></p>
  <section>
    <h2>Related Articles for Natural Narmadeshwar Shivling</h2>
    <ul>
      ${recommendedLi}
      <li><a href="${escapeAttr(canonicalHref('/blog/what-is-narmadeshwar-shivling'))}">Original Narmadeshwar Shivling: Complete Guide to Natural Narmada Stone</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog/how-to-identify-original-narmadeshwar-shivling'))}">How to Identify an Original Narmadeshwar Shivling? 7 Important Things to Check</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog/narmadeshwar-shivling-size-for-home'))}">Narmadeshwar Shivling from Bakawan Sizes &amp; Selection Guide</a></li>
      <li><a href="${escapeAttr(canonicalHref('/blog/narmadeshwar-shivling-puja-vidhi-at-home'))}">Daily Narmadeshwar Shivling Puja Vidhi at Home</a></li>
      <li><a href="${escapeAttr(canonicalHref('/hi/blog/narmada-nadi-ka-shivling-bakawan-mahatva'))}">नर्मदा नदी का शिवलिंग व बकावां का महत्व (हिंदी गाइड)</a></li>
      <li><a href="${escapeAttr(canonicalHref('/products'))}">View All ${PRODUCTS.length} Natural Narmadeshwar Shivlings</a></li>
    </ul>
  </section>
</article>`;

  return renderPageHtml({
    title,
    description,
    keywords: productKeywords,
    canonicalPath: `/products/${product.id}`,
    ogImage: product.mainImage,
    imageAlt,
    ogType: 'website',
    webPageType: 'ItemPage',
    mainEntityId: `${canonicalUrl}#product`,
    noindex: isAlias,
    bodyHtml: productBodyHtml,
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Products Collection', url: '/products' },
      { name: `${product.name} (${pieceLabel})`, url: `/products/${product.id}` },
    ],
    extraSchemas: [{ id: 'schema-product', data: productSchema }],
  });
}

PRODUCTS.forEach((product, idx) => {
  const canonicalHtml = buildProductHtml(product, false);
  writeRouteFallback(`products/${product.id}`, canonicalHtml);

  const aliasHtml = buildProductHtml(product, true);
  writeRouteFallback(`product/${product.id}`, aliasHtml);
  writeRouteFallback(`products/${idx + 1}`, aliasHtml);
});

// Handle skipped numeric legacy aliases (product-30, product-38) as noindex canonicalized fallbacks matching ProductContext
[30, 38].forEach((skippedNum) => {
  const fallbackProd = PRODUCTS[skippedNum - 1];
  if (fallbackProd) {
    const aliasHtml = buildProductHtml(fallbackProd, true);
    writeRouteFallback(`products/product-${skippedNum}`, aliasHtml);
    writeRouteFallback(`product/product-${skippedNum}`, aliasHtml);
  }
});

// 4. Blog Article Pages (English & Hindi)
for (const post of BLOG_POSTS) {
  const isHindi = post.language === 'hi';
  const canonicalPath = post.canonicalUrlPath || `/blog/${post.slug}`;
  const routePath = canonicalPath.replace(/^\/+/, '');
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;

  const alternateLinks = post.alternateUrlPath
    ? [
        { hreflang: isHindi ? 'en' : 'hi', href: `${SITE_URL}${post.alternateUrlPath}` },
        { hreflang: isHindi ? 'hi' : 'en', href: canonicalUrl },
        {
          hreflang: 'x-default',
          href: isHindi ? `${SITE_URL}${post.alternateUrlPath}` : canonicalUrl,
        },
      ]
    : [];

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': ['Article', 'BlogPosting'],
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    headline: post.title,
    description: post.metaDescription,
    image: `${SITE_URL}${post.featuredImage}`,
    datePublished: post.publishDate,
    dateModified: post.modifiedDate || post.publishDate,
    author: {
      '@type': 'Person',
      name: BUSINESS_CONFIG.ownerName,
      jobTitle: BUSINESS_CONFIG.ownerRole || 'Founder & Owner',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      url: `${SITE_URL}/about`,
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
      '@type': 'Organization',
      name: DEFAULT_SEO.siteName,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/aistudio/Authentic_Narmadeshwar_Shivling_Emblem_db3ef52f.png`,
        width: 1536,
        height: 1024,
      },
    },
    inLanguage: isHindi ? 'hi-IN' : 'en-IN',
  };

  const extraSchemas = [{ id: 'schema-article', data: articleSchema }];
  if (post.faqs && post.faqs.length > 0) {
    extraSchemas.push({
      id: 'schema-faq',
      data: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((f) => ({
          '@type': 'Question',
          name: isHindi && f.questionHindi ? f.questionHindi : f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: isHindi && f.answerHindi ? f.answerHindi : f.answer,
          },
        })),
      },
    });
  }

  const tocItems = [
    ...(post.contentSections || []).map((sec, idx) => ({
      id: `section-${idx + 1}`,
      label: sec.heading,
    })),
    ...(post.faqs && post.faqs.length > 0 ? [{ id: 'faq', label: 'Frequently Asked Questions' }] : []),
    ...(post.conclusion ? [{ id: 'conclusion', label: 'Conclusion & Guidance' }] : []),
  ];

  const tocHtml = tocItems.length
    ? `<nav class="an-blog-toc" aria-label="Table of Contents"><strong style="color:#C5A059;font-size:12px;text-transform:uppercase;letter-spacing:.1em">Table of Contents</strong><ol>${tocItems
        .map((t) => `<li><a href="#${escapeAttr(t.id)}">${escapeHtml(t.label)}</a></li>`)
        .join('')}</ol></nav>`
    : '';

  const blogSectionsHtml = (post.contentSections || [])
    .map((sec, idx) => {
      const bulletsHtml =
        sec.bullets && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${formatMarkdownInlineHtml(b)}</li>`).join('')}</ul>`
          : '';
      const calloutHtml = sec.callout
        ? `<div class="an-blog-card"><em>${formatMarkdownInlineHtml(sec.callout)}</em></div>`
        : '';
      const subHtml =
        sec.subheadings && sec.subheadings.length > 0
          ? sec.subheadings
              .map(
                (s) =>
                  `<h3>${escapeHtml(s.title)}</h3>${formatMarkdownParagraphsHtml(s.body)}${
                    s.bullets && s.bullets.length > 0
                      ? `<ul>${s.bullets.map((b) => `<li>${formatMarkdownInlineHtml(b)}</li>`).join('')}</ul>`
                      : ''
                  }`
              )
              .join('')
          : '';
      return `<section id="section-${idx + 1}"><h2 style="margin-top:28px">${escapeHtml(
        sec.heading
      )}</h2>${formatMarkdownParagraphsHtml(sec.body)}${calloutHtml}${bulletsHtml}${subHtml}</section>`;
    })
    .join('');

  const blogFaqHtml =
    post.faqs && post.faqs.length > 0
      ? `<section id="faq"><h2>Frequently Asked Questions</h2>${post.faqs
          .map(
            (f) =>
              `<div class="an-blog-card"><h3>${escapeHtml(
                isHindi && f.questionHindi ? f.questionHindi : f.question
              )}</h3><p>${escapeHtml(isHindi && f.answerHindi ? f.answerHindi : f.answer)}</p></div>`
          )
          .join('')}</section>`
      : '';

  const blogConclusionHtml = post.conclusion
    ? `<section id="conclusion" class="an-blog-card"><h2>Conclusion</h2>${formatMarkdownParagraphsHtml(
        post.conclusion
      )}</section>`
    : '';

  const matchedProducts = (post.relatedProductIds || [])
    .slice(0, 4)
    .map((pid) => PRODUCTS.find((p) => p.id === pid || p.slug === pid))
    .filter(Boolean);

  const relatedProdsHtml =
    matchedProducts.length > 0
      ? `<section class="an-blog-card"><h2>Related Natural Narmadeshwar Shivlings</h2><ul>${matchedProducts
          .map((prod) => {
            const pr = getPricingDetails(prod);
            return `<li><a href="${escapeAttr(canonicalHref(`/products/${prod.id}`))}">${escapeHtml(prod.name)}</a> — ${escapeHtml(prod.size)} (${escapeHtml(prod.weight)}) — ₹${pr.sellingPrice}</li>`;
          })
          .join('')}</ul><p style="margin-top:16px"><a href="${escapeAttr(canonicalHref('/products'))}" class="an-blog-btn">Explore Authentic Narmadeshwar Shivlings</a> &nbsp; <a href="https://wa.me/${escapeAttr(
          BUSINESS_CONFIG.whatsappNumber
        )}">WhatsApp Enquiry (${escapeHtml(BUSINESS_CONFIG.phoneDisplay)})</a></p></section>`
      : '';

  const matchedRelatedBlogs = (post.relatedBlogSlugs || [])
    .map((slugItem) => BLOG_POSTS.find((b) => b.slug === slugItem))
    .filter(Boolean);

  const relatedBlogsHtml =
    matchedRelatedBlogs.length > 0
      ? `<section class="an-blog-card"><h2>Related Articles</h2><ul>${matchedRelatedBlogs
          .map((rel) => {
            const relHref = canonicalHref(rel.canonicalUrlPath || `/blog/${rel.slug}`);
            return `<li><a href="${escapeAttr(relHref)}">${escapeHtml(rel.title)}</a></li>`;
          })
          .join('')}</ul><p><a href="${escapeAttr(canonicalHref(isHindi ? '/hi/blog' : '/blog'))}">${isHindi ? 'सभी हिंदी लेख देखें' : 'Back to All Sacred Guides'}</a></p></section>`
      : '';

  const blogBodyHtml = `<article class="an-blog-wrap"><p style="color:#C5A059;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.12em">${escapeHtml(
    post.category
  )} · ${escapeHtml(post.readingTime)} · ${escapeHtml(post.publishDate)}</p><h1>${escapeHtml(
    post.title
  )}</h1><p>${escapeHtml(post.excerpt || post.metaDescription)}</p><p><img src="${escapeAttr(
    post.featuredImage
  )}" alt="${escapeAttr(
    post.featuredImageAlt
  )}" width="800" height="420" decoding="async" style="width:100%;max-height:420px;object-fit:cover;border-radius:14px;border:1px solid rgba(197,160,89,.3)" /></p>${tocHtml}${blogSectionsHtml}${blogFaqHtml}${blogConclusionHtml}${relatedProdsHtml}${relatedBlogsHtml}</article>`;

  const blogHtml = renderPageHtml({
    title: post.seoTitle,
    description: post.metaDescription,
    keywords: post.keywords,
    canonicalPath,
    ogImage: post.featuredImage,
    imageAlt: post.featuredImageAlt,
    ogType: 'article',
    webPageType: 'ItemPage',
    isRawSection: true,
    isDarkBlog: true,
    locale: isHindi ? 'hi_IN' : 'en_IN',
    lang: isHindi ? 'hi' : 'en',
    alternateLinks,
    bodyHtml: blogBodyHtml,
    breadcrumbs: [
      { name: isHindi ? 'मुख्य पृष्ठ' : 'Home', url: '/' },
      { name: isHindi ? 'धार्मिक मार्गदर्शिका' : 'Sacred Guides', url: isHindi ? '/hi/blog' : '/blog' },
      { name: post.title, url: canonicalPath },
    ],
    extraSchemas,
  });

  writeRouteFallback(routePath, blogHtml);
}

console.log(`Successfully generated ${createdCount} route-specific SEO/GEO HTML fallbacks in dist/`);
