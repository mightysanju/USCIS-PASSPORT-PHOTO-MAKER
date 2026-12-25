/** Writes every page as real HTML, plus the sitemap, robots, app manifest and offline worker. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE_URL } from './site-url.mjs';

const base = new URL(SITE_URL).pathname;
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const entry = manifest['src/entry-client.tsx'];
const css = entry.css.map((f) => `<link rel="stylesheet" href="${base}${f}">`).join('');
const script = `<script type="module" src="${base}${entry.file}"></script>`;
const { paths, renderPage } = await import(pathToFileURL('dist-ssr/entry-server.js').href);

const write = (file, text) => {
  mkdirSync(dirname(`dist/${file}`), { recursive: true });
  writeFileSync(`dist/${file}`, text);
};
const o = { site: SITE_URL, css, script };
const all = paths();
for (const p of all) write(`${p.path}index.html`, renderPage(p.page, p.lang, o));
write('404.html', renderPage('404', 'en', o));

const pages = [...new Set(all.filter((p) => p.page !== 'app').map((p) => p.page))];
const find = (page, lang) => SITE_URL + all.find((p) => p.page === page && p.lang === lang).path;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.flatMap((page) => ['en', 'es'].map((lang) => `<url><loc>${find(page, lang)}</loc>${['en', 'es'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${find(page, l)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
write('manifest.webmanifest', JSON.stringify({
  id: `${base}app/`, name: 'ClearPass: passport and visa photos', short_name: 'ClearPass',
  description: 'Passport and visa photos that take themselves.',
  start_url: `${base}app/`, scope: base, display: 'standalone', background_color: '#08080a', theme_color: '#08080a',
  icons: [
    { src: `${base}icons/192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${base}icons/512.png`, sizes: '512x512', type: 'image/png' },
    { src: `${base}icons/maskable.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 1));

const chunks = [...new Set(Object.values(manifest).flatMap((c) => [c.file, ...(c.css ?? []), ...(c.assets ?? [])]))];
const heic = Object.entries(manifest).filter(([k]) => k.includes('heic')).map(([, c]) => c.file);
const shell = ['app/', 'es/app/', 'portrait.svg', 'boot.js', 'models/face_landmarker.task', 'models/selfie_segmenter.tflite', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm', ...chunks.filter((f) => !heic.includes(f) && !/latin-ext/.test(f))];
write('sw.js', readFileSync('scripts/sw.js', 'utf8').replace('__VERSION__', entry.file.replace(/\W+/g, '-')).replace('__SHELL__', JSON.stringify(shell.map((f) => base + f))));
rmSync('dist/.vite', { recursive: true });
rmSync('dist-ssr', { recursive: true });
console.log(`${all.length} pages written for ${SITE_URL}`);
