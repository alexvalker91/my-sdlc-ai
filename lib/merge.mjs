// Pure merge helpers for settings.json, .mcp.json, CLAUDE.md, .gitignore and .env.example.
// Every function returns a new value and never mutates its input.

export const HOOK_MARK = '.claude/sdlc/hooks/';
export const BLOCK_START = '<!-- my-sdlc-ai:start -->';
export const BLOCK_END = '<!-- my-sdlc-ai:end -->';

const clone = (v) => JSON.parse(JSON.stringify(v ?? {}));

const isKitHookGroup = (group) =>
  Array.isArray(group?.hooks) && group.hooks.some((h) => String(h.command ?? '').includes(HOOK_MARK));

/** Merge kit settings into the user's settings. Returns { settings, addedDeny }. */
export function mergeSettings(current, kit) {
  const out = clone(current);
  delete out._comment;

  out.permissions ??= {};
  const deny = new Set(out.permissions.deny ?? []);
  const addedDeny = [];
  for (const rule of kit.permissions?.deny ?? []) {
    if (!deny.has(rule)) {
      deny.add(rule);
      addedDeny.push(rule);
    }
  }
  out.permissions.deny = [...deny];

  out.hooks ??= {};
  for (const [event, groups] of Object.entries(kit.hooks ?? {})) {
    const kept = (out.hooks[event] ?? []).filter((g) => !isKitHookGroup(g));
    out.hooks[event] = [...kept, ...clone(groups)];
  }
  return { settings: out, addedDeny };
}

/** Remove what the kit added. `addedDeny` comes from the install manifest. */
export function unmergeSettings(current, addedDeny = []) {
  const out = clone(current);
  if (out.permissions?.deny) {
    const drop = new Set(addedDeny);
    out.permissions.deny = out.permissions.deny.filter((r) => !drop.has(r));
    if (out.permissions.deny.length === 0) delete out.permissions.deny;
    if (Object.keys(out.permissions).length === 0) delete out.permissions;
  }
  for (const event of Object.keys(out.hooks ?? {})) {
    out.hooks[event] = out.hooks[event].filter((g) => !isKitHookGroup(g));
    if (out.hooks[event].length === 0) delete out.hooks[event];
  }
  if (out.hooks && Object.keys(out.hooks).length === 0) delete out.hooks;
  return out;
}

/** Add MCP servers that are not configured yet. Existing entries are never touched. */
export function mergeMcp(current, catalog, ids) {
  const out = clone(current);
  out.mcpServers ??= {};
  const added = [];
  for (const id of ids) {
    if (!catalog[id]) throw new Error(`Unknown MCP server: ${id}`);
    if (out.mcpServers[id]) continue;
    out.mcpServers[id] = clone(catalog[id].config);
    added.push(id);
  }
  return { mcp: out, added };
}

export function unmergeMcp(current, added = []) {
  const out = clone(current);
  for (const id of added) delete out.mcpServers?.[id];
  return out;
}

/** Insert or replace the kit block in CLAUDE.md, keeping everything else. */
export function upsertBlock(text, body) {
  const block = `${BLOCK_START}\n${body.trim()}\n${BLOCK_END}`;
  const src = text ?? '';
  const s = src.indexOf(BLOCK_START);
  const e = src.indexOf(BLOCK_END);
  if (s !== -1 && e > s) return src.slice(0, s) + block + src.slice(e + BLOCK_END.length);
  return (src.trimEnd() ? src.trimEnd() + '\n\n' : '') + block + '\n';
}

export function removeBlock(text) {
  const s = text.indexOf(BLOCK_START);
  const e = text.indexOf(BLOCK_END);
  if (s === -1 || e < s) return text;
  return (text.slice(0, s) + text.slice(e + BLOCK_END.length)).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/** Append lines that are missing. */
export function ensureLines(text, lines, header) {
  const src = text ?? '';
  const have = new Set(src.split(/\r?\n/).map((l) => l.trim()));
  const missing = lines.filter((l) => !have.has(l));
  if (missing.length === 0) return src;
  const prefix = src && !src.endsWith('\n') ? src + '\n' : src;
  return prefix + (prefix ? '\n' : '') + (header ? `${header}\n` : '') + missing.join('\n') + '\n';
}

/** Variable names only; values are always empty. */
export function envExample(text, vars) {
  return ensureLines(text, vars.map((v) => `${v}=`), '# my-sdlc-ai: MCP credentials (copy to .env and fill in)');
}
