#!/usr/bin/env node
import readline from 'node:readline/promises';
import { install, uninstall, doctor, readManifest, mcpCatalog, pkgVersion } from '../lib/install.mjs';

const HELP = `my-sdlc-ai ${pkgVersion()} - AI-SDLC kit for Claude Code on Java projects

Usage:
  npx github:alexvalker91/my-sdlc-ai <command> [options]

Commands:
  init        Install the kit into the current project (asks which MCP servers to add)
  update      Re-apply the kit with the selection saved in the manifest
  doctor      Check the installation, credentials and Java build
  uninstall   Remove everything the kit installed (edited files are kept)

Options:
  --dir <path>      Project directory (default: current directory)
  --mcp <ids|all|none>  Comma-separated MCP servers: ${Object.keys(mcpCatalog()).join(', ')}
  --yes, -y         Non-interactive; with init and no --mcp, adds all MCP servers
  --force           Overwrite kit files you edited locally
  --dry-run         Print what would change, write nothing
  -h, --help        Show this help
`;

function parseArgs(argv) {
  const opts = { dir: process.cwd() };
  const rest = [...argv];
  opts.command = rest[0] && !rest[0].startsWith('-') ? rest.shift() : undefined;
  while (rest.length) {
    const a = rest.shift();
    const val = () => {
      const v = rest.shift();
      if (v === undefined || v.startsWith('-')) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--dir') opts.dir = val();
    else if (a === '--mcp') opts.mcp = val();
    else if (a === '--yes' || a === '-y') opts.yes = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function resolveMcp(value) {
  const ids = Object.keys(mcpCatalog());
  if (value === 'all') return ids;
  if (value === 'none') return [];
  const list = value.split(',').map((s) => s.trim()).filter(Boolean);
  const bad = list.filter((id) => !ids.includes(id));
  if (bad.length) throw new Error(`Unknown MCP server(s): ${bad.join(', ')}. Known: ${ids.join(', ')}`);
  return list;
}

async function askMcp() {
  const catalog = mcpCatalog();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const picked = [];
  console.log('\nMCP servers (credentials go to .env, never to git):');
  for (const [id, s] of Object.entries(catalog)) {
    const ans = (await rl.question(`  add ${id} - ${s.description}? [Y/n] `)).trim().toLowerCase();
    if (ans === '' || ans === 'y' || ans === 'yes' || ans === 'да' || ans === 'д') picked.push(id);
  }
  rl.close();
  return picked;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.command) {
    console.log(HELP);
    return;
  }
  const common = { root: opts.dir, dryRun: opts.dryRun, force: opts.force };
  switch (opts.command) {
    case 'init':
    case 'update': {
      let mcp;
      if (opts.mcp !== undefined) mcp = resolveMcp(opts.mcp);
      else if (opts.command === 'init' && !readManifest(opts.dir)) {
        mcp = opts.yes || !process.stdin.isTTY ? Object.keys(mcpCatalog()) : await askMcp();
      }
      console.log(`${opts.dryRun ? '[dry-run] ' : ''}Installing my-sdlc-ai ${pkgVersion()} into ${opts.dir}`);
      const r = install({ ...common, mcp });
      console.log(`\nDone: ${r.written} file(s) written, ${r.removed} removed.`);
      if (r.kept.length) {
        console.log('Kept your local edits (use --force to overwrite):');
        for (const k of r.kept) console.log(`  - ${k}`);
      }
      console.log(`
Next steps:
  1. cp .env.example .env   and fill in tokens (only if you added MCP servers)
  2. Fill docs/sdlc/PROJECT.md (build/test commands, Jira key, conventions)
  3. Start Claude with the tokens exported:  set -a; source .env; set +a; claude
  4. In Claude: /sdlc-help`);
      break;
    }
    case 'doctor':
      process.exitCode = doctor({ root: opts.dir }) ? 0 : 1;
      break;
    case 'uninstall': {
      const r = uninstall(common);
      console.log('Uninstalled.');
      if (r.kept.length) console.log(`Kept edited files:\n${r.kept.map((k) => `  - ${k}`).join('\n')}`);
      break;
    }
    default:
      throw new Error(`Unknown command: ${opts.command}\n\n${HELP}`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
});
