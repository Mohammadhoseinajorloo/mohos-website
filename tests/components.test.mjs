import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const button = read('src/components/Button.astro');
const link = read('src/components/Link.astro');
const card = read('src/components/Card.astro');
const badge = read('src/components/Badge.astro');

const palette =
  '(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|' +
  'emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)';
const paletteClass = new RegExp(`\\b(?:bg|text|border)-${palette}\\b`);
const physicalSpacing = /\b(?:ml|mr|pl|pr)-(?:\d|\[)|text-(?:left|right)\b/;

test('button renders primary and outline variants with semantic tokens', () => {
  assert.match(button, /variant = 'primary'/);
  assert.match(button, /primary: 'border-transparent bg-text-strong text-bg hover:opacity-80'/);
  assert.match(button, /outline: 'border-border bg-bg text-text hover:bg-bg-subtle'/);
  assert.match(button, /variants\[variant\] \?\? variants\.primary/);
});

test('button supports button and link rendering with accessible attributes', () => {
  assert.match(button, /const \{\n  href,\n  variant = 'primary',\n  type = 'button',/);
  assert.match(button, /disabled = false,/);
  assert.match(button, /<a class=\{buttonClass\} href=\{href\} \{\.\.\.attrs\}>/);
  assert.match(
    button,
    /<button class=\{buttonClass\} type=\{type\} disabled=\{disabled\} \{\.\.\.attrs\}>/,
  );
  assert.match(button, /<slot \/>/);
});

test('button is flat, token-themed, RTL-safe and free of hardcoded colors', () => {
  assert.match(button, /rounded-md border px-5 py-3/);
  assert.match(button, /items-center justify-center gap-2/);
  assert.match(button, /transition-colors duration-150 ease-out/);
  assert.match(button, /focus-visible:outline-2 focus-visible:outline-offset-2/);
  assert.match(button, /disabled:pointer-events-none disabled:opacity-50/);
  assert.doesNotMatch(button, /shadow/);
  assert.doesNotMatch(button, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(button, paletteClass);
  assert.doesNotMatch(button, physicalSpacing);
});

test('link exposes active state with current-page semantics', () => {
  assert.match(link, /const \{ href = '#', active, class: className = '', \.\.\.attrs \}/);
  assert.match(link, /const isActive = active \?\?/);
  assert.match(link, /activeClass = 'text-text-strong underline'/);
  assert.match(link, /inactiveClass = 'text-muted hover:text-text-strong hover:underline'/);
  assert.match(link, /aria-current=\{isActive \? 'page' : undefined\}/);
});

test('link is token-themed, RTL-safe, transitioned and free of hardcoded colors', () => {
  assert.match(link, /text-start text-sm font-medium underline-offset-4/);
  assert.match(link, /transition-colors duration-150 ease-out/);
  assert.match(link, /focus-visible:outline-2 focus-visible:outline-offset-2/);
  assert.match(link, /<slot \/>/);
  assert.doesNotMatch(link, /shadow/);
  assert.doesNotMatch(link, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(link, paletteClass);
  assert.doesNotMatch(link, physicalSpacing);
});

test('card renders a flat token-based surface with a subtle hover effect', () => {
  assert.match(card, /as: Tag = 'div'/);
  assert.match(card, /rounded-md border border-border bg-bg p-6 text-start/);
  assert.match(
    card,
    /transition-colors duration-150 ease-out hover:border-muted hover:bg-bg-subtle/,
  );
  assert.match(card, /<Tag class=\{cardClass\} \{\.\.\.attrs\}>/);
  assert.match(card, /<slot \/>/);
});

test('card is RTL-safe and free of shadows and hardcoded colors', () => {
  assert.doesNotMatch(card, /shadow/);
  assert.doesNotMatch(card, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(card, paletteClass);
  assert.doesNotMatch(card, physicalSpacing);
});

test('badge offers default and outline token-based variants', () => {
  assert.match(badge, /variant = 'default'/);
  assert.match(badge, /default: 'border-border bg-bg-subtle text-muted'/);
  assert.match(badge, /outline: 'border-border bg-bg text-muted'/);
  assert.match(badge, /variants\[variant\] \?\? variants\.default/);
  assert.match(badge, /<span class=\{badgeClass\} \{\.\.\.attrs\}>/);
  assert.match(badge, /<slot \/>/);
});

test('badge follows flat design, RTL-safe spacing and style constraints', () => {
  assert.match(badge, /rounded-md border px-2 py-1 text-start/);
  assert.match(badge, /transition-colors duration-150 ease-out/);
  assert.doesNotMatch(badge, /shadow/);
  assert.doesNotMatch(badge, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(badge, paletteClass);
  assert.doesNotMatch(badge, physicalSpacing);
});

test('component library files respect contributing style limits', () => {
  const files = [
    'src/components/Button.astro',
    'src/components/Link.astro',
    'src/components/Card.astro',
    'src/components/Badge.astro',
    'tests/components.test.mjs',
  ];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
