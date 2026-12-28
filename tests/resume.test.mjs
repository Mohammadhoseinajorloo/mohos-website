import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

function runResumeModule() {
  const script = `
    import { getResume, parseResume, readResume } from './src/lib/resume.ts';

    const en = getResume('en');
    const fa = getResume('fa');
    const parsed = parseResume('---\\ntitle: test\\n---\\n# Hello\\n\\nBody **bold**');
    let missing = '';
    let unsupported = '';

    try {
      readResume('./tests/__missing_resume__.md');
    } catch (error) {
      missing = error.message;
    }

    try {
      getResume('de');
    } catch (error) {
      unsupported = error.message;
    }

    console.log(JSON.stringify({ en, fa, parsed, missing, unsupported }));
  `;
  const args = ['--input-type=module', '-e', script];
  if (!process.features.typescript) {
    args.unshift('--experimental-strip-types');
  }
  const output = execFileSync(process.execPath, args, {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_NO_WARNINGS: '1' },
  });

  return JSON.parse(output);
}

test('resume source files, dependencies and reader module exist', () => {
  for (const file of ['RESUME.md', 'RESUME.fa.md', 'src/lib/resume.ts']) {
    assert.ok(existsSync(path.join(root, file)), `Missing ${file}`);
  }
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.dependencies['gray-matter']);
  assert.ok(pkg.dependencies.marked);
});

test('resume reader uses gray-matter and marked with language file mapping', () => {
  const source = read('src/lib/resume.ts');
  assert.match(source, /import matter from 'gray-matter'/);
  assert.match(source, /import \{ marked \} from 'marked'/);
  assert.match(source, /en: 'RESUME\.md'/);
  assert.match(source, /fa: 'RESUME\.fa\.md'/);
  assert.match(source, /export function getResume/);
  assert.match(source, /export function readResume/);
  assert.match(source, /export function parseResume/);
  assert.match(source, /readFileSync\(filePath, 'utf8'\)/);
  assert.match(source, /marked\.parse\(content/);
  assert.match(source, /Resume file not found/);
});

test('resume reader parses English and Persian resumes and renders Markdown', () => {
  const result = runResumeModule();

  assert.equal(result.en.frontmatter.name, 'Mohammad Hossein Ajorloo');
  assert.equal(result.en.frontmatter.nickname, 'mohos');
  assert.match(result.en.frontmatter.bio, /Computer Engineering/);
  assert.ok(Array.isArray(result.en.frontmatter.education));
  assert.match(result.en.frontmatter.education[0].degree, /BSc in Computer Engineering/);
  assert.match(result.en.content, /<h1>Mohammad Hossein Ajorloo<\/h1>/);
  assert.match(result.en.content, /<h2>About<\/h2>/);
  assert.match(result.en.content, /<h2>Projects<\/h2>/);
  assert.match(result.en.content, /<table>/);

  assert.equal(result.fa.frontmatter.name, 'محمدحسین آجورلو');
  assert.match(result.fa.frontmatter.bio, /مهندسی کامپیوتر/);
  assert.ok(Array.isArray(result.fa.frontmatter.education));
  assert.match(result.fa.frontmatter.education[0].degree, /کارشناسی/);
  assert.match(result.fa.content, /<h1>محمدحسین آجورلو<\/h1>/);
  assert.match(result.fa.content, /<h2>درباره<\/h2>/);
  assert.match(result.fa.content, /<h2>تحصیلات<\/h2>/);

  assert.deepEqual(
    Object.keys(result.en.frontmatter).sort(),
    Object.keys(result.fa.frontmatter).sort(),
  );
  assert.deepEqual(
    Object.keys(result.en.frontmatter.education[0]).sort(),
    Object.keys(result.fa.frontmatter.education[0]).sort(),
  );
  assert.equal(result.parsed.frontmatter.title, 'test');
  assert.match(result.parsed.content, /<h1>Hello<\/h1>/);
  assert.match(result.parsed.content, /<strong>bold<\/strong>/);
  assert.match(result.missing, /Resume file not found/);
  assert.match(result.unsupported, /Unsupported resume language/);
});

test('about and resume pages read frontmatter and render parsed content', () => {
  const page = read('src/pages/[lang]/[page].astro');
  assert.match(page, /import \{ getResume \} from '\.\.\/\.\.\/lib\/resume'/);
  assert.match(page, /getResume\(lang === 'fa' \? 'fa' : 'en'\)/);
  assert.match(page, /frontmatter\.bio/);
  assert.match(page, /frontmatter\.education/);
  assert.match(page, /frontmatter\.languages/);
  assert.match(page, /page === 'about'/);
  assert.match(page, /page === 'resume'/);
  assert.match(page, /set:html=\{resume\.content\}/);
});

test('resume files respect contributing style limits', () => {
  const files = [
    'RESUME.md',
    'RESUME.fa.md',
    'src/lib/resume.ts',
    'src/pages/[lang]/[page].astro',
    'tests/resume.test.mjs',
  ];
  for (const file of files) {
    const lines = read(file).split('\n');
    assert.ok(lines.length <= 400, `${file} exceeds 400 lines`);
    for (const [index, line] of lines.entries()) {
      assert.ok(line.length <= 120, `${file}:${index + 1} exceeds 120 chars`);
    }
  }
});
