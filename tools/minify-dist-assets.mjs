#!/usr/bin/env node
// Post-build minifier for referenced CSS and JS assets in dist/.
// Runs after build-*-styles.mjs so all page-delivery and fingerprinted assets are minified safely via esbuild.

import fs from 'node:fs/promises';
import path from 'node:path';
import { transform } from 'esbuild';

const DIST_ROOT = path.resolve('dist');

async function walkHtml(dir, out = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkHtml(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function resolveDistAsset(href) {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return null;
  const clean = href.split(/[?#]/)[0];
  const full = path.resolve(DIST_ROOT, '.' + clean);
  if (!full.startsWith(DIST_ROOT + path.sep)) return null;
  return full;
}

function isAlreadyMinified(content) {
  const lines = content.split('\n');
  if (lines.length <= 5) return true;
  const avgLen = content.length / lines.length;
  return avgLen > 200;
}

const htmlFiles = await walkHtml(DIST_ROOT);
const assetPaths = new Set();

const cssLinkRe = /<link\b[^>]*\bhref=["']([^"']+\.css(?:[?#][^"']*)?)["'][^>]*>/gi;
const jsScriptRe = /<script\b[^>]*\bsrc=["']([^"']+\.js(?:[?#][^"']*)?)["'][^>]*>/gi;

for (const file of htmlFiles) {
  const html = await fs.readFile(file, 'utf8');
  for (const m of html.matchAll(cssLinkRe)) {
    const p = resolveDistAsset(m[1]);
    if (p) assetPaths.add(p);
  }
  for (const m of html.matchAll(jsScriptRe)) {
    const p = resolveDistAsset(m[1]);
    if (p) assetPaths.add(p);
  }
}

let cssMinified = 0;
let jsMinified = 0;
let bytesBefore = 0;
let bytesAfter = 0;

for (const file of [...assetPaths].sort()) {
  let raw;
  try {
    raw = await fs.readFile(file, 'utf8');
  } catch {
    continue;
  }
  if (isAlreadyMinified(raw)) continue;

  const isCss = file.endsWith('.css');
  const loader = isCss ? 'css' : 'js';
  const result = await transform(raw, {
    loader,
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
  });

  if (result.code.length < raw.length) {
    await fs.writeFile(file, result.code, 'utf8');
    bytesBefore += Buffer.byteLength(raw);
    bytesAfter += Buffer.byteLength(result.code);
    if (isCss) cssMinified++;
    else jsMinified++;
  }
}

console.log(
  `Minified referenced dist assets: ${cssMinified} CSS, ${jsMinified} JS (${bytesBefore} -> ${bytesAfter} bytes, saved ${bytesBefore - bytesAfter} bytes)`
);
