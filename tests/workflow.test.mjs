import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workflowPath = path.join(root, '.github/workflows/ci.yml');
const workflow = readFileSync(workflowPath, 'utf8');

test('workflow runs on PR events, main pushes and manual dispatch', () => {
  assert.match(workflow, /^on:\n/m);
  assert.match(workflow, /pull_request:\n\s+types: \[opened, synchronize, reopened\]/);
  assert.match(workflow, /push:\n\s+branches: \[main\]/);
  assert.match(workflow, /workflow_dispatch:/);
});

test('workflow runs the test suite on Node 22', () => {
  assert.match(workflow, /node-version: "22"/);
  assert.match(workflow, /run: node --test tests\/\*\.test\.mjs/);
});

test('workflow includes the project PR policy check for pull requests', () => {
  assert.match(workflow, /name: Project PR policy check \(pr-score\)/);
  assert.match(workflow, /if: github\.event_name == 'pull_request'/);
  assert.match(workflow, /PR_NUMBER: \$\{\{ github\.event\.pull_request\.number \}\}/);
  assert.match(workflow, /changed\.length > 3/);
  assert.match(workflow, /process\.exit\(1\)/);
});

test('workflow stays within contributing style limits', () => {
  const lines = workflow.split('\n');
  assert.ok(lines.length <= 400);
  for (const [index, line] of lines.entries()) {
    const location = `.github/workflows/ci.yml:${index + 1}`;
    assert.ok(line.length <= 120, `${location} exceeds 120 chars`);
  }
});
