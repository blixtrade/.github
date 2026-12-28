// Auto-updates live stats, newest tools, and Contributors Wall in profile/README.md
// Zero external dependencies (Node 20+ fetch).

import { readFileSync, writeFileSync } from 'node:fs';

const ORG = 'blixtrade';
const TOKEN = process.env.GITHUB_TOKEN || '';
const HEADERS = {
  accept: 'application/vnd.github+json',
  'user-agent': 'blixtrade-sync-catalog',
  ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}),
};

async function api(path) {
  const res = await fetch(`https://api.github.com/${path}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`GitHub API ${path}: HTTP ${res.status}`);
  return res.json();
}

const repos = (await api(`orgs/${ORG}/repos?per_page=100&type=public`))
  .filter((r) => !r.archived && r.name !== '.github' && r.name !== `${ORG}.github.io`);

const totalTools = repos.length;
const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);
const mcpCount = repos.filter((r) => (r.topics || []).includes('mcp-server') || r.name.includes('mcp')).length;

let mergedPrCount = 0;
const authors = new Set();
try {
  const prSearch = await api(`search/issues?q=org:${ORG}+is:pr+is:merged&per_page=100&sort=updated&order=desc`);
  mergedPrCount = prSearch.total_count || 0;
  for (const item of prSearch.items || []) {
    const u = item.user?.login;
    if (u && !['wasely', 'blixvip'].includes(u) && !u.endsWith('[bot]')) authors.add(u);
  }
} catch {}

let publicMembers = 0;
try {
  const mem = await api(`orgs/${ORG}/public_members?per_page=100`);
  publicMembers = Array.isArray(mem) ? mem.length : 0;
} catch {}

const readmePath = 'profile/README.md';
let md = readFileSync(readmePath, 'utf8');

// Preserve any previously listed contributors from profile/README.md so none are ever dropped
const prevBlock = md.match(/<!-- CONTRIBUTORS_START -->([\s\S]*?)<!-- CONTRIBUTORS_END -->/);
const existingSource = prevBlock ? prevBlock[1] : (md.match(/### Contributors([\s\S]*?)Ship a merged PR/)?.[1] || '');
for (const m of existingSource.matchAll(/\[@([A-Za-z0-9-]+)\]\(https:\/\/github\.com\/[^)]+\)/g)) {
  authors.add(m[1]);
}

const statsBlock = [
  '<!-- LIVE_STATS_START -->',
  `<p align="center"><b>${totalTools} Free Open-Source Tools</b> · <b>${totalStars}★ Stars</b> · <b>${totalForks} Forks</b> · <b>${mergedPrCount} Merged PRs</b> · <b>${authors.size}+ Contributors</b> · <b>${mcpCount} MCP Servers</b></p>`,
  '<!-- LIVE_STATS_END -->',
].join('\n');

const contribLine = [...authors].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
  .map((u) => `[@${u}](https://github.com/${u})`).join(' · ');
const contribBlock = [
  '<!-- CONTRIBUTORS_START -->',
  contribLine,
  '<!-- CONTRIBUTORS_END -->',
].join('\n');

// Find any repo in the org not already linked in profile/README.md (above the auto-listed section)
const staticBody = md.replace(/<!-- AUTO_TOOLS_START -->[\s\S]*?<!-- AUTO_TOOLS_END -->/g, '');
const unlisted = repos
  .filter((r) => !staticBody.includes(`github.com/${ORG}/${r.name}`) && !staticBody.includes(`[${r.name}]`))
  .sort((a, b) => (b.stargazers_count - a.stargazers_count) || a.name.localeCompare(b.name));

const autoToolsBlock = unlisted.length
  ? [
      '<!-- AUTO_TOOLS_START -->',
      '### Latest Ecosystem Additions',
      '',
      '| Repo | Description | Stars |',
      '|---|---|---:|',
      ...unlisted.map((r) => `| [**${r.name}**](https://github.com/${ORG}/${r.name}) | ${(r.description || '').replace(/\|/g, '\\|')} | ★${r.stargazers_count} |`),
      '<!-- AUTO_TOOLS_END -->',
    ].join('\n')
  : '<!-- AUTO_TOOLS_START --><!-- AUTO_TOOLS_END -->';

if (md.includes('<!-- LIVE_STATS_START -->')) {
  md = md.replace(/<!-- LIVE_STATS_START -->[\s\S]*?<!-- LIVE_STATS_END -->/, statsBlock);
} else {
  md = md.replace(/(### Multi-Chain DeFi)/, statsBlock + '\n\n$1');
}

if (md.includes('<!-- AUTO_TOOLS_START -->')) {
  md = md.replace(/<!-- AUTO_TOOLS_START -->[\s\S]*?<!-- AUTO_TOOLS_END -->/, autoToolsBlock);
} else {
  md = md.replace(/(### Website)/, autoToolsBlock + '\n\n$1');
}

if (md.includes('<!-- CONTRIBUTORS_START -->')) {
  md = md.replace(/<!-- CONTRIBUTORS_START -->[\s\S]*?<!-- CONTRIBUTORS_END -->/, contribBlock);
} else {
  md = md.replace(
    /(Big thanks to everyone who has shipped merged pull requests across `@blixtrade`:\r?\n\r?\n)([^\n]+)/,
    '$1' + contribBlock
  );
}

writeFileSync(readmePath, md, 'utf8');
console.log(`Synced profile/README.md: tools=${totalTools} stars=${totalStars} forks=${totalForks} mergedPRs=${mergedPrCount} contributors=${authors.size} autoListed=${unlisted.length}`);
