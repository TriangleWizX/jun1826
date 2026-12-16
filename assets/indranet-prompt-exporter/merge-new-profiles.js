#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const EXPORTS_DIR = path.join(__dirname, 'exports');
const INDEX_PATH = path.join(EXPORTS_DIR, 'index.json');
const NEW_ROOT = path.join(__dirname, 'new-profiles');

function main() {
  const raw = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
  const isArray = Array.isArray(raw);
  const existing = isArray ? raw : (raw.prompts || []);
  const byUuid = new Map();
  for (const p of existing) {
    if (p.uuid) byUuid.set(p.uuid.toLowerCase(), p);
  }

  let added = 0;
  if (fs.existsSync(NEW_ROOT)) {
    for (const typeName of fs.readdirSync(NEW_ROOT)) {
      const typeDir = path.join(NEW_ROOT, typeName);
      if (!fs.statSync(typeDir).isDirectory()) continue;
      for (const itemFolder of fs.readdirSync(typeDir)) {
        const pJson = path.join(typeDir, itemFolder, 'prompt.json');
        if (!fs.existsSync(pJson)) continue;
        try {
          const doc = JSON.parse(fs.readFileSync(pJson, 'utf-8'));
          const uuid = (doc.uuid || '').toLowerCase();
          if (!uuid || byUuid.has(uuid)) continue;
          byUuid.set(uuid, {
            uuid: doc.uuid,
            title: doc.title || itemFolder,
            version: doc.version || 'v1.0.0',
            url: doc.url || '',
            text: doc.text || '',
            tags: doc.tags || [typeName],
            additional_files: doc.additional_files || [],
            resource_type: doc.resource_type || typeName,
            source_path: path.relative(EXPORTS_DIR, pJson),
          });
          added++;
        } catch {}
      }
    }
  }

  const merged = [...byUuid.values()];
  const out = isArray ? merged : { ...raw, prompts: merged, total: merged.length, updated_at: new Date().toISOString() };
  fs.writeFileSync(INDEX_PATH, JSON.stringify(out, null, 2));
  console.log(`Merged ${added} new item(s) into index.json. Total entries: ${merged.length}`);
}

main();
