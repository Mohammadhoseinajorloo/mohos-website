import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const toggle = read('src/components/ThemeToggle.astro');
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

test('home route mounts the toggle inside the header for both languages', () => {
  assert.match(page, /import ThemeToggle from '\.\.\/\.\.\/components\/ThemeToggle\.astro'/);
  assert.match(page, /<header[^>]*>[\s\S]*?<ThemeToggle \/>[\s\S]*?<\/header>/);
  assert.match(page, /params: \{ lang: 'en' \}/);
  assert.match(page, /params: \{ lang: 'fa' \}/);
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
  const palette =
    '(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|' +
    'emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)';
  assert.doesNotMatch(toggle, new RegExp(`\\b(?:bg|text|border)-${palette}\\b`));
  const files = ['src/components/ThemeToggle.astro', 'src/pages/[lang]/index.astro', 'tests/theme.test.mjs'];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
