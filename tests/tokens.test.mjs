import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
const config = (await import(pathToFileURL(path.join(root, 'tailwind.config.mjs')).href)).default;

const TOKENS = ['bg', 'bg-subtle', 'border', 'muted', 'text', 'text-strong'];

const readBlock = (selector) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `Missing CSS block for ${selector}`);
  const vars = {};
  for (const [, name, value] of match[1].matchAll(/--([a-z-]+):\s*([^;]+);/g)) {
    vars[name] = value.trim().toLowerCase();
  }
  return vars;
};

test('light theme defines the grayscale scale', () => {
  assert.deepEqual(readBlock(':root'), {
    bg: '#ffffff',
    'bg-subtle': '#f5f5f5',
    border: '#e5e5e5',
    muted: '#737373',
    text: '#171717',
    'text-strong': '#000000',
  });
});

test('dark theme overrides every token with grayscale values', () => {
  const dark = readBlock(':root.dark');
  assert.deepEqual(dark, {
    bg: '#0a0a0a',
    'bg-subtle': '#171717',
    border: '#262626',
    muted: '#a3a3a3',
    text: '#e5e5e5',
    'text-strong': '#ffffff',
  });
  assert.deepEqual(Object.keys(dark).sort(), [...TOKENS].sort());
});

test('tailwind maps every grayscale token to its CSS variable', () => {
  assert.equal(config.darkMode, 'class');
  const colors = config.theme.extend.colors;
  for (const token of TOKENS) {
    assert.equal(colors[token], `var(--${token})`);
  }
  assert.deepEqual(Object.keys(colors).sort(), [...TOKENS].sort());
});

test('files respect contributing style limits', () => {
  const files = ['src/styles/global.css', 'tailwind.config.mjs', 'tests/tokens.test.mjs'];
  for (const file of files) {
    const lines = readFileSync(path.join(root, file), 'utf8').split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
