import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const toggle = read('src/components/ThemeToggle.astro');
const languageToggle = read('src/components/LanguageToggle.astro');
const header = read('src/components/Header.astro');
const page = read('src/pages/[lang]/index.astro');

test('theme toggle is an accessible button with moon and sun icons', () => {
  assert.match(toggle, /<button[\s\S]*?type="button"[\s\S]*?data-theme-toggle/);
  assert.match(toggle, /aria-label="Toggle color theme"/);
  assert.match(toggle, /aria-pressed="false"/);
  assert.match(toggle, /class="h-5 w-5 dark:hidden"[\s\S]*?<path d="M21 12\.79/);
  assert.match(toggle, /class="hidden h-5 w-5 dark:block"[\s\S]*?<circle cx="12" cy="12" r="4"/);
});

test('toggle flips the root class, persists to localStorage and updates aria state', () => {
  assert.match(toggle, /root\.classList\.toggle\('dark', dark\)/);
  assert.match(toggle, /localStorage\.setItem\('theme', dark \? 'dark' : 'light'\)/);
  assert.match(toggle, /addEventListener\('click'/);
  assert.match(toggle, /aria-pressed/);
  assert.match(toggle, /aria-label/);
});

test('theme applies before paint with light default and system preference fallback', () => {
  const head = page.slice(page.indexOf('<head>'), page.indexOf('</head>'));
  assert.match(head, /<script is:inline>[\s\S]*?localStorage\.getItem\('theme'\)/);
  assert.match(head, /stored === 'dark' \|\| stored === 'light'/);
  assert.match(head, /matchMedia\('\(prefers-color-scheme: dark\)'\)\.matches/);
  assert.match(head, /let theme = 'light'/);
  assert.match(head, /root\.classList\.toggle\('dark', theme === 'dark'\)/);
  assert.ok(page.indexOf('<script is:inline>') < page.indexOf('<body'));
});

test('home route mounts the header with the theme toggle for both languages', () => {
  assert.match(page, /import Header from '\.\.\/\.\.\/components\/Header\.astro'/);
  assert.match(page, /<Header lang=\{lang\} \/>/);
  assert.match(header, /import ThemeToggle from '\.\/ThemeToggle\.astro'/);
  assert.match(header, /<header[^>]*>[\s\S]*?<ThemeToggle \/>[\s\S]*?<\/header>/);
  assert.match(page, /params: \{ lang: 'en' \}/);
  assert.match(page, /params: \{ lang: 'fa' \}/);
});

test('header sticks to the top with overlay z-index and full navigation', () => {
  assert.match(header, /<header class="sticky top-0 z-50 [^"]*" data-site-header>/);
  assert.match(header, /class=\{logoClass\} href=\{`\/\$\{lang\}\/`\}>mohos/);
  for (const label of ['About', 'Projects', 'Blog', 'Resume', 'Contact']) {
    assert.match(header, new RegExp(`label: '${label}'`));
  }
  for (const path of ['about', 'projects', 'blog', 'resume', 'contact']) {
    assert.match(header, new RegExp('href: `\\/\\$\\{lang\\}\\/' + path + '`'));
  }
  assert.match(header, /hover:text-text-strong/);
});

test('header mounts theme and language toggles plus mobile menu controls', () => {
  assert.match(header, /import ThemeToggle from '\.\/ThemeToggle\.astro'/);
  assert.match(header, /import LanguageToggle from '\.\/LanguageToggle\.astro'/);
  assert.match(header, /<ThemeToggle \/>[\s\S]*?<LanguageToggle lang=\{lang\} \/>/);
  assert.match(header, /class="hidden items-center gap-6 lg:flex"/);
  assert.match(header, /class="hidden border-t border-border lg:hidden"/);
  assert.match(header, /aria-controls="mobile-navigation"/);
  assert.match(header, /data-menu-toggle/);
  assert.match(header, /lg:hidden/);
});

test('mobile menu toggles visibility and closes on navigation or Escape', () => {
  assert.match(header, /const menu = header\?\.querySelector\('\[data-mobile-menu\]'\)/);
  assert.match(header, /function setMenuOpen\(open\)/);
  assert.match(header, /toggle\?\.setAttribute\('aria-expanded', String\(open\)\)/);
  assert.match(header, /menu\?\.classList\.toggle\('hidden', !open\)/);
  assert.match(header, /event\.key === 'Escape'/);
});

test('language toggle links to the same page in the opposite language', () => {
  assert.match(languageToggle, /const \{ lang = getLangFromUrl\(Astro\.url\) \} = Astro\.props/);
  assert.match(languageToggle, /const otherLang = lang === 'fa' \? 'en' : 'fa'/);
  assert.match(languageToggle, /Astro\.url\.pathname\.replace/);
  assert.match(languageToggle, /getLangPrefix\(otherLang\)/);
  assert.match(languageToggle, /<a[\s\S]*?href=\{languageHref\}/);
  assert.match(languageToggle, /data-language-toggle=\{otherLang\}/);
  assert.match(languageToggle, /\{otherLang\.toUpperCase\(\)\}/);
  assert.match(
    languageToggle,
    /aria-label=\{`Switch language to \$\{otherLang\.toUpperCase\(\)\}`\}/,
  );
});

test('language toggle persists the chosen language to localStorage', () => {
  assert.match(languageToggle, /querySelector\('\[data-language-toggle\]'\)/);
  assert.match(languageToggle, /addEventListener\('click'/);
  assert.match(languageToggle, /localStorage\.setItem\('language'/);
  assert.match(languageToggle, /dataset\.languageToggle/);
});

test('language toggle is available across all page shells', () => {
  const layout = read('src/layouts/BaseLayout.astro');
  const placeholderPage = read('src/pages/[lang]/[page].astro');
  assert.match(header, /<LanguageToggle lang=\{lang\} \/>/);
  assert.match(page, /<Header lang=\{lang\} \/>/);
  assert.match(layout, /<Header lang=\{lang\} \/>/);
  assert.match(placeholderPage, /<BaseLayout/);
});

test('theme changes use subtle transitions while respecting reduced motion', () => {
  assert.match(toggle, /<style is:global>/);
  assert.match(toggle, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.match(toggle, /background-color 150ms ease/);
  assert.match(toggle, /border-color 150ms ease/);
  assert.match(toggle, /color 150ms ease/);
});

test('toggle uses semantic tokens and files respect style limits', () => {
  assert.doesNotMatch(toggle, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(languageToggle, /#[0-9a-f]{3,8}\b/i);
  const palette =
    '(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|' +
    'emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)';
  assert.doesNotMatch(toggle, new RegExp(`\\b(?:bg|text|border)-${palette}\\b`));
  assert.doesNotMatch(languageToggle, new RegExp(`\\b(?:bg|text|border)-${palette}\\b`));
  const files = [
    'src/components/ThemeToggle.astro',
    'src/components/LanguageToggle.astro',
    'src/components/Header.astro',
    'src/pages/[lang]/index.astro',
    'tests/theme.test.mjs',
  ];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
