// Static checks on shipped content: frontmatter is valid, names match files, references resolve.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLAUDE = path.join(ROOT, 'template/managed/.claude');

function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, `${file}: missing frontmatter`);
  const fm = {};
  let key;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      // An unquoted ": " inside a value silently breaks YAML parsing in Claude Code.
      assert.ok(!/:\s/.test(kv[2]) || /^["']/.test(kv[2]), `${file}: unquoted ": " in ${key}`);
      fm[key] = kv[2] === '' ? [] : kv[2];
    } else if (/^\s+-\s+/.test(line) && Array.isArray(fm[key])) {
      fm[key].push(line.replace(/^\s+-\s+/, '').trim());
    }
  }
  return { fm, body: text.slice(m[0].length) };
}

const list = (dir) => fs.readdirSync(path.join(CLAUDE, dir));
const skills = new Set(list('skills'));
const agents = new Set(list('agents').map((f) => f.replace(/\.md$/, '')));

test('agents: name matches file, has description, skills exist', () => {
  for (const name of agents) {
    const { fm } = frontmatter(path.join(CLAUDE, 'agents', `${name}.md`));
    assert.equal(fm.name, name);
    assert.ok(fm.description?.length > 40, `${name}: description too short`);
    for (const s of fm.skills ?? []) assert.ok(skills.has(s), `${name}: unknown skill ${s}`);
  }
});

test('skills: name matches folder and description says when to use', () => {
  for (const name of skills) {
    const { fm } = frontmatter(path.join(CLAUDE, 'skills', name, 'SKILL.md'));
    assert.equal(fm.name, name);
    assert.match(fm.description, /Use (when|whenever|before)/, `${name}: description lacks "Use when"`);
  }
});

test('commands: have description and reference only existing agents, skills and templates', () => {
  const templates = new Set(fs.readdirSync(path.join(CLAUDE, 'sdlc/templates')));
  for (const file of list('commands')) {
    const { fm, body } = frontmatter(path.join(CLAUDE, 'commands', file));
    assert.ok(fm.description, `${file}: no description`);
    for (const [, a] of body.matchAll(/`([a-z-]+)` agent/g)) assert.ok(agents.has(a), `${file}: unknown agent ${a}`);
    for (const [, s] of body.matchAll(/`([a-z-]+)` skill/g)) assert.ok(skills.has(s), `${file}: unknown skill ${s}`);
    for (const [, t] of body.matchAll(/sdlc\/templates\/([a-z-]+\.md)/g)) assert.ok(templates.has(t), `${file}: unknown template ${t}`);
  }
});

test('every agent tool reference to MCP uses a server from the catalog', () => {
  const servers = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'config/mcp-servers.json'), 'utf8')).servers);
  for (const name of agents) {
    const text = fs.readFileSync(path.join(CLAUDE, 'agents', `${name}.md`), 'utf8');
    for (const [, server] of text.matchAll(/mcp__([a-z0-9-]+)__/g)) assert.ok(servers.includes(server), `${name}: ${server}`);
  }
});

test('no secrets in the package', () => {
  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    if (['node_modules', '.git'].includes(e.name)) return;
    const p = path.join(d, e.name);
    e.isDirectory() ? walk(p) : files.push(p);
  });
  walk(ROOT);
  assert.ok(!files.some((f) => path.basename(f) === '.env'), '.env must not be in the package');
  for (const f of files.filter((f) => !f.includes(`${path.sep}test${path.sep}`))) {
    const text = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /glpat-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}/, f);
  }
});
