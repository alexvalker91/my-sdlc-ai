import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findSecrets } from '../template/managed/.claude/sdlc/hooks/prompt-guard.mjs';
import { check } from '../template/managed/.claude/sdlc/hooks/bash-guard.mjs';

const HOOKS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../template/managed/.claude/sdlc/hooks');
const run = (hook, input, env = {}) =>
  spawnSync(process.execPath, [path.join(HOOKS, hook)], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...env } });

test('prompt guard detects secrets and ignores normal text', () => {
  assert.deepEqual(findSecrets('please implement ABC-123 order cancellation'), []);
  assert.deepEqual(findSecrets('order id 1234567890123'), []);
  assert.ok(findSecrets('my token glpat-abcdefghijklmnopqrstuv').includes('GitLab token'));
  assert.ok(findSecrets('card 4111 1111 1111 1111').includes('payment card number'));
  assert.ok(findSecrets('password=SuperSecret12345').length > 0);
});

test('prompt guard hook exits 2 on a secret and 0 otherwise', () => {
  assert.equal(run('prompt-guard.mjs', { prompt: 'AKIAABCDEFGHIJKLMNOP' }).status, 2);
  assert.equal(run('prompt-guard.mjs', { prompt: 'hello' }).status, 0);
});

test('bash guard blocks dangerous commands only', () => {
  for (const c of ['git push --force origin main', 'git push -f', 'cat .env', 'git reset --hard HEAD~1', 'printenv'])
    assert.ok(check(c).length > 0, c);
  for (const c of ['git push -u origin feature/ABC-1', './mvnw -q verify', 'cat .env.example', 'git status'])
    assert.deepEqual(check(c), [], c);
  assert.equal(run('bash-guard.mjs', { tool_input: { command: 'git push --force' } }).status, 2);
});

test('session-start injects project profile, learnings and active work', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cjs-hook-'));
  fs.mkdirSync(path.join(root, 'docs/sdlc/work/ABC-1-x'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs/sdlc/work/ABC-2-y'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/sdlc/PROJECT.md'), 'Build: ./mvnw');
  fs.writeFileSync(path.join(root, 'docs/sdlc/LEARNINGS.md'), '- rule');
  fs.writeFileSync(path.join(root, 'docs/sdlc/work/ABC-1-x/STATUS.md'), 'phase: implement\n');
  fs.writeFileSync(path.join(root, 'docs/sdlc/work/ABC-2-y/STATUS.md'), 'phase: done\n');
  const r = run('session-start.mjs', {}, { CLAUDE_PROJECT_DIR: root });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Build: \.\/mvnw/);
  assert.match(r.stdout, /ABC-1-x: phase implement/);
  assert.doesNotMatch(r.stdout, /ABC-2-y/);
});

test('installed hooks fire from a path with spaces and symlinks (e.g. macOS /var -> /private/var)', async () => {
  const { install } = await import('../lib/install.mjs');
  const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cjs-')), 'my project');
  fs.mkdirSync(root);
  install({ root, mcp: [], log: () => {} });
  const hook = path.join(root, '.claude/sdlc/hooks/prompt-guard.mjs');
  const r = spawnSync(process.execPath, [hook], { input: JSON.stringify({ prompt: 'AKIAABCDEFGHIJKLMNOP' }), encoding: 'utf8' });
  assert.equal(r.status, 2, r.stderr);
});
