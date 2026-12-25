export type Lang = 'en' | 'es';
export const LANGS: Lang[] = ['en', 'es'];

/** Page ids and their address in each language. Order sets the order of guide links. */
export const ROUTES = {
  home: { en: '', es: 'es/' },
  app: { en: 'app/', es: 'es/app/' },
  passport: { en: 'us-passport-photo/', es: 'es/foto-pasaporte-estados-unidos/' },
  ds160: { en: 'ds-160-visa-photo/', es: 'es/foto-visa-ds-160/' },
  dv: { en: 'dv-lottery-photo/', es: 'es/foto-loteria-de-visas/' },
  uscis: { en: 'uscis-photo-requirements/', es: 'es/foto-uscis-requisitos/' },
  baby: { en: 'baby-passport-photo/', es: 'es/foto-pasaporte-bebe/' },
  print: { en: 'print-passport-photo/', es: 'es/imprimir-foto-pasaporte/' },
  privacy: { en: 'privacy/', es: 'es/privacidad/' },
  terms: { en: 'terms/', es: 'es/terminos/' },
  about: { en: 'about/', es: 'es/acerca-de/' },
} as const;
export type PageId = keyof typeof ROUTES;
export const PAGE_IDS = Object.keys(ROUTES) as PageId[];

export const href = (page: PageId, lang: Lang, query = '') => import.meta.env.BASE_URL + ROUTES[page][lang] + query;
export const asset = (path: string) => import.meta.env.BASE_URL + path;
