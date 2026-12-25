import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const footer = read('src/components/Footer.astro');
const page = read('src/pages/[lang]/index.astro');

test('footer provides GitHub, LinkedIn and Email links', () => {
  for (const label of ['GitHub', 'LinkedIn', 'Email']) {
    assert.match(footer, new RegExp(`label: '${label}'`));
  }
  assert.doesNotMatch(footer, /label: 'RSS'/);
  assert.doesNotMatch(footer, /href: '\/rss\.xml'/);
  assert.match(footer, /https:\/\/github\.com\/Mohammadhoseinajorloo/);
  assert.match(footer, /https:\/\/linkedin\.com\/in\/mohammadhoseinajorloo/);
  assert.match(footer, /mailto:mohammadhoseinajorloo76@gmail\.com/);
  assert.match(footer, /external: true/);
  assert.match(footer, /target: '_blank', rel: 'noopener noreferrer'/);
  assert.match(footer, /\{link\.label\}/);
});

test('footer shows the copyright and Built with Astro credit', () => {
  assert.match(footer, /© 2026 Mohammad Hossein Ajorloo/);
  assert.match(footer, /Built with Astro/);
});

test('footer uses understated muted typography and header grayscale tokens', () => {
  assert.match(footer, /<footer class="border-t border-border bg-bg" data-site-footer>/);
  assert.match(footer, /text-sm text-muted/);
  assert.match(footer, /hover:text-text-strong/);
  assert.match(footer, /transition-colors duration-150 ease-out/);
  assert.doesNotMatch(footer, /#[0-9a-f]{3,8}\b/i);
  assert.match(footer, /aria-label="Footer links"/);
});

test('home route renders the footer after main content at the bottom of the page', () => {
  assert.match(page, /import Footer from '\.\.\/\.\.\/components\/Footer\.astro'/);
  assert.match(page, /<Footer \/>/);
  assert.ok(page.indexOf('<Footer />') > page.indexOf('</main>'));
  assert.match(page, /class="flex min-h-screen flex-col bg-bg text-text antialiased"/);
  assert.match(page, /<main class="flex-1">/);
});

test('footer files respect contributing style limits', () => {
  const files = ['src/components/Footer.astro', 'src/pages/[lang]/index.astro', 'tests/footer.test.mjs'];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
