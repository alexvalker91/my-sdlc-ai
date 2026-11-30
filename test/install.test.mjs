import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { install, uninstall, readManifest } from '../lib/install.mjs';

const quiet = () => {};
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cjs-'));
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const json = (root, rel) => JSON.parse(read(root, rel));

test('fresh install writes agents, commands, skills, hooks, settings, mcp and seeds', () => {
  const root = tmp();
  install({ root, mcp: ['epam-jira', 'playwright'], log: quiet });
  for (const rel of [
    '.claude/agents/create-requirements-tat.md',
    '.claude/agents/java-developer.md',
    '.claude/commands/sdlc-feature.md',
    '.claude/skills/java-testing/SKILL.md',
    '.claude/sdlc/hooks/prompt-guard.mjs',
    '.claude/sdlc/templates/requirements.md',
    'docs/sdlc/PROJECT.md',
    'docs/sdlc/LEARNINGS.md',
  ]) assert.ok(fs.existsSync(path.join(root, rel)), rel);

  const settings = json(root, '.claude/settings.json');
  assert.ok(settings.permissions.deny.includes('Bash(git push --force*)'));
  assert.equal(settings.hooks.UserPromptSubmit.length, 1);
  assert.equal(settings._comment, undefined);

  const mcp = json(root, '.mcp.json');
  assert.deepEqual(Object.keys(mcp.mcpServers).sort(), ['epam-jira', 'playwright']);
  assert.equal(mcp.mcpServers['epam-jira'].env.JIRA_PAT, '${JIRA_PAT}');
  assert.match(read(root, '.env.example'), /^JIRA_PAT=$/m);
  assert.match(read(root, '.gitignore'), /^\.env$/m);
  assert.match(read(root, 'CLAUDE.md'), /my-sdlc-ai:start/);
});

test('create-requirements-tat keeps the original agent body with the new name', () => {
  const root = tmp();
  install({ root, mcp: [], log: quiet });
  const agent = read(root, '.claude/agents/create-requirements-tat.md');
  assert.match(agent, /^name: create-requirements-tat$/m);
  assert.match(agent, /ancestor = 528024973/);
});

test('re-install is idempotent and preserves user content', () => {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), '# My project\n\nKeep me.\n');
  fs.mkdirSync(path.join(root, '.claude'));
  fs.writeFileSync(path.join(root, '.claude/settings.json'), JSON.stringify({
    permissions: { allow: ['Bash(./mvnw *)'], deny: ['Read(./secrets/**)'] },
    hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo bye' }] }] },
  }));
  fs.writeFileSync(path.join(root, '.mcp.json'), JSON.stringify({ mcpServers: { 'epam-jira': { command: 'mine' } } }));

  install({ root, mcp: ['epam-jira'], log: quiet });
  const r2 = install({ root, log: quiet });
  assert.equal(r2.written, 0 + 0, 'no managed or seed files rewritten');

  const claude = read(root, 'CLAUDE.md');
  assert.match(claude, /Keep me\./);
  assert.equal(claude.match(/my-sdlc-ai:start/g).length, 1);
  const s = json(root, '.claude/settings.json');
  assert.deepEqual(s.permissions.allow, ['Bash(./mvnw *)']);
  assert.ok(s.permissions.deny.includes('Read(./secrets/**)'));
  assert.equal(s.hooks.UserPromptSubmit.length, 1, 'kit hooks not duplicated');
  assert.equal(s.hooks.Stop.length, 1, 'user hooks kept');
  assert.equal(json(root, '.mcp.json').mcpServers['epam-jira'].command, 'mine', 'existing MCP entry untouched');
  assert.deepEqual(readManifest(root).mcp.added, [], 'pre-existing MCP not recorded as added');
});

test('update keeps locally edited kit files unless --force', () => {
  const root = tmp();
  install({ root, mcp: [], log: quiet });
  const rel = '.claude/agents/java-developer.md';
  fs.appendFileSync(path.join(root, rel), '\nLocal rule.\n');
  const r = install({ root, log: quiet });
  assert.ok(r.kept.includes(rel));
  assert.match(read(root, rel), /Local rule\./);
  install({ root, force: true, log: quiet });
  assert.doesNotMatch(read(root, rel), /Local rule\./);
});

test('seed files are never overwritten', () => {
  const root = tmp();
  install({ root, mcp: [], log: quiet });
  fs.writeFileSync(path.join(root, 'docs/sdlc/PROJECT.md'), 'mine');
  install({ root, force: true, log: quiet });
  assert.equal(read(root, 'docs/sdlc/PROJECT.md'), 'mine');
});

test('uninstall removes only what the kit added', () => {
  const root = tmp();
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), '# Mine\n');
  fs.mkdirSync(path.join(root, '.claude'));
  fs.writeFileSync(path.join(root, '.claude/settings.json'), JSON.stringify({ permissions: { deny: ['Read(./x)'] } }));
  install({ root, mcp: ['playwright'], log: quiet });
  fs.appendFileSync(path.join(root, '.claude/agents/qa-engineer.md'), '\nedited\n');

  const r = uninstall({ root, log: quiet });
  assert.deepEqual(r.kept, ['.claude/agents/qa-engineer.md']);
  assert.ok(!fs.existsSync(path.join(root, '.claude/agents/java-developer.md')));
  assert.ok(!fs.existsSync(path.join(root, '.claude/skills')), 'empty dirs pruned');
  assert.deepEqual(json(root, '.claude/settings.json'), { permissions: { deny: ['Read(./x)'] } });
  assert.deepEqual(json(root, '.mcp.json').mcpServers, {});
  assert.equal(read(root, 'CLAUDE.md'), '# Mine\n');
  assert.ok(fs.existsSync(path.join(root, 'docs/sdlc/PROJECT.md')), 'project docs kept');
});

test('dry run writes nothing', () => {
  const root = tmp();
  install({ root, mcp: ['epam-jira'], dryRun: true, log: quiet });
  assert.deepEqual(fs.readdirSync(root), []);
});
