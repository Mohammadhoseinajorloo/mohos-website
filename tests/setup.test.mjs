import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const exists = (file) => existsSync(path.join(root, file));

test('project scaffold directories and config exist', () => {
  for (const dir of ['src/pages', 'src/components', 'src/layouts', 'src/content']) {
    assert.ok(exists(dir), `Missing ${dir}`);
  }
  assert.match(read('astro.config.mjs'), /export default defineConfig/);
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.dependencies.astro);
  assert.ok(pkg.devDependencies['@tailwindcss/vite']);
  const gitignore = read('.gitignore');
  assert.match(gitignore, /node_modules\//);
  assert.match(gitignore, /dist\//);
});

test('setup files respect contributing style limits', () => {
  const files = ['src/content/README.md', 'tests/setup.test.mjs'];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
