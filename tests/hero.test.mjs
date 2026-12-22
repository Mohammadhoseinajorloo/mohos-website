import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const hero = read('src/components/Hero.astro');
const page = read('src/pages/[lang]/index.astro');

test('hero presents name, nickname, role and intro at the specified sizes', () => {
  assert.match(hero, /Mohammad Hossein Ajorloo/);
  assert.match(hero, /mohos/);
  assert.match(hero, /Computer Engineering Student · Full-Stack Developer/);
  assert.match(hero, /class="[^"]*text-2xl[^"]*">\{content\.nickname\}</);
  assert.match(hero, /class="[^"]*text-5xl[^"]*"[\s\S]*?>\s*\{content\.name\}\s*<\/h1>/);
  assert.match(hero, /class="[^"]*text-lg[^"]*">\{content\.role\}</);
  assert.match(hero, /content\.intro/);
});

test('hero renders primary and outline CTAs with language-aware links', () => {
  assert.match(hero, /projects: `\/\$\{lang\}\/projects`/);
  assert.match(hero, /resume: `\/\$\{lang\}\/resume`/);
  assert.match(hero, /class=\{primaryButton\} href=\{links\.projects\}>View Projects<\/a>/);
  assert.match(hero, /class=\{outlineButton\} href=\{links\.resume\}>Download CV<\/a>/);
  assert.match(hero, /bg-text-strong text-bg hover:opacity-80/);
  assert.match(hero, /border border-border text-text hover:bg-bg-subtle/);
});

test('hero links to GitHub and LinkedIn with inline icons', () => {
  assert.match(hero, /https:\/\/github\.com\/Mohammadhoseinajorloo/);
  assert.match(hero, /https:\/\/linkedin\.com\/in\/mohammadhoseinajorloo/);
  assert.match(hero, /aria-label="GitHub"[\s\S]*?<svg[\s\S]*?d=\{githubPath\}/);
  assert.match(hero, /aria-label="LinkedIn"[\s\S]*?<svg[\s\S]*?d=\{linkedinPath\}/);
});

test('hero is responsive, token-themed, and free of hardcoded colors', () => {
  assert.match(hero, /flex flex-col gap-3 sm:flex-row sm:items-center/);
  assert.match(hero, /grid gap-10 lg:grid-cols-\[minmax\(0,1fr\)_auto\] lg:items-end/);
  assert.match(hero, /text-text-strong/);
  assert.doesNotMatch(hero, /#[0-9a-f]{3,8}\b/i);
  const palette =
    '(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|' +
    'emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)';
  assert.doesNotMatch(hero, new RegExp(`\\b(?:bg|text|border)-${palette}\\b`));
});

test('home route generates both languages and mounts the hero', () => {
  assert.match(page, /params: \{ lang: 'en' \}/);
  assert.match(page, /params: \{ lang: 'fa' \}/);
  assert.match(page, /import Hero from '\.\.\/\.\.\/components\/Hero\.astro'/);
  assert.match(page, /import '\.\.\/\.\.\/styles\/global\.css'/);
  assert.match(page, /<Hero lang=\{lang\} \/>/);
  assert.match(page, /<html lang=\{lang\}>/);
});

test('hero files respect contributing style limits', () => {
  const files = ['src/components/Hero.astro', 'src/pages/[lang]/index.astro', 'tests/hero.test.mjs'];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
