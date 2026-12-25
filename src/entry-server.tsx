import { renderToString, renderToStaticMarkup } from 'react-dom/server';
import { Studio } from './app/Studio';
import { APP_TEXT } from './app/text';
import { GUIDES, HOME, type GuideId } from './pages/content';
import { GuidePage, Home, Missing } from './pages/Pages';
import { LANGS, PAGE_IDS, ROUTES, type Lang, type PageId } from './site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const base = import.meta.env.BASE_URL;

export const paths = () => PAGE_IDS.flatMap((page) => LANGS.map((lang) => ({ page, lang, path: ROUTES[page][lang] })));

/** The camera page may load only this site's own files, so a photo has nowhere to go. */
const CSP = [
  "default-src 'none'", "script-src 'self' 'wasm-unsafe-eval' blob:", "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:", "font-src 'self' data:", "media-src 'self' blob:", "connect-src 'self' blob: data:", "manifest-src 'self'", "form-action 'none'", "base-uri 'none'",
].join('; ');

function schema(page: PageId, lang: Lang, url: string, home: string) {
  const faq = page === 'home' ? HOME[lang].faqs : page === 'app' ? undefined : GUIDES[lang][page as GuideId].faqs;
  const graph: object[] = [];
  if (page === 'home') {
    graph.push({
      '@type': 'WebApplication', name: 'ClearPass', url, inLanguage: lang, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any',
      browserRequirements: 'A modern browser with camera access', description: HOME[lang].description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    });
  } else if (page !== 'app') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [{ '@type': 'ListItem', position: 1, name: 'ClearPass', item: home }, { '@type': 'ListItem', position: 2, name: GUIDES[lang][page as GuideId].h1, item: url }],
    });
  }
  if (faq) graph.push({ '@type': 'FAQPage', inLanguage: lang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return graph.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>` : '';
}

export function renderPage(page: PageId | '404', lang: Lang, o: { site: string; css: string; script: string }) {
  const app = page === 'app';
  const meta = page === '404' ? { title: 'Page not found | ClearPass', description: '' }
    : page === 'home' ? HOME[lang]
    : page === 'app' ? { title: `${APP_TEXT[lang].pickTitle} | ClearPass`, description: HOME[lang].description }
    : GUIDES[lang][page];
  const body = page === '404' ? renderToStaticMarkup(<Missing />)
    : page === 'home' ? renderToStaticMarkup(<Home lang={lang} />)
    : page === 'app' ? renderToString(<Studio lang={lang} />)
    : renderToStaticMarkup(<GuidePage lang={lang} id={page} />);
  const abs = (l: Lang) => (page === '404' ? o.site : o.site + ROUTES[page][l]);
  const url = abs(lang);
  const index = page !== '404' && !app;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
${app ? `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n` : ''}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
<meta name="theme-color" content="#08080a">
<meta name="color-scheme" content="dark">
${page === '404' ? '' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${abs('en')}">
<link rel="alternate" hreflang="es" href="${abs('es')}">
<link rel="alternate" hreflang="x-default" href="${abs('en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ClearPass">
<meta property="og:locale" content="${lang === 'es' ? 'es_US' : 'en_US'}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${o.site}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`}<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}icons/apple.png">
<link rel="manifest" href="${base}manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="ClearPass">
${o.css}
${page === '404' ? '' : schema(page, lang, url, o.site + ROUTES.home[lang])}
</head>
<body>
<div id="root" data-lang="${lang}">${body}</div>
<script src="${base}boot.js" defer></script>
${app ? o.script : ''}
</body>
</html>
`;
}
