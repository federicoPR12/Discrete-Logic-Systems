// Builds the English pages (site root) and Spanish pages (/es/) from build/*.mjs.
// Usage: node build/build.mjs
//   OUT=/some/dir        write somewhere else (default: repository root)
//   API_ORIGIN=https://… booking API origin allowed by the CSP
//   PREVIEW=1            allow the pages to be shown inside a preview frame
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, FACTS } from './content.mjs';
import { bookPage, BOOK_STRINGS } from './book.mjs';
import { privacy, terms, accessibility } from './legal.mjs';
import { demoPage, DEMO_STRINGS } from './demo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.OUT ? path.resolve(process.env.OUT) : ROOT;
const API_ORIGIN = process.env.API_ORIGIN || 'https://dls-booking-api.federico-c68.workers.dev';
const PREVIEW = process.env.PREVIEW === '1';
const SITE = 'https://discretelogicsystems.com';

const ALL = {
  index: pages.index, services: pages.services, pricing: pages.pricing, faq: pages.faq,
  demo: demoPage, book: bookPage, privacy, terms, accessibility,
};
const NAV = [
  ['services', 'Services', 'Servicios'],
  ['demo', 'Demo', 'Demostración'],
  ['pricing', 'Pricing', 'Precios'],
  ['faq', 'FAQs', 'Preguntas frecuentes'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function csp() {
  return [
    "default-src 'self'",
    "script-src 'self' https://www.googletagmanager.com",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com",
    `connect-src 'self' ${API_ORIGIN} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`,
    "object-src 'none'", "base-uri 'self'", "form-action 'self'",
    ...(process.env.LOCAL_TEST === '1' ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

function layout(key, lang, page) {
  const L = (en, es) => (lang === 'es' ? es : en);
  const file = `${key}.html`;
  const up = lang === 'es' ? '../' : '';
  const enHref = lang === 'es' ? `../${file}` : file;
  const esHref = lang === 'es' ? file : `es/${file}`;
  const title = page.title[lang === 'es' ? 1 : 0];
  const fullTitle = key === 'index' ? `${title} | Discrete Logic Systems` : `${title} | Discrete Logic Systems`;
  const desc = page.description[lang === 'es' ? 1 : 0];
  const canonical = `${SITE}/${lang === 'es' ? 'es/' : ''}${key === 'index' ? '' : file}`;
  const altEn = `${SITE}/${key === 'index' ? '' : file}`;
  const altEs = `${SITE}/es/${key === 'index' ? '' : file}`;

  const langSwitch = (cls) => `<div class="lang ${cls}" role="group" aria-label="${L('Language', 'Idioma')}">
      <a href="${enHref}" lang="en" hreflang="en" data-lang-switch ${lang === 'en' ? 'aria-current="true"' : ''}>English</a><span class="sep" aria-hidden="true">/</span><a href="${esHref}" lang="es" hreflang="es" data-lang-switch ${lang === 'es' ? 'aria-current="true"' : ''}>Español</a>
    </div>`;

  const navItems = NAV.map(([k, en, es]) => `<li><a href="${k}.html"${k === key ? ' aria-current="page"' : ''}>${L(en, es)}</a></li>`).join('');

  const jsonld = key === 'index' ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', name: FACTS.legalName,
    url: canonical, logo: `${SITE}/assets/img/icon-512.png`, email: FACTS.email, description: desc, areaServed: 'South Florida',
    address: { '@type': 'PostalAddress', addressLocality: 'Pembroke Pines', addressRegion: 'FL', addressCountry: 'US' },
    makesOffer: [
      { '@type': 'Offer', name: 'Architecture Fee', price: FACTS.architectureFee, priceCurrency: 'USD' },
      { '@type': 'Offer', name: 'Monthly Retainer', priceSpecification: { '@type': 'UnitPriceSpecification', price: FACTS.monthlyRetainer, priceCurrency: 'USD', unitCode: 'MON' } },
    ],
  })}</script>` : '';

  const bookScripts = key === 'book' ? `
<script type="application/json" id="book-strings">${JSON.stringify({ lang, ...BOOK_STRINGS[lang] }).replace(/</g, '\\u003c')}</script>
<script src="${up}assets/js/config.js"></script>
<script src="${up}assets/vendor/libphonenumber-min.js" defer></script>
<script src="${up}assets/js/book.js" defer></script>` : '';

  const demoScripts = key === 'demo' ? `
<script type="application/json" id="demo-strings" data-art="${up}assets/img/office.svg">${JSON.stringify(DEMO_STRINGS[lang]).replace(/(\w)'(\w)/g, '$1\u2019$2').replace(/</g, '\\u003c')}</script>
<script type="module" src="${up}assets/js/demo.js"></script>` : '';

  return `<!DOCTYPE html>
<html lang="${lang}" class="no-js"${PREVIEW ? ' data-preview' : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
${PREVIEW && key === 'index' && lang === 'en' ? '<meta name="claude:search" content="Preview of a bilingual English and Spanish business website for a missed-call intake automation service for law firms. Visitors read about the service, compare a one-time fee and a monthly retainer, and book a phone call in their own time zone. Navy and off-white editorial design with serif headlines.">\n' : ''}<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${altEn}">
<link rel="alternate" hreflang="es" href="${altEs}">
<link rel="alternate" hreflang="x-default" href="${altEn}">
<meta name="theme-color" content="#10243A">
<meta http-equiv="Content-Security-Policy" content="${csp()}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="${lang === 'es' ? 'es_US' : 'en_US'}">
<meta property="og:site_name" content="Discrete Logic Systems">
<meta property="og:image" content="${SITE}/assets/img/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Discrete Logic Systems">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${up}assets/fonts/schola-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/css/site.css">${key === 'demo' ? `\n<link rel="stylesheet" href="${up}assets/css/demo.css">` : ''}
<link rel="icon" href="${up}favicon.ico" sizes="48x48">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="manifest" href="${up}site.webmanifest">
${jsonld}
<script src="${up}assets/js/consent.js"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8GK0X6ZLC6"></script>
</head>
<body>
<a class="skip" href="#main">${L('Skip to content', 'Saltar al contenido')}</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="logo" href="index.html"><img src="${up}assets/img/logo.svg" width="237" height="28" alt="Discrete Logic Systems"></a>
    ${langSwitch('header-lang')}
    <button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="site-nav">${L('Menu', 'Menú')}</button>
    <nav class="nav" id="site-nav" aria-label="${L('Main', 'Principal')}">
      <ul>${navItems}<li><a class="nav-book" href="book.html"${key === 'book' ? ' aria-current="page"' : ''}>${L('Book a call', 'Agendar una llamada')}</a></li></ul>
      ${langSwitch('lang-mobile')}
    </nav>
  </div>
</header>
<main id="main">
${page.body(L, lang)}
</main>
<footer class="site-footer f-navy">
  <div class="wrap">
    <img class="foot-logo" src="${up}assets/img/logo-light.svg" width="237" height="28" alt="">
    <ul class="footer-links">
      <li><a href="privacy.html">${L('Privacy notice', 'Aviso de privacidad')}</a></li>
      <li><a href="terms.html">${L('Terms of use', 'Condiciones de uso')}</a></li>
      <li><a href="terms.html#sms">${L('SMS terms', 'Condiciones de SMS')}</a></li>
      <li><a href="accessibility.html">${L('Accessibility', 'Accesibilidad')}</a></li>
      <li><button type="button" id="cookie-settings-btn">${L('Cookie settings', 'Configuración de cookies')}</button></li>
    </ul>
    <p>${L('Discrete Logic Systems LLC is a technology company, not a law firm. We do not provide legal advice, and nothing on this site creates an attorney-client relationship. Each client firm is responsible for its own compliance with attorney advertising and communication rules.', 'Discrete Logic Systems LLC es una empresa de tecnología, no un bufete de abogados. No ofrecemos asesoría legal y nada en este sitio crea una relación abogado-cliente. Cada bufete cliente es responsable de cumplir sus propias normas sobre publicidad y comunicaciones de abogados.')}</p>
    <p>© 2026 ${FACTS.legalName}. Pembroke Pines, Florida. <a href="mailto:${FACTS.email}">${FACTS.email}</a></p>
  </div>
</footer>
<div class="cookie-banner" id="cookie-banner" role="region" aria-label="${L('Cookie consent', 'Consentimiento de cookies')}">
  <p>${L('We use optional analytics cookies (Google Analytics) to understand how visitors use this site. They stay off unless you accept. See our <a href="privacy.html#cookies">privacy notice</a>.', 'Usamos cookies de analítica opcionales (Google Analytics) para entender cómo se usa este sitio. Permanecen desactivadas a menos que las acepte. Consulte nuestro <a href="privacy.html#cookies">aviso de privacidad</a>.')}</p>
  <div class="cookie-actions">
    <button type="button" class="btn-decline" id="cookie-decline">${L('Decline', 'Rechazar')}</button>
    <button type="button" class="btn-accept" id="cookie-accept">${L('Accept', 'Aceptar')}</button>
  </div>
</div>
<script src="${up}assets/js/site.js"></script>${bookScripts}${demoScripts}
</body>
</html>
`;
}

// Typographic apostrophes in visible text (body markup only, not scripts or data URIs).
function curly(html) {
  const start = html.indexOf('<body>');
  const end = html.indexOf('<script src=', start);
  return html.slice(0, start) + html.slice(start, end).replace(/(\w)'(\w)/g, '$1\u2019$2') + html.slice(end);
}

function write(rel, content) {
  if (rel.endsWith('.html')) content = curly(content);
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

for (const [key, page] of Object.entries(ALL)) {
  write(`${key}.html`, layout(key, 'en', page));
  write(`es/${key}.html`, layout(key, 'es', page));
}

// Vendor the phone-number library used by the booking form (same library as the API).
const vendorSrc = path.join(ROOT, 'api/node_modules/libphonenumber-js/bundle/libphonenumber-min.js');
const vendorDst = path.join(ROOT, 'assets/vendor/libphonenumber-min.js');
if (fs.existsSync(vendorSrc)) fs.copyFileSync(vendorSrc, vendorDst);

if (OUT !== ROOT) {
  fs.cpSync(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });
  for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest']) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
}

const urls = Object.keys(ALL).flatMap((k) => [`${SITE}/${k === 'index' ? '' : k + '.html'}`, `${SITE}/es/${k === 'index' ? '' : k + '.html'}`]);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${Object.keys(ALL).length * 2} pages into ${OUT}`);
