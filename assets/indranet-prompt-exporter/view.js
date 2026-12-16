#!/usr/bin/env node
/**
 * Indranet Local Mirror (Ground-Up Rebuild)
 * Matches remote Indranet (https://indranet.collaborative-dynamics.com) visual tokens,
 * 220px sidebar, 65px sticky header, URL routing (/?organizationTab=... & /profile/<uuid>),
 * Table + Card views, pagination (rpp), Additional Files downloads, Markdown rendering,
 * and Test / Playground with persona_quick --llm integration.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORT = Number(process.env.PORT || 4173);
const EXPORTS_DIR = path.join(__dirname, 'exports');
const INDEX_PATH = path.join(EXPORTS_DIR, 'index.json');
const NEW_ROOT = path.join(__dirname, 'new-profiles');
const THUMB_DIR = path.join(EXPORTS_DIR, 'thumbnails');

const TYPE_LABELS = {
  prompt: 'Prompt',
  app: 'App',
  conversation: 'Conversation',
  group: 'Group',
  service: 'Service',
  changelog: 'Changelog',
  role: 'Role',
  discordrole: 'Discord Role Manager',
  file: 'File',
  workflow: 'Workflow',
};

function normalizeType(raw) {
  if (!raw) return 'Prompt';
  const k = String(raw).toLowerCase().replace(/[^a-z]/g, '');
  return TYPE_LABELS[k] || raw;
}

function getThumbMap() {
  const map = new Map();
  if (!fs.existsSync(THUMB_DIR)) return map;
  for (const f of fs.readdirSync(THUMB_DIR)) {
    const ext = path.extname(f).toLowerCase();
    if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext)) {
      map.set(path.basename(f, ext).toLowerCase(), f);
    }
  }
  return map;
}

function findAttachmentFile(fname) {
  if (!fname) return null;
  for (const root of [EXPORTS_DIR, NEW_ROOT]) {
    if (!fs.existsSync(root)) continue;
    const stack = [root];
    while (stack.length) {
      const dir = stack.pop();
      let entries;
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) {
          if (e.name !== 'node_modules') stack.push(full);
        } else if (e.name === fname) {
          return full;
        }
      }
    }
  }
  return null;
}

let _catalogCache = null;
let _catalogMtime = 0;

function loadCatalog() {
  const now = Date.now();
  if (_catalogCache && (now - _catalogMtime) < 5000) return _catalogCache;

  const byUuid = new Map();
  const thumbMap = getThumbMap();

  if (fs.existsSync(INDEX_PATH)) {
    const raw = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
    const list = Array.isArray(raw) ? raw : (raw.prompts || []);
    for (const p of list) {
      const uuid = (p.uuid || '').toLowerCase();
      if (!uuid) continue;
      const isApp = Array.isArray(p.tags) && (p.tags.includes('app') || p.tags.includes('ai application'));
      byUuid.set(uuid, {
        uuid: p.uuid,
        title: p.title || 'Untitled',
        type: normalizeType(p.resource_type || (isApp ? 'App' : 'Prompt')),
        version: p.version || 'v1.0.0',
        tags: Array.isArray(p.tags) ? p.tags : [],
        text: p.text || '',
        description: p.description || '',
        notes: p.notes || '',
        url: p.url || '',
        additional_files: (p.additional_files || []).map(f => ({
          name: f.name || f.file,
          file: f.file || f.name,
          bytes: f.bytes || 0,
        })),
      });
    }
  }

  if (fs.existsSync(NEW_ROOT)) {
    for (const typeDirName of fs.readdirSync(NEW_ROOT)) {
      const typeDir = path.join(NEW_ROOT, typeDirName);
      if (!fs.statSync(typeDir).isDirectory()) continue;
      for (const itemDir of fs.readdirSync(typeDir)) {
        const pJson = path.join(typeDir, itemDir, 'prompt.json');
        if (!fs.existsSync(pJson)) continue;
        try {
          const doc = JSON.parse(fs.readFileSync(pJson, 'utf-8'));
          const uuid = (doc.uuid || '').toLowerCase();
          if (!uuid || byUuid.has(uuid)) continue;
          byUuid.set(uuid, {
            uuid: doc.uuid,
            title: doc.title || itemDir,
            type: normalizeType(doc.resource_type || typeDirName),
            version: doc.version || 'v1.0.0',
            tags: Array.isArray(doc.tags) ? doc.tags : [normalizeType(typeDirName)],
            text: doc.text || '',
            description: doc.description || '',
            notes: doc.notes || '',
            url: doc.url || '',
            additional_files: (doc.additional_files || []).map(f => ({
              name: f.name || f.file,
              file: f.file || f.name,
              bytes: f.bytes || 0,
              absHint: path.join(typeDir, itemDir, 'additional-files', f.file || f.name || ''),
            })),
          });
        } catch {}
      }
    }
  }

  _catalogCache = [...byUuid.values()].map(item => ({
    ...item,
    thumb: thumbMap.has(item.uuid.toLowerCase()) ? `/api/thumb/${encodeURIComponent(thumbMap.get(item.uuid.toLowerCase()))}` : null,
  })).sort((a, b) => a.title.localeCompare(b.title));
  _catalogMtime = now;
  return _catalogCache;
}

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Indranet</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: rgb(31, 31, 33);
    --sidebar-bg: rgba(50, 50, 55, 0.78);
    --header-bg: rgba(31, 31, 33, 0.88);
    --surface: rgb(39, 39, 43);
    --surface-hover: rgb(48, 48, 54);
    --border: rgba(219, 219, 219, 0.1);
    --border-strong: rgba(219, 219, 219, 0.18);
    --text: rgb(219, 219, 219);
    --text-bright: #f4f4f6;
    --muted: rgba(219, 219, 219, 0.58);
    --accent: #6366f1;
    --accent-soft: rgba(99, 102, 241, 0.18);
    --radius: 9px;
  }
  body.light {
    --bg: #f6f7f9;
    --sidebar-bg: #ffffff;
    --header-bg: rgba(255, 255, 255, 0.92);
    --surface: #ffffff;
    --surface-hover: #f1f3f7;
    --border: rgba(15, 23, 42, 0.1);
    --border-strong: rgba(15, 23, 42, 0.2);
    --text: #334155;
    --text-bright: #0f172a;
    --muted: #64748b;
    --accent: #4f46e5;
    --accent-soft: rgba(79, 70, 229, 0.12);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; background: var(--bg); color: var(--text); font-family: Inter, system-ui, -apple-system, sans-serif; font-size: 16px; -webkit-font-smoothing: antialiased; }
  body { display: flex; overflow: hidden; }

  /* Sidebar: exact 220px remote Indranet geometry */
  aside {
    width: 220px;
    flex-shrink: 0;
    background: var(--sidebar-bg);
    backdrop-filter: blur(12px);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .brand {
    height: 65px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid var(--border);
    cursor: pointer;
    flex-shrink: 0;
  }
  .brand-dot {
    width: 26px; height: 26px; border-radius: 7px;
    background: linear-gradient(135deg, #6366f1, #289fa1);
    display: grid; place-items: center; font-weight: 700; font-size: 13px; color: #fff;
  }
  .brand-name { font-weight: 700; font-size: 15px; color: var(--text-bright); letter-spacing: -0.01em; }
  .org-box {
    margin: 12px 10px 6px;
    padding: 8px 10px;
    border-radius: var(--radius);
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--border);
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-bright);
    display: flex; justify-content: space-between; align-items: center;
  }
  .org-pill { font-size: 10px; padding: 2px 6px; border-radius: 5px; background: var(--accent-soft); color: #a5b4fc; }
  .nav-group { padding: 12px 14px 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
  .nav-link {
    display: flex; justify-content: space-between; align-items: center;
    padding: 7px 12px; margin: 2px 8px; border-radius: var(--radius);
    font-size: 13.5px; color: var(--text); text-decoration: none; cursor: pointer;
    transition: background 0.12s, color 0.12s;
  }
  .nav-link:hover { background: rgba(255,255,255,0.06); color: var(--text-bright); }
  .nav-link.active { background: var(--accent-soft); color: #c7d2fe; font-weight: 600; }
  .nav-count { font-size: 11px; color: var(--muted); background: rgba(0,0,0,0.22); padding: 1px 6px; border-radius: 999px; }

  /* Main shell */
  .shell { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
  header {
    height: 65px;
    flex-shrink: 0;
    background: var(--header-bg);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    padding: 0 24px;
    display: flex; align-items: center; gap: 12px;
  }
  .header-title { font-weight: 600; font-size: 16px; color: var(--text-bright); white-space: nowrap; }
  .search-wrap { flex: 1; max-width: 520px; position: relative; }
  .search-input {
    width: 100%; padding: 8px 12px; border-radius: var(--radius);
    border: 1px solid var(--border); background: rgba(0,0,0,0.28);
    color: var(--text-bright); font-size: 13.5px; outline: none;
  }
  .search-input:focus { border-color: var(--accent); }
  .btn, select {
    padding: 7px 12px; border-radius: var(--radius);
    border: 1px solid var(--border); background: var(--surface);
    color: var(--text); font-size: 13px; font-family: inherit; cursor: pointer;
    text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn:hover { background: var(--surface-hover); color: var(--text-bright); }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 500; }
  .btn-primary:hover { background: #4f46e5; }

  main { flex: 1; overflow-y: auto; padding: 24px; }
  .container { max-width: 1280px; margin: 0 auto; }

  /* Dashboard Home */
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; margin-bottom: 24px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 16px; cursor: pointer; transition: border-color 0.12s, background 0.12s;
  }
  .stat-card:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .stat-val { font-size: 26px; font-weight: 700; color: var(--text-bright); }
  .stat-lbl { font-size: 12.5px; color: var(--muted); margin-top: 4px; }

  /* Toolbar + Cards + Table */
  .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
  .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 16px; display: flex; flex-direction: column; gap: 10px; cursor: pointer;
    transition: background 0.12s, border-color 0.12s;
  }
  .card:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .card-title { font-weight: 600; font-size: 14.5px; color: var(--text-bright); line-height: 1.35; }
  .card-desc { font-size: 12.5px; color: var(--muted); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .pill { font-size: 11px; padding: 2px 8px; border-radius: 999px; background: var(--accent-soft); color: #c7d2fe; white-space: nowrap; }
  .tags { display: flex; flex-wrap: wrap; gap: 5px; }
  .tag { font-size: 11px; padding: 2px 7px; border-radius: 5px; background: rgba(255,255,255,0.06); color: var(--muted); cursor: pointer; transition: background 0.12s, color 0.12s; }
  .tag:hover { background: var(--accent-soft); color: #c7d2fe; }
  .series-bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 10px; }
  .series-pill { font-size: 12px; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--border); background: rgba(0,0,0,0.22); color: var(--text); cursor: pointer; }
  .series-pill.active { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
  .card-foot { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); }

  table { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  th, td { text-align: left; padding: 11px 14px; border-bottom: 1px solid var(--border); font-size: 13.5px; }
  th { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); background: rgba(0,0,0,0.18); }
  tr:hover td { background: var(--surface-hover); cursor: pointer; }

  /* Profile view */
  .breadcrumb { font-size: 13px; color: var(--muted); margin-bottom: 16px; display: flex; gap: 8px; align-items: center; }
  .breadcrumb a { color: #a5b4fc; text-decoration: none; cursor: pointer; }
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; margin-bottom: 16px; }
  pre { background: rgba(0,0,0,0.34); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; white-space: pre-wrap; word-break: break-word; font-size: 13px; line-height: 1.55; max-height: 62vh; overflow: auto; }
  .md-view { background: rgba(0,0,0,0.22); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; font-size: 14px; line-height: 1.6; max-height: 62vh; overflow: auto; }
  .md-view h1,.md-view h2,.md-view h3 { color: var(--text-bright); margin: 14px 0 8px; }
  .md-view code { background: rgba(255,255,255,0.08); padding: 2px 5px; border-radius: 4px; font-size: 12.5px; }
  .file-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 8px; }
  textarea { width: 100%; min-height: 92px; padding: 10px 12px; border-radius: var(--radius); border: 1px solid var(--border); background: rgba(0,0,0,0.28); color: var(--text-bright); font-family: inherit; font-size: 13.5px; }
  .pager { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; font-size: 13px; color: var(--muted); }

  @media (max-width: 820px) {
    aside { width: 180px; }
    header { padding: 0 12px; }
    main { padding: 14px; }
  }
</style>
</head>
<body>
<aside>
  <div class="brand" id="brandHome">
    <div class="brand-dot">I</div>
    <div class="brand-name">Indranet</div>
  </div>
  <div class="org-box">
    <span>Stunspot Prompting</span>
    <span class="org-pill">Local</span>
  </div>
  <div class="nav-group">Navigation</div>
  <a class="nav-link" data-tab="home"><span>Home</span></a>
  <a class="nav-link" data-tab="all"><span>All Resources</span><span class="nav-count" id="cntAll">0</span></a>
  <div class="nav-group">Resource Types</div>
  <div id="typeNav"></div>
</aside>

<div class="shell">
  <header>
    <div class="header-title" id="headerTitle">Home</div>
    <div class="search-wrap">
      <input id="q" class="search-input" placeholder="Search prompts, apps, conversations, UUIDs, or tags..." />
    </div>
    <select id="viewMode" title="View mode">
      <option value="cards">Cards</option>
      <option value="table">Table</option>
    </select>
    <select id="rpp" title="Rows per page">
      <option value="25">25 / page</option>
      <option value="50" selected>50 / page</option>
      <option value="100">100 / page</option>
      <option value="500">500 / page</option>
    </select>
    <button class="btn" id="themeBtn" title="Toggle Dark/Light Theme">☀ / ☾</button>
  </header>
  <main><div class="container" id="app"></div></main>
</div>

<script>
let items = [];
let state = { tab: 'home', profileId: null, page: 1, q: '', filesOnly: false, tier: 'all', sort: 'az', view: 'cards', rpp: 50 };
const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function getStored(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function setStored(key, arr) {
  try { localStorage.setItem(key, JSON.stringify(arr)); } catch {}
}
function togglePin(uuid) {
  const u = uuid.toLowerCase();
  const cur = getStored('indranet_pins');
  const next = cur.includes(u) ? cur.filter(x => x !== u) : [u, ...cur].slice(0, 30);
  setStored('indranet_pins', next);
  return next.includes(u);
}
function recordRecent(uuid) {
  const u = uuid.toLowerCase();
  const cur = getStored('indranet_recent').filter(x => x !== u);
  setStored('indranet_recent', [u, ...cur].slice(0, 12));
}
function getSeriesSiblings(item) {
  const m = (item.title || '').match(/^#?([A-Za-z][A-Za-z\s]{1,18}?)\s+(\d+)\b/);
  if (!m) return [];
  const prefix = m[1].trim().toLowerCase();
  return items
    .filter(x => x.type === item.type)
    .map(x => {
      const xm = (x.title || '').match(/^#?([A-Za-z][A-Za-z\s]{1,18}?)\s+(\d+)\b/);
      return (xm && xm[1].trim().toLowerCase() === prefix) ? { item: x, step: Number(xm[2]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.step - b.step);
}

function cardArt(item) {
  if (item.thumb) {
    return '<img src="'+item.thumb+'" loading="lazy" style="width:32px;height:32px;object-fit:cover;border-radius:10px;flex-shrink:0" />';
  }
  let h = 0;
  const s = item.uuid || item.title || 'x';
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  const initials = (item.title || 'IN').replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'IN';
  return '<div style="width:32px;height:32px;border-radius:10px;flex-shrink:0;background:linear-gradient(135deg,hsla('+h+',55%,48%,0.32),hsla('+((h+48)%360)+',55%,36%,0.2));display:grid;place-items:center;font-weight:700;font-size:12px;color:var(--text-bright)">'+esc(initials)+'</div>';
}

function renderMd(md) {
  let h = esc(md || '');
  h = h.replace(/\`\`\`([\\s\\S]*?)\`\`\`/g, '<pre>$1</pre>');
  h = h.replace(/\`([^\`]+)\`/g, '<code>$1</code>');
  h = h.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  h = h.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  h = h.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  h = h.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
  h = h.replace(/\\*([^*]+)\\*/g, '<em>$1</em>');
  h = h.replace(/^- (.+)$/gm, '• $1');
  h = h.replace(/\\n/g, '<br/>');
  return h;
}

const REMOTE_TAB_UUID_MAP = {
  'a8f26048-e0b4-467f-9713-0451a7d26af2': 'Prompt',
  'org_prompt': 'Prompt',
  '9b9216b7-0f29-4842-b02a-30b9fa1c7829': 'App',
  '4416ae24-82a6-4598-a5c8-6cd5e31e809d': 'Conversation',
  '5cb6df8b-e0a1-4839-9712-c270369c8e81': 'Group',
  '973de854-5d02-43e2-a323-7b636cb75130': 'Service',
  '8b7ed32e-c2ee-42b3-a4c8-3e08a3809802': 'Changelog',
  '6a0ffb0b-f45a-42d4-9264-7ee26e9bf289': 'Role',
  'b1d6ec1b-28f3-48fb-a4d6-4892421f2335': 'Discord Role Manager',
  '48d78b13-2a6f-4367-9712-730471c03c78': 'File',
  '68342ebc-4532-480c-be4f-ec2338af74b1': 'Workflow',
  'resources': 'all',
};

function readRoute() {
  const pathParts = location.pathname.split('/').filter(Boolean);
  if (['profile', 'prompt', 'app'].includes(pathParts[0]) && pathParts[1]) {
    state.profileId = pathParts[1].toLowerCase();
    return;
  }
  state.profileId = null;
  const sp = new URLSearchParams(location.search);
  const rawTab = sp.get('organizationTab') || 'home';
  state.tab = REMOTE_TAB_UUID_MAP[rawTab.toLowerCase()] || rawTab;
  state.page = Math.max(1, Number(sp.get('page') || 1));
  if (sp.get('rpp')) {
    state.rpp = Number(sp.get('rpp')) || 50;
    document.getElementById('rpp').value = String(state.rpp);
  }
}

function pushRoute() {
  const url = state.profileId
    ? '/profile/' + encodeURIComponent(state.profileId)
    : '/?organizationTab=' + encodeURIComponent(state.tab) + '&rpp=' + state.rpp + '&page=' + state.page;
  history.pushState(null, '', url);
  render();
}

async function init() {
  items = await (await fetch('/api/items')).json();
  document.getElementById('cntAll').textContent = items.length;
  const counts = {};
  for (const i of items) counts[i.type] = (counts[i.type] || 0) + 1;
  const types = Object.keys(counts).sort();
  document.getElementById('typeNav').innerHTML = types.map(t =>
    '<a class="nav-link" data-tab="'+esc(t)+'"><span>'+esc(t)+'</span><span class="nav-count">'+counts[t]+'</span></a>'
  ).join('');

  document.querySelector('aside').onclick = e => {
    const link = e.target.closest('.nav-link');
    if (!link) return;
    state.tab = link.dataset.tab;
    state.profileId = null;
    state.page = 1;
    pushRoute();
  };
  document.getElementById('brandHome').onclick = () => { state.tab = 'home'; state.profileId = null; state.page = 1; pushRoute(); };
  document.getElementById('q').oninput = e => {
    state.q = e.target.value.trim().toLowerCase();
    if (state.tab === 'home' && state.q) state.tab = 'all';
    state.profileId = null;
    state.page = 1;
    render();
  };
  document.getElementById('viewMode').onchange = e => { state.view = e.target.value; render(); };
  document.getElementById('rpp').onchange = e => { state.rpp = Number(e.target.value); state.page = 1; pushRoute(); };
  if (localStorage.getItem('indranet_theme') === 'light') document.body.classList.add('light');
  document.getElementById('themeBtn').onclick = () => {
    document.body.classList.toggle('light');
    localStorage.setItem('indranet_theme', document.body.classList.contains('light') ? 'light' : 'dark');
  };
  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === '/') { e.preventDefault(); document.getElementById('q').focus(); }
    else if (e.key === 'Escape' && state.profileId) { state.profileId = null; pushRoute(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && state.profileId) {
      const cur = items.find(x => x.uuid.toLowerCase() === state.profileId);
      if (!cur) return;
      const series = getSeriesSiblings(cur);
      const idx = series.findIndex(s => s.item.uuid.toLowerCase() === state.profileId);
      if (e.key === 'ArrowLeft' && idx > 0) { state.profileId = series[idx - 1].item.uuid.toLowerCase(); pushRoute(); }
      if (e.key === 'ArrowRight' && idx >= 0 && idx < series.length - 1) { state.profileId = series[idx + 1].item.uuid.toLowerCase(); pushRoute(); }
    }
  });
  window.onpopstate = () => { readRoute(); render(); };

  readRoute();
  render();
}

function getFiltered() {
  let out = items.filter(i => {
    if (state.tab !== 'all' && state.tab !== 'home' && i.type !== state.tab) return false;
    if (state.filesOnly && !(i.additional_files && i.additional_files.length)) return false;
    if (state.tier !== 'all') {
      const hasTier = (i.tags || []).some(t => t.toLowerCase().includes(state.tier));
      if (!hasTier) return false;
    }
    if (!state.q) return true;
    return (i.title + ' ' + i.uuid + ' ' + (i.tags||[]).join(' ') + ' ' + (i.description||'') + ' ' + (i.text||'').slice(0, 400)).toLowerCase().includes(state.q);
  });
  if (state.sort === 'za') out.sort((a,b) => b.title.localeCompare(a.title));
  else if (state.sort === 'files') out.sort((a,b) => (b.additional_files?.length||0) - (a.additional_files?.length||0));
  else out.sort((a,b) => a.title.localeCompare(b.title));
  return out;
}

function render() {
  for (const el of document.querySelectorAll('.nav-link')) {
    el.classList.toggle('active', !state.profileId && el.dataset.tab === state.tab);
  }
  if (state.profileId) {
    const item = items.find(x => x.uuid.toLowerCase() === state.profileId);
    document.getElementById('headerTitle').textContent = item ? item.title : 'Profile';
    return renderProfile(item);
  }
  if (state.tab === 'home' && !state.q) {
    document.getElementById('headerTitle').textContent = 'Home';
    return renderHome();
  }
  document.getElementById('headerTitle').textContent = state.tab === 'all' ? 'All Resources' : state.tab;
  renderCatalog();
}

function renderHome() {
  const counts = {};
  let withFiles = 0;
  const byUuid = new Map();
  for (const i of items) {
    counts[i.type] = (counts[i.type] || 0) + 1;
    if (i.additional_files?.length) withFiles++;
    byUuid.set(i.uuid.toLowerCase(), i);
  }
  const types = Object.keys(counts).sort();
  const prompts = items.filter(i => i.type === 'Prompt');

  // Latest Prompts shelf (prioritize prompts with attachments or Prompt of the Day)
  const latestPrompts = [
    ...prompts.filter(i => (i.tags || []).some(t => /prompt of the day/i.test(t))),
    ...prompts.filter(i => i.additional_files?.length),
  ].filter((v, idx, arr) => arr.findIndex(x => x.uuid === v.uuid) === idx).slice(0, 6);

  // Remote Indranet Leaderboard data resolved against local catalog
  const lbAllTime = [
    { uuid: '3ae26ba7-30fe-4ced-8bcd-e511fccc618f', dl: 836 },
    { uuid: '5ce2568d-77d6-496e-b7e3-ead739dcd8c7', dl: 163 },
    { uuid: '59d055bc-7362-4bae-acbf-2113e1412e39', dl: 128 },
    { uuid: '4eb06487-ebc1-4dc1-a18d-ccc60e9a57da', dl: 118 },
    { uuid: '07e9a698-c419-487e-8424-caf7184645e8', dl: 105 },
  ];
  const lb30Days = [
    { uuid: '6eeb0e4e-73e9-458f-b7b2-a52149404f86', dl: 36 },
    { uuid: '637cd201-f9b4-404b-9d26-8b9fa9c88a92', dl: 21 },
    { uuid: '25a9d945-d7bf-4963-af04-34cb63069660', dl: 20 },
    { uuid: 'd48ef6e9-564e-484a-86ec-e3e9c832484e', dl: 15 },
    { uuid: 'd3430f33-e23a-42b5-b6f7-a9363a8383df', dl: 14 },
  ];

  const renderLeaderboard = (heading, rows) =>
    '<div class="panel" style="margin-bottom:0;display:flex;flex-direction:column">' +
      '<h3 style="margin:0 0 14px;font-size:16px;color:var(--text-bright)">'+esc(heading)+'</h3>' +
      rows.map((r, idx) => {
        const found = byUuid.get(r.uuid.toLowerCase());
        const label = found ? found.title : r.uuid;
        return '<div class="file-row" '+(found ? 'data-id="'+esc(found.uuid)+'" style="cursor:pointer"' : '')+'>' +
          '<div style="min-width:0;display:flex;align-items:center;gap:10px">' +
            '<span style="font-weight:700;color:#a5b4fc;width:20px">'+(idx+1)+'.</span>' +
            '<div style="min-width:0">' +
              '<div style="font-weight:500;font-size:13.5px;color:var(--text-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(label)+'</div>' +
              '<div style="font-size:11.5px;color:var(--muted)">('+r.dl+' Downloads)</div>' +
            '</div>' +
          '</div>' +
          (found ? '<span style="color:#a5b4fc;font-size:12px;flex-shrink:0">View →</span>' : '<span style="color:var(--muted);font-size:11px">Remote ID</span>') +
        '</div>';
      }).join('') +
      '<div style="margin-top:auto;padding-top:10px">' +
        '<button class="btn" data-open="Prompt" style="width:100%;justify-content:center">View Full Leaderboard</button>' +
      '</div>' +
    '</div>';

  const topFiles = [...prompts].filter(i => i.additional_files?.length).sort((a,b) => b.additional_files.length - a.additional_files.length).slice(0, 6);
  const instructions = prompts.filter(i => /^instructions/i.test(i.title)).slice(0, 6);

  const renderMiniList = (title, subtitle, list) => !list.length ? '' :
    '<div class="panel" style="margin-bottom:0">' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px">' +
        '<h3 style="margin:0;font-size:15px;color:var(--text-bright)">'+esc(title)+'</h3>' +
        '<span style="font-size:12px;color:var(--muted)">'+esc(subtitle)+'</span>' +
      '</div>' +
      list.map(i =>
        '<div class="file-row" data-id="'+esc(i.uuid)+'" style="cursor:pointer">' +
          '<div style="min-width:0"><div style="font-weight:500;font-size:13.5px;color:var(--text-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(i.title)+'</div>' +
          '<div style="font-size:11.5px;color:var(--muted)">'+esc(i.version)+(i.additional_files?.length ? ' · '+i.additional_files.length+' file(s)' : '')+'</div></div>' +
          '<span style="color:#a5b4fc;font-size:12px;flex-shrink:0">Open →</span>' +
        '</div>'
      ).join('') +
    '</div>';

  const pinnedItems = getStored('indranet_pins').map(u => byUuid.get(u)).filter(Boolean);
  const recentItems = getStored('indranet_recent').map(u => byUuid.get(u)).filter(Boolean).slice(0, 6);

  document.getElementById('app').innerHTML =
    '<div class="panel" style="margin-bottom:24px">' +
      '<h3 style="margin:0 0 8px;font-size:15px;color:var(--text-bright)">Route a Task (Live persona_quick --llm)</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<input id="routeTaskInput" class="search-input" style="flex:1;min-width:240px" placeholder="Describe a task (e.g. refactor python parser, write local SEO copy)..." />' +
        '<button class="btn btn-primary" id="routeTaskBtn">Find Best Persona</button>' +
      '</div>' +
      '<div id="routeResult" style="margin-top:10px"></div>' +
    '</div>' +

    ((pinnedItems.length || recentItems.length) ?
      '<div class="cards-grid" style="grid-template-columns:repeat(auto-fill, minmax(420px, 1fr));margin-bottom:24px">' +
        renderMiniList('★ Pinned Personas', pinnedItems.length + ' pinned', pinnedItems) +
        renderMiniList('Recently Viewed', recentItems.length + ' recent', recentItems) +
      '</div>' : '') +

    '<div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:14px">' +
      '<h1 style="margin:0;font-size:22px;color:var(--text-bright)">Latest Prompts</h1>' +
      '<a style="font-size:13px;color:#a5b4fc;cursor:pointer" data-open="Prompt">Browse all '+counts['Prompt']+' Prompts →</a>' +
    '</div>' +
    '<div class="cards-grid" style="margin-bottom:28px">' +
      latestPrompts.map(i =>
        '<div class="card" data-id="'+esc(i.uuid)+'">' +
          (i.thumb ? '<img src="'+i.thumb+'" loading="lazy" style="width:100%;height:120px;object-fit:cover;border-radius:7px;border:1px solid var(--border)" />' : '') +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div class="card-title">'+esc(i.title)+'</div><span class="pill">'+esc(i.version)+'</span></div>' +
          '<div class="card-desc">'+esc(i.description || (i.text||'').slice(0, 140))+'</div>' +
          '<div class="card-foot"><span>'+(i.additional_files?.length ? i.additional_files.length+' file(s)' : esc(i.uuid.slice(0,8)))+'</span><span style="color:#a5b4fc">View profile →</span></div>' +
        '</div>'
      ).join('') +
    '</div>' +

    '<h2 style="margin:0 0 14px;font-size:19px;color:var(--text-bright)">Leaderboards</h2>' +
    '<div class="cards-grid" style="grid-template-columns:repeat(auto-fill, minmax(420px, 1fr));margin-bottom:28px">' +
      renderLeaderboard('🔥 Most Downloaded Prompts - All Time | Tier Nova 🔥', lbAllTime) +
      renderLeaderboard('🔥 Most Downloaded Prompts - 30 Days 🔥', lb30Days) +
    '</div>' +

    '<h2 style="margin:0 0 14px;font-size:18px;color:var(--text-bright)">Top Prompt Collections</h2>' +
    '<div class="cards-grid" style="grid-template-columns:repeat(auto-fill, minmax(420px, 1fr));margin-bottom:28px">' +
      renderMiniList('Top Prompts with Knowledge Bases & Files', topFiles.length + ' with attachments', topFiles) +
      renderMiniList('Master INSTRUCTIONS Assets', instructions.length + ' frameworks', instructions) +
    '</div>' +

    '<h2 style="margin:0 0 12px;font-size:16px;color:var(--muted)">Organization Resources ('+items.length+' total · '+withFiles+' with files)</h2>' +
    '<div class="stats-grid">' +
      types.map(t =>
        '<div class="stat-card" data-open="'+esc(t)+'"><div class="stat-val">'+counts[t]+'</div><div class="stat-lbl">'+esc(t)+'</div></div>'
      ).join('') +
    '</div>';

  document.getElementById('routeTaskBtn').onclick = async () => {
    const task = document.getElementById('routeTaskInput').value.trim();
    if (!task) return;
    const out = document.getElementById('routeResult');
    out.innerHTML = '<span style="font-size:13px;color:var(--muted)">Routing task via persona_quick.py...</span>';
    try {
      const r = await fetch('/api/route?task=' + encodeURIComponent(task));
      const d = await r.json();
      if (d.persona) {
        out.innerHTML =
          '<div class="file-row" style="margin-bottom:0;flex-wrap:wrap;gap:10px">' +
            '<div data-id="'+esc(d.persona.uuid)+'" style="cursor:pointer"><strong>'+esc(d.persona.title)+'</strong> <span class="pill">'+esc(d.status)+'</span>' +
            (d.instruction_asset ? '<div style="font-size:12px;color:var(--muted);margin-top:3px">+ INSTRUCTIONS: '+esc(d.instruction_asset.title)+'</div>' : '') +
            '</div>' +
            '<div style="display:flex;gap:8px">' +
              '<button class="btn btn-primary" id="copyEmittedRouteBtn">Copy Full Prompt Bundle</button>' +
              '<button class="btn" data-id="'+esc(d.persona.uuid)+'">Open Profile →</button>' +
            '</div>' +
          '</div>';
        document.getElementById('copyEmittedRouteBtn').onclick = async (ev) => {
          ev.stopPropagation();
          const btn = ev.target;
          btn.textContent = 'Bundling...';
          const er = await fetch('/api/route?emit=1&task=' + encodeURIComponent(task));
          const text = await er.text();
          navigator.clipboard.writeText(text);
          btn.textContent = 'Copied Bundle!';
          setTimeout(() => btn.textContent = 'Copy Full Prompt Bundle', 1500);
        };
      } else {
        out.innerHTML = '<span style="font-size:13px;color:var(--muted)">No exact persona matched ('+esc(d.status || 'none')+').</span>';
      }
    } catch {
      out.innerHTML = '<span style="font-size:13px;color:#f87171">Routing failed.</span>';
    }
  };

  document.getElementById('app').onclick = e => {
    const row = e.target.closest('[data-id]');
    if (row) {
      state.profileId = row.dataset.id.toLowerCase();
      pushRoute();
      return;
    }
    const card = e.target.closest('[data-open]');
    if (!card) return;
    state.tab = card.dataset.open;
    state.page = 1;
    pushRoute();
  };
}

function renderCatalog() {
  const filtered = getFiltered();
  const totalPages = Math.max(1, Math.ceil(filtered.length / state.rpp));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * state.rpp;
  const slice = filtered.slice(start, start + state.rpp);

  const toolbar =
    '<div class="toolbar">' +
      '<div style="font-size:13px;color:var(--muted)">Showing '+(filtered.length ? start+1 : 0)+'–'+Math.min(start+state.rpp, filtered.length)+' of '+filtered.length+' resources</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<select id="tierSel"><option value="all"'+(state.tier==='all'?' selected':'')+'>All Tiers</option><option value="free tier"'+(state.tier==='free tier'?' selected':'')+'>Free Tier</option><option value="member tier"'+(state.tier==='member tier'?' selected':'')+'>Member Tier</option><option value="prompter tier"'+(state.tier==='prompter tier'?' selected':'')+'>Prompter Tier</option></select>' +
        '<label style="font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="chkFiles" '+(state.filesOnly?'checked':'')+'/> With files only</label>' +
        '<select id="sortSel"><option value="az"'+(state.sort==='az'?' selected':'')+'>A → Z</option><option value="za"'+(state.sort==='za'?' selected':'')+'>Z → A</option><option value="files"'+(state.sort==='files'?' selected':'')+'>Most files</option></select>' +
      '</div>' +
    '</div>';

  const body = state.view === 'table'
    ? '<table><thead><tr><th>Title</th><th>Type</th><th>Version</th><th>Files</th><th>UUID</th></tr></thead><tbody>' +
      slice.map(i =>
        '<tr data-id="'+esc(i.uuid)+'">' +
          '<td style="font-weight:500;color:var(--text-bright)">'+esc(i.title)+'</td>' +
          '<td><span class="pill">'+esc(i.type)+'</span></td>' +
          '<td>'+esc(i.version)+'</td>' +
          '<td>'+(i.additional_files?.length || 0)+'</td>' +
          '<td style="font-family:monospace;font-size:12px;color:var(--muted)">'+esc(i.uuid.slice(0,8))+'</td>' +
        '</tr>'
      ).join('') + '</tbody></table>'
    : '<div class="cards-grid">' + slice.map(i =>
        '<div class="card" data-id="'+esc(i.uuid)+'">' +
          '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center">' +
            '<div style="display:flex;align-items:center;gap:10px;min-width:0">' + cardArt(i) + '<div class="card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(i.title)+'</div></div>' +
            '<span class="pill">'+esc(i.type)+'</span>' +
          '</div>' +
          '<div class="card-desc">'+esc(i.description || (i.text||'').slice(0, 180))+'</div>' +
          '<div class="tags">'+(i.tags||[]).slice(0,4).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>' +
          '<div class="card-foot"><span>'+esc(i.uuid.slice(0,8))+(i.additional_files?.length ? ' · '+i.additional_files.length+' file(s)' : '')+'</span><span style="color:#a5b4fc">View profile →</span></div>' +
        '</div>'
      ).join('') + '</div>';

  const pager =
    '<div class="pager">' +
      '<span>Page '+state.page+' of '+totalPages+'</span>' +
      '<div style="display:flex;gap:8px">' +
        '<button class="btn" id="prevPg" '+(state.page<=1?'disabled':'')+'>← Prev</button>' +
        '<button class="btn" id="nextPg" '+(state.page>=totalPages?'disabled':'')+'>Next →</button>' +
      '</div>' +
    '</div>';

  document.getElementById('app').innerHTML = toolbar + body + pager;
  document.getElementById('tierSel').onchange = e => { state.tier = e.target.value; state.page = 1; render(); };
  document.getElementById('chkFiles').onchange = e => { state.filesOnly = e.target.checked; state.page = 1; render(); };
  document.getElementById('sortSel').onchange = e => { state.sort = e.target.value; render(); };
  document.getElementById('prevPg').onclick = () => { if (state.page > 1) { state.page--; pushRoute(); } };
  document.getElementById('nextPg').onclick = () => { if (state.page < totalPages) { state.page++; pushRoute(); } };
  document.getElementById('app').onclick = e => {
    const tagEl = e.target.closest('.tag');
    if (tagEl) {
      e.stopPropagation();
      state.q = tagEl.textContent.trim().toLowerCase();
      document.getElementById('q').value = tagEl.textContent.trim();
      state.page = 1;
      render();
      return;
    }
    const row = e.target.closest('[data-id]');
    if (!row) return;
    state.profileId = row.dataset.id.toLowerCase();
    pushRoute();
  };
}

function renderProfile(item) {
  if (!item) {
    document.getElementById('app').innerHTML = '<div class="panel"><h3>Resource not found</h3><button class="btn" id="goHome">Return Home</button></div>';
    document.getElementById('goHome').onclick = () => { state.profileId = null; state.tab = 'home'; pushRoute(); };
    return;
  }
  recordRecent(item.uuid);
  const isPinned = getStored('indranet_pins').includes(item.uuid.toLowerCase());
  const series = getSeriesSiblings(item);
  const sIdx = series.findIndex(s => s.item.uuid.toLowerCase() === item.uuid.toLowerCase());
  const seriesHtml = series.length > 1
    ? '<div class="panel" style="border-color:rgba(99,102,241,0.35)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<strong style="font-size:13.5px;color:#c7d2fe">Series Pipeline ('+(sIdx+1)+' of '+series.length+')</strong>' +
          '<div style="display:flex;gap:8px">' +
            (sIdx > 0 ? '<button class="btn" data-jump="'+esc(series[sIdx-1].item.uuid)+'">← Prev Step</button>' : '') +
            (sIdx < series.length - 1 ? '<button class="btn" data-jump="'+esc(series[sIdx+1].item.uuid)+'">Next Step →</button>' : '') +
            '<button class="btn btn-primary" id="copySeriesBtn">Copy Full Series Bundle</button>' +
          '</div>' +
        '</div>' +
        '<div class="series-bar">' +
          series.map(s => '<button class="series-pill'+(s.item.uuid.toLowerCase()===item.uuid.toLowerCase()?' active':'')+'" data-jump="'+esc(s.item.uuid)+'">'+esc(s.step+'. '+s.item.title.replace(/^#?[A-Za-z\s]+\d+\s*/,''))+'</button>').join('') +
        '</div>' +
      '</div>'
    : '';
  const filesHtml = (item.additional_files||[]).length
    ? '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">' +
        '<h3 style="margin:0;color:var(--text-bright)">Additional Files ('+item.additional_files.length+')</h3>' +
        '<button class="btn btn-primary" id="copyBundleBtn">Copy Prompt + Attachments</button>' +
      '</div>' +
      item.additional_files.map((f, idx) => {
        const fname = f.file || f.name;
        const dlUrl = '/api/file?name=' + encodeURIComponent(fname);
        const isZip = /\.zip$/i.test(fname);
        return '<div class="file-row" style="flex-direction:column;align-items:stretch;gap:8px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div><strong>'+esc(f.name || f.file)+'</strong> <span style="color:var(--muted);font-size:12px">('+(f.bytes||0)+' bytes)</span></div>' +
            '<div style="display:flex;gap:8px">' +
              '<button class="btn" data-preview="'+esc(fname)+'" data-pidx="'+idx+'">'+(isZip ? 'Inspect ZIP' : 'Preview')+'</button>' +
              '<a class="btn btn-primary" href="'+dlUrl+'" download>Download</a>' +
            '</div>' +
          '</div>' +
          '<div id="fprev-'+idx+'" style="display:none"></div>' +
        '</div>';
      }).join('') + '</div>'
    : '';
  const bannerHtml = item.thumb
    ? '<img src="'+item.thumb+'" style="width:100%;max-height:220px;object-fit:cover;border-radius:var(--radius);border:1px solid var(--border);margin-bottom:16px" />'
    : '';
  document.getElementById('app').innerHTML =
    '<div class="breadcrumb"><a id="bcBack">← Back to '+esc(state.tab === 'home' ? item.type : state.tab)+'</a><span>/</span><span>'+esc(item.title)+'</span></div>' +
    seriesHtml +
    bannerHtml +
    '<div class="panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
        '<div><h1 style="margin:0;font-size:22px;color:var(--text-bright)">'+esc(item.title)+'</h1>' +
        '<div style="color:var(--muted);font-size:13px;margin-top:8px"><span class="pill">'+esc(item.type)+'</span> · Version <strong>'+esc(item.version)+'</strong> · UUID <code>'+esc(item.uuid)+'</code></div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="pinBtn">'+(isPinned ? '★ Pinned' : '☆ Pin')+'</button><button class="btn btn-primary" id="copyBtn">Copy Prompt</button><button class="btn" id="jsonBtn">Copy JSON</button></div>' +
      '</div>' +
      (item.description ? '<p style="color:var(--text);line-height:1.55;margin-top:14px">'+esc(item.description)+'</p>' : '') +
      '<div class="tags" style="margin-top:12px">'+(item.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>' +
    '</div>' +
    filesHtml +
    '<div class="panel">' +
      '<div style="display:flex;gap:8px;margin-bottom:14px">' +
        '<button class="btn btn-primary" id="tabMd">Rendered Markdown</button>' +
        '<button class="btn" id="tabRaw">Raw Source</button>' +
        '<button class="btn" id="tabPlay">Test / Playground</button>' +
      '</div>' +
      '<div id="paneMd" class="md-view">'+renderMd(item.text || '(No text content)')+'</div>' +
      '<pre id="paneRaw" style="display:none">'+esc(item.text || '(No text content)')+'</pre>' +
      '<div id="panePlay" style="display:none">' +
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:6px">User Task / Input to test with this persona:</label>' +
        '<textarea id="playInput" placeholder="Enter your task or question here..."></textarea>' +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
          '<button class="btn btn-primary" id="copyChatBtn">Copy for Chat (System + User)</button>' +
          '<button class="btn" id="copyCliBtn">Copy persona_quick --llm Command</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.getElementById('bcBack').onclick = () => { state.profileId = null; if (state.tab === 'home') state.tab = item.type; pushRoute(); };
  document.getElementById('pinBtn').onclick = () => {
    const pinnedNow = togglePin(item.uuid);
    document.getElementById('pinBtn').textContent = pinnedNow ? '★ Pinned' : '☆ Pin';
  };
  for (const jb of document.querySelectorAll('[data-jump]')) {
    jb.onclick = () => { state.profileId = jb.dataset.jump.toLowerCase(); pushRoute(); };
  }
  const csBtn = document.getElementById('copySeriesBtn');
  if (csBtn) {
    csBtn.onclick = () => {
      const bundle = series.map(s => '## STEP ' + s.step + ': ' + s.item.title + '\\n' + (s.item.text || '')).join('\\n\\n---\\n\\n');
      navigator.clipboard.writeText(bundle);
      csBtn.textContent = 'Copied Series!';
      setTimeout(() => csBtn.textContent = 'Copy Full Series Bundle', 1400);
    };
  }
  for (const tg of document.querySelectorAll('.tag')) {
    tg.onclick = () => {
      state.profileId = null;
      state.tab = 'all';
      state.q = tg.textContent.trim().toLowerCase();
      document.getElementById('q').value = tg.textContent.trim();
      state.page = 1;
      pushRoute();
    };
  }
  const bundleBtn = document.getElementById('copyBundleBtn');
  if (bundleBtn) {
    bundleBtn.onclick = async () => {
      bundleBtn.textContent = 'Bundling...';
      let parts = ['### SYSTEM PROMPT (' + item.title + ')\\n' + (item.text || '')];
      for (const f of (item.additional_files || [])) {
        const fname = f.file || f.name;
        try {
          const r = await fetch('/api/file-preview?name=' + encodeURIComponent(fname));
          if (r.ok) {
            const d = await r.json();
            if (d.kind === 'text' && d.content) {
              parts.push('### ATTACHMENT: ' + fname + '\\n' + d.content);
            } else if (d.kind === 'zip' && Array.isArray(d.entries)) {
              parts.push('### ZIP ATTACHMENT: ' + fname + '\\nFiles: ' + d.entries.join(', '));
            }
          }
        } catch {}
      }
      navigator.clipboard.writeText(parts.join('\\n\\n---\\n\\n'));
      bundleBtn.textContent = 'Copied Bundle!';
      setTimeout(() => bundleBtn.textContent = 'Copy Prompt + Attachments', 1500);
    };
  }
  for (const btn of document.querySelectorAll('[data-preview]')) {
    btn.onclick = async () => {
      const idx = btn.dataset.pidx;
      const fname = btn.dataset.preview;
      const box = document.getElementById('fprev-' + idx);
      if (box.style.display === 'block') { box.style.display = 'none'; return; }
      box.style.display = 'block';
      box.innerHTML = '<div style="font-size:12px;color:var(--muted)">Loading preview...</div>';
      try {
        const r = await fetch('/api/file-preview?name=' + encodeURIComponent(fname));
        const d = await r.json();
        if (d.kind === 'image') {
          box.innerHTML = '<img src="'+d.url+'" style="max-width:100%;max-height:360px;border-radius:8px;border:1px solid var(--border)" />';
        } else if (d.kind === 'text') {
          box.innerHTML = '<pre style="max-height:360px;margin:0">'+esc(d.content)+'</pre>';
        } else if (d.kind === 'zip') {
          box.innerHTML = '<div style="font-size:12.5px;color:var(--muted);margin-bottom:6px">ZIP Contents ('+d.entries.length+' files):</div>' +
            d.entries.map((en, ei) =>
              '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-bottom:1px solid var(--border);font-size:12.5px">' +
                '<code>'+esc(en)+'</code>' +
                (/\.(md|txt|json|yml|yaml|csv|js|py)$/i.test(en) ? '<button class="btn" style="padding:3px 8px;font-size:11.5px" data-zfile="'+esc(fname)+'" data-zentry="'+esc(en)+'" data-zout="zout-'+idx+'-'+ei+'">View</button>' : '') +
              '</div><div id="zout-'+idx+'-'+ei+'" style="display:none"></div>'
            ).join('');
          for (const zb of box.querySelectorAll('[data-zentry]')) {
            zb.onclick = async () => {
              const out = document.getElementById(zb.dataset.zout);
              if (out.style.display === 'block') { out.style.display = 'none'; return; }
              out.style.display = 'block';
              const zr = await fetch('/api/zip-entry?name=' + encodeURIComponent(zb.dataset.zfile) + '&entry=' + encodeURIComponent(zb.dataset.zentry));
              const zd = await zr.json();
              out.innerHTML = '<pre style="max-height:300px;margin:6px 0">'+esc(zd.content || zd.error || '')+'</pre>';
            };
          }
        } else {
          box.innerHTML = '<div style="font-size:12.5px;color:var(--muted)">'+esc(d.error || 'Preview unavailable')+'</div>';
        }
      } catch (e) {
        box.innerHTML = '<div style="font-size:12.5px;color:#f87171">Preview failed</div>';
      }
    };
  }
  document.getElementById('copyBtn').onclick = () => {
    navigator.clipboard.writeText(item.text || '');
    document.getElementById('copyBtn').textContent = 'Copied!';
    setTimeout(() => document.getElementById('copyBtn').textContent = 'Copy Prompt', 1200);
  };
  document.getElementById('jsonBtn').onclick = () => {
    navigator.clipboard.writeText(JSON.stringify(item, null, 2));
    document.getElementById('jsonBtn').textContent = 'Copied JSON!';
    setTimeout(() => document.getElementById('jsonBtn').textContent = 'Copy JSON', 1200);
  };
  const setTab = (which) => {
    ['Md','Raw','Play'].forEach(k => {
      document.getElementById('pane'+k).style.display = (k === which) ? 'block' : 'none';
      document.getElementById('tab'+k).classList.toggle('btn-primary', k === which);
    });
  };
  document.getElementById('tabMd').onclick = () => setTab('Md');
  document.getElementById('tabRaw').onclick = () => setTab('Raw');
  document.getElementById('tabPlay').onclick = () => setTab('Play');
  document.getElementById('copyChatBtn').onclick = () => {
    const userTask = document.getElementById('playInput').value.trim() || '[Your task here]';
    const bundle = '### SYSTEM PROMPT (' + item.title + ')\\n' + (item.text || '') + '\\n\\n### USER REQUEST\\n' + userTask;
    navigator.clipboard.writeText(bundle);
    document.getElementById('copyChatBtn').textContent = 'Copied Bundle!';
    setTimeout(() => document.getElementById('copyChatBtn').textContent = 'Copy for Chat (System + User)', 1400);
  };
  document.getElementById('copyCliBtn').onclick = () => {
    const userTask = (document.getElementById('playInput').value.trim() || 'your task').replace(/"/g, '\\\\"');
    const cmd = 'rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/persona_quick.py --llm --persona-uuid ' + item.uuid + ' "' + userTask + '"';
    navigator.clipboard.writeText(cmd);
    document.getElementById('copyCliBtn').textContent = 'Copied CLI!';
    setTimeout(() => document.getElementById('copyCliBtn').textContent = 'Copy persona_quick --llm Command', 1400);
  };
}

init();
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (urlObj.pathname === '/api/route') {
    const task = (urlObj.searchParams.get('task') || '').trim();
    const emit = urlObj.searchParams.get('emit') === '1';
    if (!task) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing task' }));
      return;
    }
    try {
      const script = path.join(__dirname, 'mcp', 'lib', 'persona_quick.py');
      const flag = emit ? '--emit-prompt' : '--llm';
      const out = execFileSync('python3', [script, '--plan', flag, task], { encoding: 'utf-8', timeout: 15000 });
      res.writeHead(200, { 'Content-Type': emit ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8' });
      res.end(out);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Routing failed' }));
    }
    return;
  }
  if (urlObj.pathname === '/api/items') {
    const data = loadCatalog();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
    return;
  }
  if (urlObj.pathname.startsWith('/api/thumb/')) {
    const fname = path.basename(decodeURIComponent(urlObj.pathname.slice('/api/thumb/'.length)));
    const absPath = path.resolve(THUMB_DIR, fname);
    if (!absPath.startsWith(THUMB_DIR) || !fs.existsSync(absPath)) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(fname).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.svg' ? 'image/svg+xml' : ext === '.gif' ? 'image/gif' : 'image/jpeg';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=3600' });
    fs.createReadStream(absPath).pipe(res);
    return;
  }
  if (urlObj.pathname === '/api/file-preview') {
    const name = urlObj.searchParams.get('name');
    const absPath = findAttachmentFile(path.basename(name || ''));
    if (!absPath || !fs.existsSync(absPath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File not found' }));
      return;
    }
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(absPath)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ kind: 'image', name: path.basename(absPath), url: '/api/file?inline=1&name=' + encodeURIComponent(path.basename(absPath)) }));
      return;
    }
    if (/\.zip$/i.test(absPath)) {
      try {
        const out = execFileSync('python3', ['-c', 'import sys,zipfile,json; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps([i.filename for i in z.infolist() if not i.is_dir()]))', absPath], { encoding: 'utf-8', timeout: 5000 });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ kind: 'zip', name: path.basename(absPath), entries: JSON.parse(out) }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Could not inspect ZIP' }));
      }
      return;
    }
    const content = fs.readFileSync(absPath, 'utf-8').slice(0, 120000);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ kind: 'text', name: path.basename(absPath), content }));
    return;
  }
  if (urlObj.pathname === '/api/zip-entry') {
    const name = urlObj.searchParams.get('name');
    const entry = urlObj.searchParams.get('entry');
    const absPath = findAttachmentFile(path.basename(name || ''));
    if (!absPath || !fs.existsSync(absPath) || !entry) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }
    try {
      const out = execFileSync('python3', ['-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode("utf-8", errors="replace")[:120000])', absPath, entry], { encoding: 'utf-8', timeout: 5000 });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ content: out }));
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Could not read ZIP entry' }));
    }
    return;
  }
  if (urlObj.pathname === '/api/file') {
    const name = urlObj.searchParams.get('name');
    const inline = urlObj.searchParams.get('inline') === '1';
    const absPath = findAttachmentFile(path.basename(name || ''));
    if (!absPath || !fs.existsSync(absPath)) {
      res.writeHead(404); res.end('File not found'); return;
    }
    const ext = path.extname(absPath).toLowerCase();
    const imgMime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.svg' ? 'image/svg+xml' : ext === '.gif' ? 'image/gif' : (ext === '.jpg' || ext === '.jpeg') ? 'image/jpeg' : null;
    if (inline && imgMime) {
      res.writeHead(200, { 'Content-Type': imgMime });
    } else {
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${path.basename(absPath)}"`,
      });
    }
    fs.createReadStream(absPath).pipe(res);
    return;
  }
  // SPA fallback for /, /?organizationTab=..., and /profile/<uuid>
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(HTML);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Indranet Local Mirror running at http://127.0.0.1:${PORT}`);
});
