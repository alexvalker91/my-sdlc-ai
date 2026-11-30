import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  mergeSettings, unmergeSettings, mergeMcp, unmergeMcp,
  upsertBlock, removeBlock, ensureLines, envExample,
} from './merge.mjs';

export const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANAGED = path.join(PKG_ROOT, 'template', 'managed');
const SEED = path.join(PKG_ROOT, 'template', 'seed');
const MANIFEST = '.claude/sdlc/manifest.json';

export const pkgVersion = () => readJson(path.join(PKG_ROOT, 'package.json')).version;
export const mcpCatalog = () => readJson(path.join(PKG_ROOT, 'config', 'mcp-servers.json')).servers;

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  const raw = fs.readFileSync(file, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Cannot parse ${file}: ${err.message}`);
  }
}

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function walk(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, base);
    return e.name === '.DS_Store' ? [] : [path.relative(base, full).split(path.sep).join('/')];
  });
}

class Writer {
  constructor(root, dryRun, log) {
    Object.assign(this, { root, dryRun, log });
  }
  abs(rel) {
    const p = path.resolve(this.root, rel);
    if (p !== this.root && !p.startsWith(this.root + path.sep)) throw new Error(`Path escapes project: ${rel}`);
    return p;
  }
  read(rel) {
    const p = this.abs(rel);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : undefined;
  }
  write(rel, content, mode) {
    this.log(`  write  ${rel}`);
    if (this.dryRun) return;
    const p = this.abs(rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
    if (mode) fs.chmodSync(p, mode);
  }
  writeJson(rel, obj) {
    this.write(rel, JSON.stringify(obj, null, 2) + '\n');
  }
  remove(rel) {
    const p = this.abs(rel);
    if (!fs.existsSync(p)) return;
    this.log(`  remove ${rel}`);
    if (this.dryRun) return;
    fs.rmSync(p);
    // prune empty parent dirs up to the project root
    let dir = path.dirname(p);
    while (dir.startsWith(this.root + path.sep) && fs.readdirSync(dir).length === 0) {
      fs.rmdirSync(dir);
      dir = path.dirname(dir);
    }
  }
}

export function readManifest(root) {
  return readJson(path.join(root, MANIFEST));
}

/**
 * Install or update the kit.
 * opts: { root, mcp: string[] | undefined, force, dryRun, log }
 */
export function install(opts) {
  const root = path.resolve(opts.root);
  const log = opts.log ?? console.log;
  const w = new Writer(root, opts.dryRun, log);
  const prev = readManifest(root);
  const catalog = mcpCatalog();
  const mcpIds = opts.mcp ?? prev?.mcp?.selected ?? [];
  const report = { written: 0, kept: [], removed: 0 };

  // 1. Managed files: overwritten on update unless the user edited them.
  const files = {};
  for (const rel of walk(MANAGED)) {
    const content = fs.readFileSync(path.join(MANAGED, rel));
    const hash = sha(content);
    const existing = w.read(rel);
    const prevHash = prev?.files?.[rel];
    const userEdited = existing !== undefined && prevHash && sha(existing) !== prevHash && sha(existing) !== hash;
    const foreign = existing !== undefined && !prevHash && sha(existing) !== hash;
    if ((userEdited || foreign) && !opts.force) {
      report.kept.push(rel);
      files[rel] = prevHash ?? sha(existing);
      continue;
    }
    if (existing === undefined || sha(existing) !== hash) {
      w.write(rel, content, rel.endsWith('.mjs') ? 0o755 : undefined);
      report.written++;
    }
    files[rel] = hash;
  }
  // Files shipped by an older version but no longer in the kit.
  for (const rel of Object.keys(prev?.files ?? {})) {
    if (files[rel]) continue;
    const existing = w.read(rel);
    if (existing !== undefined && sha(existing) === prev.files[rel]) {
      w.remove(rel);
      report.removed++;
    } else if (existing !== undefined) {
      report.kept.push(`${rel} (no longer shipped, edited locally)`);
    }
  }

  // 2. Seed files: created once, then owned by the project.
  for (const rel of walk(SEED)) {
    if (w.read(rel) === undefined) {
      w.write(rel, fs.readFileSync(path.join(SEED, rel)));
      report.written++;
    }
  }

  // 3. settings.json
  const kitSettings = readJson(path.join(PKG_ROOT, 'config', 'settings.json'));
  const curSettings = readJson(w.abs('.claude/settings.json'), {});
  const withoutOld = unmergeSettings(curSettings, []); // drops old kit hooks only
  const { settings, addedDeny } = mergeSettings(withoutOld, kitSettings);
  w.writeJson('.claude/settings.json', settings);
  const denyAdded = [...new Set([...(prev?.settings?.addedDeny ?? []), ...addedDeny])];

  // 4. .mcp.json
  let mcpAdded = prev?.mcp?.added ?? [];
  if (mcpIds.length) {
    const { mcp, added } = mergeMcp(readJson(w.abs('.mcp.json'), {}), catalog, mcpIds);
    w.writeJson('.mcp.json', mcp);
    mcpAdded = [...new Set([...mcpAdded, ...added])];
    const vars = [...new Set(mcpIds.flatMap((id) => catalog[id].env))];
    if (vars.length) w.write('.env.example', envExample(w.read('.env.example'), vars));
  }

  // 5. .gitignore and CLAUDE.md
  w.write('.gitignore', ensureLines(w.read('.gitignore'), [
    '.env', '.env.local', '.env.*.local', '.claude/settings.local.json',
  ], '# my-sdlc-ai'));
  const block = fs.readFileSync(path.join(PKG_ROOT, 'template', 'CLAUDE.block.md'), 'utf8');
  w.write('CLAUDE.md', upsertBlock(w.read('CLAUDE.md'), block));

  // 6. Manifest
  w.writeJson(MANIFEST, {
    package: 'my-sdlc-ai',
    version: pkgVersion(),
    installedAt: new Date().toISOString(),
    files,
    settings: { addedDeny: denyAdded },
    mcp: { selected: mcpIds, added: mcpAdded },
  });
  return report;
}

export function uninstall({ root, dryRun, log = console.log }) {
  root = path.resolve(root);
  const w = new Writer(root, dryRun, log);
  const m = readManifest(root);
  if (!m) throw new Error('No installation found (missing .claude/sdlc/manifest.json).');
  const kept = [];
  for (const [rel, hash] of Object.entries(m.files)) {
    const cur = w.read(rel);
    if (cur === undefined) continue;
    if (sha(cur) === hash) w.remove(rel);
    else kept.push(rel);
  }
  const settings = readJson(w.abs('.claude/settings.json'));
  if (settings) w.writeJson('.claude/settings.json', unmergeSettings(settings, m.settings?.addedDeny));
  const mcp = readJson(w.abs('.mcp.json'));
  if (mcp && m.mcp?.added?.length) w.writeJson('.mcp.json', unmergeMcp(mcp, m.mcp.added));
  const claudeMd = w.read('CLAUDE.md');
  if (claudeMd !== undefined) w.write('CLAUDE.md', removeBlock(claudeMd));
  w.remove(MANIFEST);
  return { kept };
}

export function doctor({ root, log = console.log }) {
  root = path.resolve(root);
  const checks = [];
  const ok = (name, pass, hint) => checks.push({ name, pass, hint });
  const m = readManifest(root);
  ok('Kit installed', !!m, 'run: npx github:alexvalker91/my-sdlc-ai init');
  if (m) {
    ok(`Kit version ${m.version} matches package ${pkgVersion()}`, m.version === pkgVersion(), 'run: update');
    const missing = Object.keys(m.files).filter((rel) => !fs.existsSync(path.join(root, rel)));
    ok('All kit files present', missing.length === 0, `missing: ${missing.join(', ')}; run: update`);
  }
  const major = Number(process.versions.node.split('.')[0]);
  ok(`Node ${process.versions.node} >= 18`, major >= 18, 'install Node 18+');
  const env = parseEnv(path.join(root, '.env'));
  const catalog = mcpCatalog();
  for (const id of m?.mcp?.selected ?? []) {
    const missingVars = (catalog[id]?.env ?? []).filter((v) => !env[v] && !process.env[v]);
    ok(`MCP ${id}: credentials set`, missingVars.length === 0, `set in .env or shell: ${missingVars.join(', ')}`);
  }
  const gi = fs.existsSync(path.join(root, '.gitignore')) ? fs.readFileSync(path.join(root, '.gitignore'), 'utf8') : '';
  ok('.env is git-ignored', /^\.env$/m.test(gi), 'add .env to .gitignore');
  const javaBuild = ['pom.xml', 'build.gradle', 'build.gradle.kts'].some((f) => fs.existsSync(path.join(root, f)));
  ok('Java build file found (pom.xml / build.gradle)', javaBuild, 'fill docs/sdlc/PROJECT.md with build commands');
  for (const c of checks) log(`${c.pass ? '  ok  ' : '  FAIL'}  ${c.name}${c.pass ? '' : `\n        -> ${c.hint}`}`);
  return checks.every((c) => c.pass);
}

function parseEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m && m[2].trim()) out[m[1]] = true; // values are never kept in memory
  }
  return out;
}
