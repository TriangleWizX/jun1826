#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE_DIR = __dirname;
const USER_DATA_DIR = path.join(BASE_DIR, 'browser_user_data');
const INDEX_PATH = path.join(BASE_DIR, 'exports', 'index.json');
const START_URL = 'https://indranet.collaborative-dynamics.com/account?userOrganizationUUID=7e92f936-9b8e-45c8-8b5d-eef5bc5457cd&organizationTab=org_prompt&rpp=1000';

async function main() {
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
  const localPrompts = Array.isArray(index) ? index : (index.prompts || []);
  const localUuids = new Set(localPrompts.map(p => (p.uuid || '').toLowerCase()).filter(Boolean));
  console.log('Local index.json UUIDs:', localUuids.size);

  const ctx = await chromium.launchPersistentContext(USER_DATA_DIR, { headless: true });
  const page = ctx.pages()[0] || await ctx.newPage();

  await page.goto(START_URL, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(3000);

  const tabs = await page.evaluate(() => {
    const seen = new Set();
    const out = [];
    for (const el of document.querySelectorAll('a[href*="organizationTab="]')) {
      const text = (el.innerText || '').trim().replace(/\s+/g, ' ');
      const href = el.getAttribute('href') || '';
      if (text && href && !seen.has(href)) {
        seen.add(href);
        out.push({ text, href });
      }
    }
    return out;
  });

  console.log('\nAll sidebar tabs (' + tabs.length + '):');
  for (const t of tabs) console.log('  ' + t.text + ' -> ' + t.href);

  const targetTabs = tabs.filter(t => /^(Prompt|App|File|Resources|Gallery - Image)$/i.test(t.text));
  for (const t of targetTabs) {
    const url = new URL(t.href, 'https://indranet.collaborative-dynamics.com').toString();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(3000);

    const links = await page.evaluate(() => {
      const out = [];
      for (const a of document.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href') || '';
        const m = href.match(/\/([a-z-]+)\/([0-9a-f-]{20,})/i);
        if (m) out.push({ type: m[1].toLowerCase(), uuid: m[2].toLowerCase(), text: (a.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60) });
      }
      return out;
    });

    const uniq = new Map();
    for (const l of links) uniq.set(l.uuid, l);
    const missing = [...uniq.values()].filter(l => !localUuids.has(l.uuid));
    console.log('\nTab [' + t.text + ']: ' + uniq.size + ' remote items, ' + missing.length + ' not in local index.json');
    for (const m of missing.slice(0, 15)) {
      console.log('  - [' + m.type + '] ' + m.uuid + ' ' + m.text);
    }
  }

  await ctx.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
