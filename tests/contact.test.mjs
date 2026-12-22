import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const layout = read('src/layouts/BaseLayout.astro');
const page = read('src/pages/[lang]/contact.astro');
const socials = [
  ['GitHub', 'https://github.com/Mohammadhoseinajorloo', 'githubPath'],
  ['LinkedIn', 'https://linkedin.com/in/mohammadhoseinajorloo', 'linkedinPath'],
  ['Telegram', 'https://t.me/mohammadhoseinajorloo', 'telegramPath'],
  ['Instagram', 'https://instagram.com/mohammadhoseinajorloo', 'instagramPath'],
  ['Twitter', 'https://twitter.com/ajorloo_', 'twitterPath'],
];
test('contact routes render both languages inside the shared layout', () => {
  assert.match(page, /params: \{ lang: 'en' \}/);
  assert.match(page, /params: \{ lang: 'fa' \}/);
  assert.match(page, /<BaseLayout lang=\{lang\}/);
  assert.match(layout, /<html lang=\{lang\}>[\s\S]*?<Header lang=\{lang\} \/>/);
  assert.match(layout, /<slot \/>[\s\S]*?<Footer \/>/);
  assert.match(layout, /localStorage\.getItem\('theme'\)/);
});

test('contact page has get-in-touch intro, mailto email and five social icons', () => {
  assert.match(page, />\s*Get in touch\s*<\/h1>/);
  assert.match(page, /const email = 'mohammadhoseinajorloo76@gmail\.com'/);
  assert.match(page, /href=\{`mailto:\$\{email\}`\}/);
  for (const [label, href, icon] of socials) {
    assert.ok(page.includes(`{ label: '${label}', href: '${href}', path: ${icon} }`), label);
  }
  assert.match(page, /target="_blank"[\s\S]*?rel="noopener noreferrer"[\s\S]*?aria-label=\{social\.label\}/);
  assert.match(page, /<svg[^>]*aria-hidden="true"[\s\S]*?<path d=\{social\.path\}/);
});

test('contact page is responsive, token-themed and respects style limits', () => {
  assert.match(page, /max-w-\[1100px\][^"]*px-4[^"]*sm:px-8/);
  assert.match(page, /flex flex-wrap/);
  assert.doesNotMatch(page, /#[0-9a-f]{3,8}\b/i);
  const palette = '(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|' +
    'emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)';
  assert.doesNotMatch(page, new RegExp(`\\b(?:bg|text|border)-${palette}\\b`));
  for (const file of ['src/layouts/BaseLayout.astro', 'src/pages/[lang]/contact.astro',
    'tests/contact.test.mjs']) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [i, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${i + 1} exceeds 120 chars`);
    }
  }
});
