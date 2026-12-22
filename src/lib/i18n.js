export const defaultLang = 'en';
export const languages = ['en', 'fa'];

export function getLangPrefix(lang) {
  return `/${languages.includes(lang) ? lang : defaultLang}`;
}

export function getLangFromUrl(url) {
  const pathname = new URL(String(url ?? '/'), 'https://localhost').pathname;
  const [, lang] = pathname.split('/');
  return languages.includes(lang) ? lang : defaultLang;
}

export function getLocalizedPath(lang, path = '/') {
  const normalized = String(path).replace(/^\/+/, '');
  return normalized ? `${getLangPrefix(lang)}/${normalized}` : `${getLangPrefix(lang)}/`;
}
