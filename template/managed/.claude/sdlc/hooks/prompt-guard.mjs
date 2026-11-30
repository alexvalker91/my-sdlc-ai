#!/usr/bin/env node
// UserPromptSubmit hook: blocks prompts that contain secrets before they reach the model.
// Exit code 2 blocks the prompt; stderr is shown to the user.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

const PATTERNS = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitLab token', /\bglpat-[A-Za-z0-9_-]{20,}\b/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Anthropic/OpenAI key', /\bsk-(ant-)?[A-Za-z0-9_-]{32,}\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/],
  ['credential assignment', /\b(password|passwd|secret|api[_-]?key|token|pat)\s*[:=]\s*["']?[^\s"']{12,}/i],
];

function luhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function findSecrets(text) {
  const hits = PATTERNS.filter(([, re]) => re.test(text)).map(([name]) => name);
  for (const m of text.matchAll(/\b(?:\d[ -]?){13,19}\b/g)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length >= 13 && luhn(digits)) {
      hits.push('payment card number');
      break;
    }
  }
  return hits;
}

if (isMain()) {
  let prompt = '';
  try {
    prompt = JSON.parse(readFileSync(0, 'utf8')).prompt ?? '';
  } catch {
    process.exit(0); // never break the session on malformed input
  }
  const hits = findSecrets(prompt);
  if (hits.length) {
    process.stderr.write(
      `my-sdlc-ai: prompt blocked, it looks like it contains: ${hits.join(', ')}.\n` +
        'Remove the secret (put it in .env and reference the variable name) and send again.\n',
    );
    process.exit(2);
  }
}
