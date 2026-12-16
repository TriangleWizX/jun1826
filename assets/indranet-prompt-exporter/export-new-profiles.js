#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE_DIR = __dirname;
const USER_DATA_DIR = path.join(BASE_DIR, 'browser_user_data');
const EXPORTS_DIR = path.join(BASE_DIR, 'exports');
const INDEX_PATH = path.join(EXPORTS_DIR, 'index.json');
const OUT_ROOT = path.join(BASE_DIR, 'new-profiles');

const TABS = {
  Prompt: 'a8f26048-e0b4-467f-9713-0451a7d26af2',
  App: '9b9216b7-0f29-4842-b02a-30b9fa1c7829',
  Workflow: '68342ebc-4532-480c-be4f-ec2338af74b1',
  File: '48d78b13-2a6f-4367-9712-730471c03c78',
  Gallery: '2e6a6c80-77b9-4fa6-87f3-ce8ac27500b7',
  Item: '2dfa5bc4-64c0-43f1-923f-1e81fe5cf8ed',
  LLMConfig: 'f8480337-4d6c-41f9-9ba2-7a6442666d50',
  Changelog: '8b7ed32e-c2ee-42b3-a4c8-3e08a3809802',
  LLM: '319f5dc2-214c-4a35-ba79-8f5846c5abce',
  LLMProvider: '06e0c2b0-e3f6-4f02-9994-f60cfd55da54',
  ResourceType: '01882144-94ec-48c5-b830-611c4f6330da',
  Service: '973de854-5d02-43e2-a323-7b636cb75130',
  Group: '5cb6df8b-e0a1-4839-9712-c270369c8e81',
  Role: '6a0ffb0b-f45a-42d4-9264-7ee26e9bf289',
  PermissionScope: '8ff5fd64-cd41-4d59-a407-c81c1b59ecd2',
  Conversation: '4416ae24-82a6-4598-a5c8-6cd5e31e809d',
  DiscordCommand: 'a17e542d-803a-498c-87b6-ddfd877760b2',
  DiscordRole: 'b1d6ec1b-28f3-48fb-a4d6-4892421f2335',
  Survey: 'a2ca511f-1304-4011-a629-c4fe8ec59a93',
  SurveySubmission: '9339ce56-608d-4a6a-9a94-1ce5dd714796',
  ResourceURLShortener: '992c9284-23d0-4edf-83fe-15547d08e8de',
};

function safeName(str, fallback = 'item') {
  if (!str) return fallback;
  return String(str).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._]+|[._]+$/g, '').substring(0, 100) || fallback;
}

function getAlreadyExported(typeDir) {
  const done = new Set();
  if (!fs.existsSync(typeDir)) return done;
  for (const d of fs.readdirSync(typeDir)) {
    const pJson = path.join(typeDir, d, 'prompt.json');
    if (fs.existsSync(pJson)) {
      try {
        const doc = JSON.parse(fs.readFileSync(pJson, 'utf-8'));
        if (doc.uuid) done.add(doc.uuid.toLowerCase());
      } catch {}
    }
  }
  return done;
}

async function main() {
  const argTabs = process.argv.find(a => a.startsWith('--tabs='));
  const selectedNames = argTabs ? argTabs.slice(7).split(',') : ['Prompt', 'App', 'Workflow'];

  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
  const localUuids = new Set((Array.isArray(index) ? index : index.prompts).map(p => (p.uuid || '').toLowerCase()).filter(Boolean));

  const ctx = await chromium.launchPersistentContext(USER_DATA_DIR, {
    headless: true,
    acceptDownloads: true,
    viewport: { width: 1280, height: 800 },
  });
  const page = ctx.pages()[0] || await ctx.newPage();

  let totalSaved = 0;
  let totalFailed = 0;

  for (const tabName of selectedNames) {
    const tabId = TABS[tabName];
    if (!tabId) continue;

    const typeDir = path.join(OUT_ROOT, tabName.toLowerCase());
    fs.mkdirSync(typeDir, { recursive: true });
    const doneUuids = getAlreadyExported(typeDir);

    const seenAll = new Map();
    for (let pageNum = 1; pageNum <= 10; pageNum++) {
      const listUrl = `https://indranet.collaborative-dynamics.com/?organizationTab=${tabId}&rpp=1000&page=${pageNum}&organization=7e92f936-9b8e-45c8-8b5d-eef5bc5457cd`;
      console.log(`\n=== Scanning [${tabName}] page ${pageNum} ===`);
      await page.goto(listUrl, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
      await page.waitForTimeout(3500);

      const pageItems = await page.evaluate(() => {
        const seen = new Map();
        for (const a of document.querySelectorAll('a[href*="/profile/"]')) {
          const href = a.getAttribute('href') || '';
          const m = href.match(/\/profile\/([0-9a-f-]{20,})/i);
          if (m) {
            const uuid = m[1].toLowerCase();
            if (!seen.has(uuid)) {
              seen.set(uuid, { uuid, href });
            }
          }
        }
        return [...seen.values()];
      }).catch(() => []);

      let addedOnPage = 0;
      for (const it of pageItems) {
        if (!seenAll.has(it.uuid)) {
          seenAll.set(it.uuid, it);
          addedOnPage++;
        }
      }
      if (addedOnPage === 0 || pageItems.length < 1000) break;
    }
    const items = [...seenAll.values()];

    const toFetch = items.filter(it => !localUuids.has(it.uuid) && !doneUuids.has(it.uuid));
    console.log(`Found ${items.length} remote items in [${tabName}]; ${toFetch.length} new to export.`);

    for (let i = 0; i < toFetch.length; i++) {
      const it = toFetch[i];
      const fullUrl = new URL(it.href, 'https://indranet.collaborative-dynamics.com').toString();
      try {
        await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 35000 }).catch(() => {});
        await page.waitForFunction(
          () => !document.body.innerText.includes('Preparing redirect') && document.body.innerText.trim().length > 40,
          { timeout: 15000 }
        ).catch(() => {});
        await page.waitForTimeout(1500);

        const extracted = await page.evaluate(() => {
          const h1 = document.querySelector('h1, h2');
          const title = h1 ? h1.innerText.trim() : document.title;
          const bodyText = document.body.innerText || '';
          const codeBlocks = Array.from(document.querySelectorAll('pre, code, textarea'))
            .map(el => el.value || el.innerText || '')
            .filter(t => t.trim().length > 20);
          return {
            title,
            text: codeBlocks.join('\n\n---\n\n') || bodyText,
            rawBody: bodyText.slice(0, 50000),
          };
        });

        if (extracted.title === 'Something went wrong' || extracted.rawBody.includes('User not found in organization')) {
          console.error(`\n[AUTH/SESSION ERROR] Page returned "Something went wrong" / session expired on ${it.uuid}. Stopping so you can re-authenticate.`);
          await ctx.close();
          process.exit(2);
        }

        const folderName = `${safeName(extracted.title, it.uuid)}_${it.uuid.slice(0, 8)}`;
        const itemDir = path.join(typeDir, folderName);
        fs.mkdirSync(itemDir, { recursive: true });

        // Try downloading any attached files (excluding Indranet support error files)
        const addFiles = [];
        const dlControls = page.locator('a[download], a[href*=".zip"], a[href*="download"], button:has-text("Download"):not(:has-text("support file"))');
        const dlCount = await dlControls.count().catch(() => 0);
        for (let d = 0; d < Math.min(dlCount, 5); d++) {
          try {
            const [download] = await Promise.all([
              page.waitForEvent('download', { timeout: 8000 }).catch(() => null),
              dlControls.nth(d).click({ timeout: 5000 }).catch(() => {}),
            ]);
            if (download) {
              const fail = await download.failure();
              if (!fail) {
                const fname = safeName(download.suggestedFilename(), `file-${d}`);
                const bytes = fs.readFileSync(await download.path());
                const addDir = path.join(itemDir, 'additional-files');
                fs.mkdirSync(addDir, { recursive: true });
                fs.writeFileSync(path.join(addDir, fname), bytes);
                addFiles.push({ file: fname, bytes: bytes.length });
              }
            }
          } catch {}
        }

        const record = {
          uuid: it.uuid,
          resource_type: tabName,
          title: extracted.title,
          url: fullUrl,
          text: extracted.text,
          additional_files: addFiles,
          scraped_at: new Date().toISOString(),
        };
        fs.writeFileSync(path.join(itemDir, 'prompt.json'), JSON.stringify(record, null, 2));
        fs.writeFileSync(path.join(itemDir, 'README.md'), `# ${record.title}\n\n- UUID: ${record.uuid}\n- Type: ${tabName}\n- URL: ${record.url}\n\n\`\`\`\n${record.text}\n\`\`\`\n`);
        totalSaved++;
        if ((i + 1) % 10 === 0 || i === toFetch.length - 1) {
          console.log(`  [${tabName}] ${i + 1}/${toFetch.length} saved (${record.title}) [${addFiles.length} files]`);
        }
      } catch (err) {
        totalFailed++;
        console.log(`  ✗ [${tabName}] ${it.uuid}: ${err.message.split('\n')[0]}`);
      }
    }
  }

  await ctx.close();
  console.log(`\nDone. Total saved: ${totalSaved}, Total failed: ${totalFailed}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
