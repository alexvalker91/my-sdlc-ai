#!/usr/bin/env node
// PreToolUse(Bash) hook: second line of defence behind permissions.deny.
// Blocks commands that are destructive or leak .env, whatever their spelling.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

const RULES = [
  ['force push', /\bgit\s+push\b[^|;&]*\s(--force(-with-lease)?|-f)\b/],
  ['hard reset', /\bgit\s+reset\s+--hard\b/],
  ['clean of untracked files', /\bgit\s+clean\s+-[a-z]*f/],
  ['reading .env', /(^|[\s;&|])(cat|less|more|head|tail|bat|grep|awk|sed|source|\.)\s+[^|;&]*\.env\b(?!\.example)/],
  ['printing environment', /(^|[\s;&|])(env|printenv)\s*($|[|;&>])/],
  ['recursive delete outside project', /\brm\s+-[a-z]*r[a-z]*f?\s+(\/|~|\$HOME)(\s|$)/],
];

export function check(command) {
  return RULES.filter(([, re]) => re.test(command)).map(([name]) => name);
}

if (isMain()) {
  let cmd = '';
  try {
    cmd = JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }
  const hits = check(cmd);
  if (hits.length) {
    process.stderr.write(`my-sdlc-ai bash-guard: blocked (${hits.join(', ')}). Ask the user to run it manually if it is really needed.\n`);
    process.exit(2);
  }
}
