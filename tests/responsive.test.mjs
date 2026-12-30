import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

test('theme defines the responsive sm, md and lg breakpoints', () => {
  const css = read('src/styles/global.css');
  const theme = css.match(/@theme\s*\{([^}]*)\}/);
  assert.ok(theme, 'Missing @theme block in src/styles/global.css');
  const vars = Object.fromEntries(
    [...theme[1].matchAll(/--([a-z-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
  assert.equal(vars['breakpoint-sm'], '640px');
  assert.equal(vars['breakpoint-md'], '1024px');
  assert.equal(vars['breakpoint-lg'], '1280px');
});

test('footer uses a mobile-first grid with two columns on tablet and three on desktop', () => {
  const footer = read('src/components/Footer.astro');
  assert.match(footer, /max-w-\[1100px\]/);
  assert.match(footer, /grid-cols-1/);
  assert.match(footer, /sm:grid-cols-2/);
  assert.match(footer, /md:grid-cols-3/);
  assert.match(footer, /md:gap-6/);
  assert.match(footer, /px-4/);
  assert.match(footer, /sm:px-8/);
  assert.match(footer, /sm:col-span-2 md:col-span-1/);
  assert.doesNotMatch(footer, /md:flex-row/);
});

test('shared layout shells keep mobile-first padding and content widths', () => {
  const files = [
    'src/components/Header.astro',
    'src/components/Hero.astro',
    'src/components/Footer.astro',
    'src/pages/[lang]/contact.astro',
    'src/pages/[lang]/[page].astro',
  ];
  for (const file of files) {
    const source = read(file);
    assert.match(source, /max-w-\[1100px\]/, `${file} should cap content width at 1100px`);
    assert.match(source, /px-4/, `${file} should use 16px mobile padding`);
    assert.match(source, /sm:px-8/, `${file} should use 32px padding from the sm breakpoint`);
  }
  for (const file of ['src/components/Hero.astro', 'src/pages/[lang]/contact.astro',
    'src/pages/[lang]/[page].astro']) {
    assert.match(read(file), /max-w-\[720px\]/, `${file} should cap text width at 720px`);
  }
  assert.match(read('src/components/Hero.astro'), /flex flex-col gap-3 sm:flex-row/);
});

test('resume content wraps long text and tables stay inside narrow viewports', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /\.resume-content\s*\{[^}]*overflow-wrap:\s*anywhere;/);
  assert.match(css, /\.resume-content table\s*\{[^}]*display:\s*block;/);
  assert.match(css, /\.resume-content table\s*\{[^}]*max-width:\s*100%;/);
  assert.match(css, /\.resume-content table\s*\{[^}]*overflow-x:\s*auto;/);
});

test('responsive baseline files respect contributing style limits', () => {
  const files = [
    'src/styles/global.css',
    'src/components/Footer.astro',
    'tests/responsive.test.mjs',
  ];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
