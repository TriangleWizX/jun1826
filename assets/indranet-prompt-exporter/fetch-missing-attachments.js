#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE_DIR = __dirname;
const EXPORTS_DIR = path.join(BASE_DIR, 'exports');
const USER_DATA_DIR = path.join(BASE_DIR, 'browser_user_data');
const INDEX_PATH = path.join(EXPORTS_DIR, 'index.json');

const { createHash } = require('node:crypto');
const { setTimeout: wait } = require('node:timers/promises');
const origin = 'https://indranet.collaborative-dynamics.com';

function checkedPath(dir, name) {
  if (!name || name === '.' || name === '..' || path.basename(name) !== name) {
    throw Error('Invalid export path component');
  }
  const file = path.join(dir, name);
  if (fs.existsSync(file) && fs.lstatSync(file).isSymbolicLink()) {
    throw Error('Unexpected symlink in export path');
  }
  return file;
}

function matches(bytes, receipt) {
  return bytes.length > 0 && bytes.length === receipt.bytes &&
    createHash('sha256').update(bytes).digest('hex') === receipt.sha256;
}

function destination(prompt, receipt) {
  const dir = checkedPath(EXPORTS_DIR, prompt._folderName || prompt.uuid);
  const folder = checkedPath(dir, 'additional-files');
  const name = receipt.file || receipt.name;
  const file = checkedPath(folder, name);
  if (!fs.existsSync(file)) return file;
  if (matches(fs.readFileSync(file), receipt)) return null;
  const replacement = checkedPath(checkedPath(folder, 'verified'), name);
  if (!fs.existsSync(replacement)) return replacement;
  if (matches(fs.readFileSync(replacement), receipt)) return null;
  throw Error('Both attachment paths contain conflicting data');
}

async function main() {
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const tasks = [];
  for (const prompt of Array.isArray(index) ? index : index.prompts) {
    for (const receipt of prompt.additional_files || []) {
      if (!receipt.name || !Number.isSafeInteger(receipt.bytes) ||
          !/^[a-f0-9]{64}$/.test(receipt.sha256)) {
        throw Error('Missing attachment identity for ' + prompt.uuid);
      }
      const target = destination(prompt, receipt);
      if (target) tasks.push({ prompt, receipt, target });
    }
  }
  console.log('Attachments needing recovery:', tasks.length);
  if (!tasks.length || process.argv.includes('--audit-only')) return;

  const context = await chromium.launchPersistentContext(USER_DATA_DIR, {
    headless: true, acceptDownloads: true,
  });
  try {
    const page = await context.newPage();
    for (const { prompt, receipt, target } of tasks) {
      const url = new URL(prompt.url);
      const expected = '/' + prompt.uuid;
      if (url.origin !== origin || !url.pathname.endsWith(expected)) {
        throw Error('Unexpected prompt URL for ' + prompt.uuid);
      }
      await wait(61000);
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (!response || !response.ok()) throw Error('Profile unavailable for ' + prompt.uuid);
      await wait(61000);
      const current = new URL(page.url());
      if (current.origin !== origin || !current.pathname.endsWith(expected)) {
        throw Error('Profile changed during recovery');
      }
      const name = receipt.name.trim().replace(/\s+/g, ' ');
      const control = page.getByRole('button', { name, exact: true })
        .or(page.getByRole('link', { name, exact: true }));
      if (await control.count() !== 1) throw Error('Missing or ambiguous attachment for ' + prompt.uuid);
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 30000 }),
        control.click(),
      ]);
      const bytes = fs.readFileSync(await download.path());
      if (!matches(bytes, receipt)) throw Error('Attachment receipt mismatch for ' + prompt.uuid);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes, { flag: 'wx' });
      console.log('Verified attachment for', prompt.uuid);
    }
  } finally {
    await context.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
