#!/usr/bin/env node
// SessionStart hook: re-injects the project profile and learned rules after startup, /clear and compaction.
// Output on stdout is added to the session context. Capped so it never bloats the window.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const CAP = 12_000;
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const sdlc = path.join(root, 'docs', 'sdlc');

function read(rel) {
  const p = path.join(sdlc, rel);
  return existsSync(p) ? readFileSync(p, 'utf8').trim() : '';
}

function activeWork() {
  const dir = path.join(sdlc, 'work');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => statSync(path.join(dir, d)).isDirectory())
    .map((d) => {
      const status = path.join(dir, d, 'STATUS.md');
      const phase = existsSync(status) ? (readFileSync(status, 'utf8').match(/^phase:\s*(.+)$/m)?.[1] ?? '?') : '?';
      return { d, phase, mtime: statSync(path.join(dir, d)).mtimeMs };
    })
    .filter((w) => w.phase !== 'done')
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 5);
}

const parts = [];
const project = read('PROJECT.md');
if (project) parts.push(`## Project profile (docs/sdlc/PROJECT.md)\n${project}`);
const learnings = read('LEARNINGS.md');
if (learnings) parts.push(`## Learned rules (docs/sdlc/LEARNINGS.md) - these override generic skill guidance\n${learnings}`);
const work = activeWork();
if (work.length) {
  parts.push(`## Work in progress (docs/sdlc/work/)\n${work.map((w) => `- ${w.d}: phase ${w.phase}`).join('\n')}\nRead the folder's STATUS.md before continuing any of these.`);
}

if (parts.length) {
  let out = `# my-sdlc-ai context\n\n${parts.join('\n\n')}`;
  if (out.length > CAP) out = out.slice(0, CAP) + `\n\n[truncated - read docs/sdlc/ files directly; LEARNINGS.md is over budget, run /sdlc-learn to compact it]`;
  process.stdout.write(out + '\n');
}
