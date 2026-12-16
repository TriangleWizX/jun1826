#!/usr/bin/env node
/**
 * QA verifier for machine-readable article dates in built dist/ HTML files.
 *
 * Checks:
 *  1. All <script type="application/ld+json"> blocks parse as valid JSON.
 *  2. At least one JSON-LD node has @type of Article, BlogPosting, NewsArticle,
 *     or TechArticle with valid ISO-8601 datePublished and dateModified.
 *  3. <meta property="article:published_time"> and
 *     <meta property="article:modified_time"> exist with valid ISO-8601 content.
 *
 * Usage:
 *   node scripts/qa-article-dates.mjs
 *   node scripts/qa-article-dates.mjs --report path/to/xlsx_dump.json
 *   node scripts/qa-article-dates.mjs --dist dist --report path/to/xlsx_dump.json
 */

import fs from "node:fs";
import path from "node:path";

const ISO_8601_RE =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/;

const ARTICLE_TYPES = new Set([
  "Article",
  "BlogPosting",
  "NewsArticle",
  "TechArticle",
]);

const DEFAULT_RECURSIVE_DIRS = [
  "bjj-glossary",
  "blog",
  "sources",
  "research",
];

const DEFAULT_SINGLE_FILES = [
  "evidence/index.html",
  "parents-guide-kids-bjj/index.html",
  "athlete-cross-training/index.html",
];

function printUsage() {
  console.log(
    [
      "Usage: node scripts/qa-article-dates.mjs [options]",
      "",
      "Options:",
      "  --report <path>  Path to extracted Excel JSON dump (sheet1.xml, col 2 = URL)",
      "  --dist <path>    Path to built dist directory (default: ./dist)",
      "  -h, --help       Show this help message",
    ].join("\n")
  );
}

function parseArgs(argv) {
  let reportPath = null;
  let distDir = path.resolve(process.cwd(), "dist");

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printUsage();
      process.exit(0);
    } else if (arg === "--report") {
      if (i + 1 >= argv.length) {
        console.error("Error: --report requires a file path argument.");
        process.exit(2);
      }
      reportPath = path.resolve(process.cwd(), argv[++i]);
    } else if (arg.startsWith("--report=")) {
      reportPath = path.resolve(process.cwd(), arg.slice("--report=".length));
    } else if (arg === "--dist") {
      if (i + 1 >= argv.length) {
        console.error("Error: --dist requires a directory path argument.");
        process.exit(2);
      }
      distDir = path.resolve(process.cwd(), argv[++i]);
    } else if (arg.startsWith("--dist=")) {
      distDir = path.resolve(process.cwd(), arg.slice("--dist=".length));
    } else {
      console.error(`Error: Unknown argument "${arg}".`);
      printUsage();
      process.exit(2);
    }
  }

  return { reportPath, distDir };
}

function isValidIsoDate(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!ISO_8601_RE.test(trimmed)) return false;
  return !Number.isNaN(Date.parse(trimmed));
}

function walkHtmlFiles(dirPath, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(fullPath, out);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      out.push(fullPath);
    }
  }
  return out;
}

function resolveUrlToDistFile(rawUrl, distDir) {
  let pathname = rawUrl.trim();
  if (/^https?:\/\//i.test(pathname)) {
    const parsed = new URL(pathname);
    pathname = parsed.pathname;
  }

  const clean = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!clean) {
    const rootIndex = path.join(distDir, "index.html");
    return fs.existsSync(rootIndex) ? rootIndex : null;
  }

  if (clean.endsWith(".html")) {
    const direct = path.join(distDir, clean);
    return fs.existsSync(direct) ? direct : null;
  }

  const asIndex = path.join(distDir, clean, "index.html");
  if (fs.existsSync(asIndex)) return asIndex;

  const asHtml = path.join(distDir, `${clean}.html`);
  if (fs.existsSync(asHtml)) return asHtml;

  return null;
}

function collectTargetsFromReport(reportPath, distDir) {
  if (!fs.existsSync(reportPath)) {
    console.error(`Error: Report file not found: ${reportPath}`);
    process.exit(2);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  } catch (err) {
    console.error(`Error: Failed to parse report JSON (${reportPath}): ${err.message}`);
    process.exit(2);
  }

  const rows = data["xl/worksheets/sheet1.xml"];
  if (!Array.isArray(rows) || rows.length < 2) {
    console.error(
      `Error: Report JSON missing expected "xl/worksheets/sheet1.xml" rows.`
    );
    process.exit(2);
  }

  const existing = [];
  const missing = [];
  const seen = new Set();

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;
    const rawUrl = typeof row[2] === "string" ? row[2].trim() : "";
    if (!rawUrl || seen.has(rawUrl)) continue;
    seen.add(rawUrl);

    const filePath = resolveUrlToDistFile(rawUrl, distDir);
    if (filePath) {
      existing.push({ label: rawUrl, filePath });
    } else {
      missing.push(rawUrl);
    }
  }

  return { existing, missing };
}

function collectDefaultTargets(distDir) {
  const existing = [];
  const missing = [];
  const seen = new Set();

  for (const relDir of DEFAULT_RECURSIVE_DIRS) {
    const fullDir = path.join(distDir, relDir);
    if (!fs.existsSync(fullDir)) {
      missing.push(path.join(relDir, "**"));
      continue;
    }
    const files = walkHtmlFiles(fullDir).sort();
    for (const filePath of files) {
      if (seen.has(filePath)) continue;
      seen.add(filePath);
      existing.push({ label: path.relative(distDir, filePath), filePath });
    }
  }

  for (const relFile of DEFAULT_SINGLE_FILES) {
    const fullPath = path.join(distDir, relFile);
    if (fs.existsSync(fullPath)) {
      if (!seen.has(fullPath)) {
        seen.add(fullPath);
        existing.push({ label: relFile, filePath: fullPath });
      }
    } else {
      missing.push(relFile);
    }
  }

  return { existing, missing };
}

function extractJsonLdBlocks(html) {
  const blocks = [];
  const re =
    /<script\b[^>]*\btype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html)) !== null) {
    blocks.push(match[1].trim());
  }
  return blocks;
}

function collectJsonLdNodes(value, out = []) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonLdNodes(item, out);
    }
    return out;
  }

  out.push(value);
  if (Array.isArray(value["@graph"])) {
    collectJsonLdNodes(value["@graph"], out);
  }
  for (const key of Object.keys(value)) {
    if (key === "@graph") continue;
    const child = value[key];
    if (child && typeof child === "object") {
      collectJsonLdNodes(child, out);
    }
  }
  return out;
}

function nodeHasArticleType(node) {
  const typeVal = node?.["@type"];
  if (typeof typeVal === "string") {
    return ARTICLE_TYPES.has(typeVal);
  }
  if (Array.isArray(typeVal)) {
    return typeVal.some((t) => typeof t === "string" && ARTICLE_TYPES.has(t));
  }
  return false;
}

function parseMetaTags(html) {
  const metas = [];
  const tagRe = /<meta\b[^>]*>/gi;
  const attrRe =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;

  let tagMatch;
  while ((tagMatch = tagRe.exec(html)) !== null) {
    const tagStr = tagMatch[0];
    const attrs = {};
    let attrMatch;
    attrRe.lastIndex = 0;
    while ((attrMatch = attrRe.exec(tagStr)) !== null) {
      const name = attrMatch[1].toLowerCase();
      const val = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
      attrs[name] = val;
    }
    metas.push(attrs);
  }
  return metas;
}

function validateHtmlFile(filePath) {
  const html = fs.readFileSync(filePath, "utf8");
  const errors = [];

  // 1. Parse all JSON-LD blocks
  const blocks = extractJsonLdBlocks(html);
  const allNodes = [];

  if (blocks.length === 0) {
    errors.push("No <script type=\"application/ld+json\"> blocks found");
  } else {
    blocks.forEach((raw, idx) => {
      try {
        const parsed = JSON.parse(raw);
        collectJsonLdNodes(parsed, allNodes);
      } catch (err) {
        errors.push(`Invalid JSON-LD in block #${idx + 1}: ${err.message}`);
      }
    });
  }

  // 2. Verify Article-type JSON-LD node with valid ISO-8601 datePublished & dateModified
  const articleNodes = allNodes.filter(nodeHasArticleType);
  if (articleNodes.length === 0) {
    errors.push(
      "Missing JSON-LD node with @type of Article, BlogPosting, NewsArticle, or TechArticle"
    );
  } else {
    const hasValidDates = articleNodes.some(
      (node) =>
        isValidIsoDate(node.datePublished) && isValidIsoDate(node.dateModified)
    );
    if (!hasValidDates) {
      const sample = articleNodes[0];
      errors.push(
        `Article JSON-LD missing valid ISO-8601 datePublished/dateModified (datePublished=${JSON.stringify(
          sample.datePublished ?? null
        )}, dateModified=${JSON.stringify(sample.dateModified ?? null)})`
      );
    }
  }

  // 3. Verify meta property="article:published_time" and "article:modified_time"
  const metas = parseMetaTags(html);
  const publishedMeta = metas.find(
    (m) => m.property === "article:published_time"
  );
  const modifiedMeta = metas.find(
    (m) => m.property === "article:modified_time"
  );

  if (!publishedMeta) {
    errors.push('Missing <meta property="article:published_time">');
  } else if (!isValidIsoDate(publishedMeta.content)) {
    errors.push(
      `Invalid ISO-8601 content in article:published_time (${JSON.stringify(
        publishedMeta.content ?? null
      )})`
    );
  }

  if (!modifiedMeta) {
    errors.push('Missing <meta property="article:modified_time">');
  } else if (!isValidIsoDate(modifiedMeta.content)) {
    errors.push(
      `Invalid ISO-8601 content in article:modified_time (${JSON.stringify(
        modifiedMeta.content ?? null
      )})`
    );
  }

  return errors;
}

function main() {
  const { reportPath, distDir } = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(distDir)) {
    console.error(`Error: dist directory not found: ${distDir}`);
    process.exit(2);
  }

  const { existing, missing } = reportPath
    ? collectTargetsFromReport(reportPath, distDir)
    : collectDefaultTargets(distDir);

  let passed = 0;
  const failures = [];

  for (const target of existing) {
    const errors = validateHtmlFile(target.filePath);
    if (errors.length === 0) {
      passed += 1;
    } else {
      failures.push({
        label: target.label,
        relPath: path.relative(distDir, target.filePath),
        errors,
      });
    }
  }

  console.log("=== QA Article Dates Report ===");
  console.log(
    `Mode: ${reportPath ? `report (${reportPath})` : "default dist article paths"}`
  );
  console.log(`Total checked: ${existing.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failures.length}`);
  console.log(`Missing from dist/: ${missing.length}`);

  if (missing.length > 0) {
    console.log("\nMissing from dist/:");
    for (const item of missing) {
      console.log(`  - ${item}`);
    }
  }

  if (failures.length > 0) {
    console.log("\nFailures:");
    for (const fail of failures) {
      console.log(`  - ${fail.label} (${fail.relPath})`);
      for (const err of fail.errors) {
        console.log(`      * ${err}`);
      }
    }
    process.exit(1);
  }

  process.exit(0);
}

main();
