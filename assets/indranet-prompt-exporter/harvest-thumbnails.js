#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE_DIR = __dirname;
const USER_DATA_DIR = path.join(BASE_DIR, 'browser_user_data');
const THUMB_DIR = path.join(BASE_DIR, 'exports', 'thumbnails');

const TABS = [
  ['Prompt', 'a8f26048-e0b4-467f-9713-0451a7d26af2'],
  ['App', '9b9216b7-0f29-4842-b02a-30b9fa1c7829'],
  ['Gallery', '2e6a6c80-77b9-4fa6-87f3-ce8ac27500b7'],
];

function extFromMime(ct = '') {
  if (ct.includes('png')) return '.png';
  if (ct.includes('webp')) return '.webp';
  if (ct.includes('svg')) return '.svg';
  if (ct.includes('gif')) return '.gif';
  return '.jpg';
}

async function main() {
  fs.mkdirSync(THUMB_DIR, { recursive: true });
  const ctx = await chromium.launchPersistentContext(USER_DATA_DIR, { headless: true });
  const page = ctx.pages()[0] || await ctx.newPage();

  let saved = 0;
  let skipped = 0;

  for (const [name, tabId] of TABS) {
    const url = `https://indranet.collaborative-dynamics.com/?organizationTab=${tabId}&rpp=1000&organization=7e92f936-9b8e-45c8-8b5d-eef5bc5457cd`;
    console.log(`\n=== Harvesting thumbnails from [${name}] ===`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(3500);

    // Scroll to trigger lazy-loaded card images
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 800) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    }).catch(() => {});
    await page.waitForTimeout(1500);

    const cardImgs = await page.evaluate(() => {
      const out = [];
      for (const a of document.querySelectorAll('a[href*="/profile/"], a[href*="/prompt/"]')) {
        const href = a.getAttribute('href') || '';
        const m = href.match(/\/(?:profile|prompt)\/([0-9a-f-]{20,})/i);
        if (!m) continue;
        const uuid = m[1].toLowerCase();
        const card = a.closest('article, [class*="card"], [class*="Card"], li, div') || a.parentElement;
        const img = (card && card.querySelector('img')) || a.querySelector('img');
        if (img && img.src) {
          out.push({ uuid, src: img.src });
        }
      }
      const uniq = new Map();
      for (const x of out) if (!uniq.has(x.uuid)) uniq.set(x.uuid, x);
      return [...uniq.values()];
    }).catch(() => []);

    console.log(`Found ${cardImgs.length} card image(s) on [${name}].`);

    for (const { uuid, src } of cardImgs) {
      const existing = fs.readdirSync(THUMB_DIR).find(f => f.startsWith(uuid + '.'));
      if (existing) {
        skipped++;
        continue;
      }
      try {
        if (src.startsWith('data:image/')) {
          const match = src.match(/^data:(image\/[a-z0-9+.-]+);base64,(.+)$/i);
          if (match) {
            const ext = extFromMime(match[1]);
            fs.writeFileSync(path.join(THUMB_DIR, uuid + ext), Buffer.from(match[2], 'base64'));
            saved++;
          }
        } else if (/^https?:\/\//i.test(src)) {
          const resp = await page.context().request.get(src, { timeout: 15000 });
          if (resp.ok()) {
            const ct = resp.headers()['content-type'] || '';
            const ext = extFromMime(ct);
            const buf = await resp.body();
            if (buf.length > 100) {
              fs.writeFileSync(path.join(THUMB_DIR, uuid + ext), buf);
              saved++;
            }
          }
        }
      } catch {}
    }
  }

  await ctx.close();
  console.log(`\nThumbnail harvest complete. Saved: ${saved}, Skipped existing: ${skipped}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
