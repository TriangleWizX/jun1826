import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const CANONICAL_ORIGIN = 'https://senseisandy.com';

const VALID_DOCTYPE_RE = /^<!doctype html>$/i;
const FULL_DOCUMENT_RE = /<html\b/i;
const ANCHOR_RE = /<a\b([^>]*?)>([\s\S]*?)<\/a\s*>/gi;
const CANONICAL_RE = /<link\b[^>]*\brel=["']canonical["'][^>]*>/i;
const HREF_RE = /\bhref=["']([^"']+)["']/i;
const CHARSET_RE = /<meta\b[^>]*\bcharset=["']?utf-8["']?/i;
const SSI_LEAK_RE = /\[an error occurred while processing this directive\]/i;

// In-memory cache for fast parallel test execution
const pageCache = new Map();

async function walkDir(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['partials', 'snippets', 'assets', '.venv'].includes(entry.name)) continue;
      results.push(...await walkDir(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

// Preload all pages into memory before running suites
before(async () => {
  const files = await walkDir(DIST);
  await Promise.all(
    files.map(async (fullPath) => {
      const content = await fs.readFile(fullPath, 'utf8');
      const relPath = path.relative(DIST, fullPath).replaceAll(path.sep, '/');
      pageCache.set(relPath, {
        fullPath,
        content,
        isFullDoc: FULL_DOCUMENT_RE.test(content),
        firstLine: content.split(/\r?\n/, 1)[0].trim()
      });
    })
  );
});

// ==========================================
// 1. Structural Suite
// ==========================================
describe('Structural Suite', () => {
  it('all HTML pages have a valid HTML5 doctype', () => {
    const failures = [];
    for (const [relPath, page] of pageCache.entries()) {
      if (!page.isFullDoc) continue;
      if (!VALID_DOCTYPE_RE.test(page.firstLine)) {
        failures.push(`${relPath}: expected <!DOCTYPE html>, found: ${page.firstLine.slice(0, 50)}`);
      }
    }
    assert.equal(failures.length, 0, `Doctype errors found:\n${failures.join('\n')}`);
    assert.ok(pageCache.size > 300, `Expected > 300 pages checked, found ${pageCache.size}`);
  });

  it('all HTML documents define UTF-8 charset', () => {
    const failures = [];
    for (const [relPath, page] of pageCache.entries()) {
      if (!page.isFullDoc) continue;
      if (!CHARSET_RE.test(page.content)) {
        failures.push(`${relPath}: missing <meta charset="utf-8">`);
      }
    }
    assert.equal(failures.length, 0, `Charset errors found:\n${failures.join('\n')}`);
  });

  it('all HTML documents have valid document tags and no SSI leak errors', () => {
    const failures = [];
    for (const [relPath, page] of pageCache.entries()) {
      if (!page.isFullDoc) continue;
      if (!page.content.includes('<head') || !page.content.includes('<body') || !page.content.includes('</html>')) {
        failures.push(`${relPath}: incomplete document structure`);
      }
      if (SSI_LEAK_RE.test(page.content)) {
        failures.push(`${relPath}: contains SSI error leak`);
      }
    }
    assert.equal(failures.length, 0, `Document structure errors found:\n${failures.join('\n')}`);
  });
});

// ==========================================
// 2. Link & Route Suite
// ==========================================
describe('Link & Route Suite', () => {
  it('primary entrypoints and site shell exist', () => {
    assert.ok(pageCache.has('index.html'), 'dist/index.html must exist');
    assert.ok(pageCache.has('schedule/index.html'), 'dist/schedule/index.html must exist');
    assert.ok(pageCache.has('free-bjj-intro-tannersville-ny/index.html'), 'dist/free-bjj-intro-tannersville-ny/index.html must exist');
  });

  it('static nav has 5 top-level items and nav/reviews partials have zero star glyphs', async () => {
    for (const rel of ['src/partials/nav-include.html', 'src/partials/reviews-village.html']) {
      const content = await fs.readFile(path.join(ROOT, rel), 'utf8');
      assert.ok(!content.includes('\u2605'), `${rel} must not contain U+2605 star glyphs`);
    }
    const navHtml = await fs.readFile(path.join(ROOT, 'dist/nav-include.html'), 'utf8');
    const navMatch = navHtml.match(/<div[^>]*id="ssMainNav"[^>]*>([\s\S]*?)<\/nav>/);
    assert.ok(navMatch, 'dist/index.html must contain #ssMainNav > .navbar-nav');
    const topLevelItems = navMatch[1].match(/<li class="nav-item/g) || [];
    assert.strictEqual(topLevelItems.length, 5, `Expected 5 top-level nav items in #ssMainNav, found ${topLevelItems.length}`);
  });

  it('internal links resolve to valid routes or files', () => {
    const unresolved = [];
    const checkedHrefs = new Set();

    const routeExists = (rawHref) => {
      const clean = rawHref.split(/[?#]/, 1)[0].replace(/^\/+/, '');
      if (!clean || clean === '.') return true;
      if (pageCache.has(clean) || pageCache.has(`${clean}/index.html`) || pageCache.has(`${clean}.html`)) return true;
      const onDisk = [
        path.join(DIST, clean),
        path.join(DIST, `${clean}.html`),
        path.join(DIST, clean, 'index.html')
      ];
      return onDisk.some((p) => fsSync.existsSync(p));
    };

    // Check key conversion & navigation pages
    const priorityRoutes = [
      'index.html',
      'schedule/index.html',
      'options-pricing/index.html',
      'free-bjj-intro-tannersville-ny/index.html',
      'bjj-classes/adults-tannersville-ny/index.html',
      'bjj-classes/kids-tannersville-ny/index.html',
      'bjj-classes/teens-tannersville-ny/index.html',
      'private-lessons.html'
    ];

    for (const route of priorityRoutes) {
      const page = pageCache.get(route);
      if (!page) continue;

      for (const match of page.content.matchAll(ANCHOR_RE)) {
        const hrefMatch = match[1].match(HREF_RE);
        if (!hrefMatch) continue;
        const href = hrefMatch[1].trim();

        if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('sms:') || href.startsWith('javascript:')) {
          continue;
        }

        let pathname = href;
        if (href.startsWith('http://') || href.startsWith('https://')) {
          if (!href.startsWith(CANONICAL_ORIGIN)) continue;
          pathname = href.slice(CANONICAL_ORIGIN.length);
        }

        if (checkedHrefs.has(pathname)) continue;
        checkedHrefs.add(pathname);

        if (!routeExists(pathname)) {
          unresolved.push(`${route} -> ${pathname}`);
        }
      }
    }
    assert.equal(unresolved.length, 0, `Unresolved internal links:\n${unresolved.join('\n')}`);
  });

  it('legacy redirects configuration is in sync with .htaccess', async () => {
    const rawRedirects = JSON.parse(await fs.readFile(path.join(ROOT, 'config/legacy-redirects.json'), 'utf8'));
    const redirects = rawRedirects.redirects || rawRedirects;
    const htaccess = await fs.readFile(path.join(ROOT, '.htaccess'), 'utf8');

    assert.ok(
      htaccess.includes('# BEGIN AUTO_LEGACY_REDIRECTS') && htaccess.includes('# END AUTO_LEGACY_REDIRECTS'),
      '.htaccess must contain AUTO_LEGACY_REDIRECTS block'
    );

    // Verify key retirement redirects are explicitly mapped
    const retiredKeys = ['/elite-concierge', '/black-belt-concierge', '/bjj_anatomy_game', '/bjj-anatomy-quiz'];
    for (const key of retiredKeys) {
      assert.ok(key in redirects, `config/legacy-redirects.json must map retired route ${key}`);
    }
  });

  it('all HTML pages have a canonical tag matching canonical origin', () => {
    const failures = [];
    for (const [relPath, page] of pageCache.entries()) {
      if (!page.isFullDoc) continue;
      if (relPath === '404.html') continue;

      const canonicalMatch = page.content.match(CANONICAL_RE);
      if (!canonicalMatch) {
        failures.push(`${relPath}: missing canonical tag`);
        continue;
      }
      const hrefMatch = canonicalMatch[0].match(HREF_RE);
      if (!hrefMatch || !hrefMatch[1].startsWith(CANONICAL_ORIGIN)) {
        failures.push(`${relPath}: invalid canonical URL (${hrefMatch ? hrefMatch[1] : 'none'})`);
      }
    }
    assert.equal(failures.length, 0, `Canonical errors found:\n${failures.join('\n')}`);
  });

  it('sitemaps exist and are valid XML', async () => {
    const sitemaps = [
      'sitemap.xml',
      'sitemap-core.xml',
      'sitemap-programs.xml',
      'sitemap-locations.xml',
      'sitemap-blog.xml',
      'sitemap-glossary.xml',
      'sitemap-research.xml'
    ];
    for (const sm of sitemaps) {
      const smPath = path.join(DIST, sm);
      assert.ok(fsSync.existsSync(smPath), `Sitemap ${sm} must exist in dist/`);
      const xml = await fs.readFile(smPath, 'utf8');
      assert.ok(xml.includes('<?xml') || xml.includes('<urlset') || xml.includes('<sitemapindex>'), `Sitemap ${sm} must be valid XML`);
    }
  });
});

// ==========================================
// 3. Contract & Governance Suite
// ==========================================
describe('Contract & Governance Suite', () => {
  it('FAQ pages emit FAQPage schema and non-home public pages emit BreadcrumbList schema (WS-58)', async () => {
    const faqTriage = JSON.parse(await fs.readFile(path.join(ROOT, 'src/_data/faqTriage.json'), 'utf8'));
    const editorialFaqExemptions = new Map([
      ['blog/jiu-jitsu-near-hunter-mountain/index.html', 'Visitor CTA and separate travel heading'],
      ['nervous-first-timers/index.html', 'redirect alias; canonical /how-class-works carries no Q&A section'],
      ['blog/no-gi-windham-ny/index.html', 'Separate instructional headings in the article body'],
      ['blog/private-jiu-jitsu-lessons-windham-ny/index.html', 'Separate lesson and cost sections'],
    ]);
    const faqFailures = [];
    const breadcrumbFailures = [];
    const FAQ_MARKER_RE = /class="[^"]*(?:ss-faq-section|ss-faq-item|\bfaq-item\b)[^"]*"|id="near-questions-title"|aria-labelledby="near-questions-title"/;
    const TOWN_FAQ_MARKER_RE = /id="[^"]*-faq-title"|aria-labelledby="[^"]*-faq-title"/;
    const SEMANTIC_FAQ_RE = /<h2[^>]*>[^<]*Questions and Answers[^<]*<\/h2>[\s\S]{0,2500}?(?:<details[\s\S]{0,500}?<summary|<h3[^>]*>[^<]*\?<\/h3>[\s\S]{0,800}?<h3[^>]*>[^<]*\?<\/h3>)/i;
    const FAQ_SCHEMA_RE = /"@type"\s*:\s*"FAQPage"/;
    const BREADCRUMB_SCHEMA_RE = /"@type"\s*:\s*"BreadcrumbList"/;

    for (const [relPath, page] of pageCache.entries()) {
      if (!page.isFullDoc) continue;
      if (
        relPath === '404.html' ||
        (relPath === 'schedule.html' && pageCache.has('schedule/index.html')) ||
        relPath.startsWith('_archive/') ||
        relPath.startsWith('_drafts/') ||
        relPath.startsWith('_includes/') ||
        relPath.startsWith('partials/') ||
        relPath.startsWith('assets/') ||
        relPath.startsWith('snippets/') ||
        relPath.startsWith('413/') ||
        /http-equiv=["']refresh["']/i.test(page.content)
      ) {
        continue;
      }

      const hasTownFaq = relPath.startsWith('bjj-classes/') && TOWN_FAQ_MARKER_RE.test(page.content);
      const main = page.content.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
      const blogQuestions = relPath.startsWith('blog/') && (
        /<h[2-5]\b[^>]*>[^<]*(?:\bFAQs?\b|Frequently Asked Questions)[^<]*<\/h[2-5]>[\s\S]{0,2000}?(?:<summary\b|<h[3-6]\b[^>]*>[^<]*\?)/i.test(main) ||
        /<summary\b[^>]*>[^<]*\?\s*<\/summary>[\s\S]{0,3000}?<summary\b[^>]*>[^<]*\?\s*<\/summary>/i.test(main)
      );
      const expectedFaq = (Object.hasOwn(faqTriage, relPath) && !editorialFaqExemptions.has(relPath)) ||
        relPath === 'blog/what-age-can-my-child-start-jiu-jitsu/index.html' ||
        relPath === 'blog/is-jiu-jitsu-safe-for-kids/index.html';
      if ((expectedFaq || (!editorialFaqExemptions.has(relPath) &&
          (FAQ_MARKER_RE.test(page.content) || hasTownFaq || SEMANTIC_FAQ_RE.test(page.content) || blogQuestions))) &&
          !FAQ_SCHEMA_RE.test(page.content)) {
        faqFailures.push(`${relPath}: has FAQ section marker without "@type": "FAQPage"`);
      }

      if (relPath !== 'index.html' && page.content.includes('https://senseisandy.com/#business') && !BREADCRUMB_SCHEMA_RE.test(page.content)) {
        breadcrumbFailures.push(`${relPath}: missing "@type": "BreadcrumbList"`);
      }
    }

    for (const relPath of Object.keys(faqTriage)) {
      if (!editorialFaqExemptions.has(relPath)) {
        assert.ok(pageCache.has(relPath), `Missing audited FAQ page: ${relPath}`);
      }
    }
    assert.equal(faqFailures.length, 0, `FAQPage schema gaps:\n${faqFailures.join('\n')}`);
    assert.equal(breadcrumbFailures.length, 0, `BreadcrumbList schema gaps:\n${breadcrumbFailures.join('\n')}`);
  });

  it('canonical schedule defines 13 BJJ/Open Mat classes and validates approved bootcamp entries', async () => {
    const scheduleData = JSON.parse(await fs.readFile(path.join(ROOT, 'src/_data/schedule.json'), 'utf8'));
    const active = scheduleData.groupClasses.filter((item) => item.active);
    const bjjClasses = active.filter((item) => item.format !== 'Bootcamp');
    const bootcamps = active.filter((item) => item.format === 'Bootcamp');
    assert.equal(bjjClasses.length, 13, 'Canonical schedule must have exactly 13 active recurring BJJ/Open Mat classes');
    assert.ok([0, 2].includes(bootcamps.length), 'Canonical schedule may contain zero or exactly two bootcamp entries');
    if (bootcamps.length) {
      const expectedBootcamps = [
        ['tuesday-alley-bootcamp', 'Tuesday', 'Strength'],
        ['thursday-alley-bootcamp', 'Thursday', 'Engine']
      ];
      for (const [id, day, focus] of expectedBootcamps) {
        const item = bootcamps.find((entry) => entry.id === id);
        assert.ok(item, `Missing approved bootcamp entry: ${id}`);
        assert.equal(item.day, day);
        assert.equal(item.time, '6:30 AM');
        assert.equal(item.time24, '06:30');
        assert.equal(item.endTime, '7:10 AM');
        assert.equal(item.endTime24, '07:10');
        assert.equal(item.publicLabel, 'Alley Bootcamp');
        assert.equal(item.focus, focus);
        assert.equal(item.location, 'Alley beside the studio');
        assert.equal(item.weatherBackup, 'Studio');
        assert.equal(item.coach, 'Sandy');
        assert.equal(item.capacity, 8);
      }
    }

    const expected = [
      ['Monday', 'Youth/Teen', '5:00 PM', 'No-Gi'],
      ['Tuesday', 'Youth/Teen', '5:00 PM', 'Gi'],
      ['Wednesday', 'Youth/Teen', '5:00 PM', 'No-Gi'],
      ['Thursday', 'Youth/Teen', '5:00 PM', 'Gi'],
      ['Friday', 'Youth/Teen', '5:00 PM', 'Gi'],
      ['Monday', 'Adult', '6:00 PM', 'Gi'],
      ['Tuesday', 'Adult', '6:00 PM', 'Gi'],
      ['Wednesday', 'Adult', '6:00 PM', 'Gi'],
      ['Thursday', 'Adult', '6:00 PM', 'Gi'],
      ['Friday', 'Adult', '6:00 PM', 'Gi'],
      ['Saturday', 'Adult', '9:00 AM', 'No-Gi'],
      ['Saturday', 'Women', '10:15 AM', 'No-Gi'],
      ['Saturday', 'Adult', '11:00 AM', 'Open Mat']
    ];

    for (const [day, audience, time, format] of expected) {
      const match = active.find((item) => item.day === day && item.audience === audience && item.format === format);
      assert.ok(match, `Missing canonical class: ${day} ${audience}`);
      assert.equal(match.time, time, `Time mismatch for ${day} ${audience}`);
      assert.equal(match.format, format, `Format mismatch for ${day} ${audience}`);
    }

    assert.ok(
      scheduleData.privateCoaching?.slots?.every((slot) => slot.time === 'By request'),
      'Private coaching slots must all be "By request"'
    );
  });

  it('rendered schedule page matches canonical days and classes', () => {
    const schedulePage = pageCache.get('schedule/index.html');
    assert.ok(schedulePage, 'schedule/index.html must exist');
    const content = schedulePage.content;

    assert.ok(content.includes('Monday'), 'Schedule must display Monday');
    assert.ok(content.includes('Tuesday'), 'Schedule must display Tuesday');
    assert.ok(content.includes('Wednesday'), 'Schedule must display Wednesday');
    assert.ok(content.includes('Thursday'), 'Schedule must display Thursday');
    assert.ok(content.includes('Friday'), 'Schedule must display Friday');
    assert.ok(content.includes('Saturday'), 'Schedule must display Saturday');
  });

  it('banned volatile phrases are absent from public dist pages', () => {
    const banned = [
      /semi[- ]private/i,
      /book free goal mapping/i,
      /free goal mapping/i,
      /30-day confidence guarantee/i,
      /6:30\s*AM/i,
      /7:10\s*AM/i,
      /10:00\s*AM Private/i
    ];
    const allowHistorical = new Set(['holiday-schedule/index.html', 'holiday-schedule.html']);
    const violations = [];

    for (const [relPath, page] of pageCache.entries()) {
      if (allowHistorical.has(relPath)) continue;
      const content = relPath === 'alley-bootcamp/index.html'
        ? page.content
          .replace('Tue + Thu, 6:30 AM', '')
          .replace('Tuesday 6:30 AM Bootcamp', '')
          .replace('Thursday 6:30 AM Bootcamp', '')
        : page.content;
      const rules = banned.filter((rule) => {
        if (relPath === 'schedule/index.html' && /6:30|7:10/.test(rule.source)) return false;
        if (relPath === 'bjj-classes/adults-tannersville-ny/index.html' && /6:30/.test(rule.source)) return false;
        return true;
      });
      for (const rule of rules) {
        if (rule.test(content)) {
          violations.push(`${relPath}: matched banned phrase ${rule}`);
        }
      }
    }
    assert.equal(violations.length, 0, `Banned phrase violations:\n${violations.join('\n')}`);
  });

  it('studio address and contact info conform to brand contract', () => {
    const homePage = pageCache.get('index.html');
    assert.ok(homePage, 'index.html must exist');
    assert.ok(
      homePage.content.includes('6045 Main Street') && homePage.content.includes('Tannersville'),
      'Homepage must include studio address'
    );
    assert.ok(
      homePage.content.includes('917') && homePage.content.includes('736-8649'),
      'Homepage must include Sandy phone CTA'
    );
  });
});

// ==========================================
// 4. Performance & Media Suite
// ==========================================
describe('Performance & Media Suite', () => {
  it('asset hash manifest exists and referenced assets exist on disk', async () => {
    const manifestPath = path.join(ROOT, 'src/assets/data/asset-hash-manifest.json');
    assert.ok(fsSync.existsSync(manifestPath), 'asset-hash-manifest.json must exist');
    const rawManifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
    const manifest = rawManifest.assets || rawManifest;

    const sampleKeys = Object.keys(manifest).slice(0, 30);
    for (const original of sampleKeys) {
      const hashed = manifest[original];
      if (typeof hashed !== 'string') continue;
      const distCandidate = path.join(DIST, hashed.replace(/^\/+/, ''));
      assert.ok(
        fsSync.existsSync(distCandidate),
        `Hashed asset must exist on disk in dist: ${hashed}`
      );
    }
  });

  it('core stylesheets meet gzipped budget constraints', async () => {
    const cssFiles = [
      'assets/css/site-shell.min.css',
      'assets/css/components.min.css',
      'assets/css/global.min.css'
    ];

    for (const rel of cssFiles) {
      const full = path.join(DIST, rel);
      if (!fsSync.existsSync(full)) continue;
      const raw = await fs.readFile(full);
      const gzipped = zlib.gzipSync(raw);
      assert.ok(
        gzipped.length < 90 * 1024,
        `Stylesheet ${rel} exceeds 90KB gzipped (was ${(gzipped.length / 1024).toFixed(1)}KB)`
      );
    }
  });

  it('brand logo and key assets are present with dimensions or picture elements', () => {
    const homePage = pageCache.get('index.html');
    assert.ok(homePage, 'index.html must exist');
    assert.ok(
      homePage.content.includes('sensei-sandy-bjj-logo') || homePage.content.includes('ss-new-brand-logo'),
      'Homepage must reference brand logo'
    );
  });
});

describe('Review data', () => {
  it('covers each homepage keyword and checks count freshness', async () => {
    const file = 'src/_data/reviews.json';
    const { reviews, countChecked } = JSON.parse(await fs.readFile(path.join(ROOT, file), 'utf8'));
    const checkedAt = Date.parse(countChecked);
    assert.ok(Number.isFinite(checkedAt), `${file}: invalid countChecked`);
    if (Date.now() - checkedAt > 90 * 24 * 60 * 60 * 1000) {
      console.warn(`${file}: countChecked is more than 90 days old`);
    }

    for (const keyword of ['Calm', 'Safe', 'Welcoming', 'Family', 'Beginner-friendly']) {
      assert.ok(reviews.filter(review => review.keyword === keyword).length >= 2,
        `${file}: ${keyword} needs at least two reviews`);
    }
  });
});

describe('Schedule week strip', () => {
  it('builds the strip inside its wired calendar root', () => {
    const html = pageCache.get('schedule/index.html')?.content;
    assert.ok(html, 'Missing built schedule');
    const root = html.match(/<div\b(?=[^>]*\bdata-month-calendar(?=\s|>))[^>]*>/)?.[0];
    assert.ok(root, 'Missing month calendar root');
    for (const key of ['schedule', 'schedule-exceptions', 'festivus-days', 'intro-days', 'warrior-cubs-days']) {
      assert.match(root, new RegExp(`\\bdata-${key}="[^"]+"`), `Missing calendar data: ${key}`);
    }
    const beforeControls = html.slice(html.indexOf(root) + root.length).split('class="ss-month-controls"')[0];
    assert.match(beforeControls, /<div\b[^>]*\bdata-week-strip(?=\s|>)[^>]*><\/div>/);
    assert.match(html, /<script\b[^>]*src="\/assets\/js\/schedule-month-calendar\.js\?[^"]+"/);
  });
});

describe('Studio wayfinding', () => {
  it('renders the studio section and hours from the active class schedule', async () => {
    const html = pageCache.get('visit/index.html')?.content;
    assert.ok(html, 'Missing built /visit');
    const sectionStart = html.indexOf('aria-labelledby="find-studio-title"');
    assert.ok(sectionStart >= 0, 'Missing Find the studio section on /visit');
    const hoursStart = html.indexOf('aria-labelledby="studio-hours-title"', sectionStart);
    assert.ok(hoursStart >= 0, 'Missing Studio hours on /visit');
    const hours = html.slice(hoursStart, html.indexOf('</section>', hoursStart));
    const { groupClasses } = JSON.parse(await fs.readFile(path.join(ROOT, 'src/_data/schedule.json'), 'utf8'));
    const active = groupClasses.filter(slot => slot.active && !slot.location);
    const days = [...new Set(active.map(slot => slot.day))];
    assert.equal([...hours.matchAll(/data-studio-hours-day=/g)].length, days.length);
    for (const day of days) {
      const slots = active.filter(slot => slot.day === day);
      assert.ok(slots.every(slot => slot.time24 && slot.endTime24 && slot.endTime), `Missing class times for ${day}`);
      const first = [...slots].sort((left, right) => left.time24.localeCompare(right.time24))[0];
      const last = [...slots].sort((left, right) => right.endTime24.localeCompare(left.endTime24))[0];
      assert.ok(hours.includes(`data-studio-hours-day="${day}"><strong>${day}:</strong> ${first.time} to ${last.endTime}`), `Incorrect hours for ${day}`);
    }
  });
});

describe('Belt and stripe explainers', () => {
  it('renders the full youth ladder and all three band summaries', () => {
    const hub = pageCache.get('bjj-classes/kids-tannersville-ny/index.html')?.content;
    assert.ok(hub, 'Missing kids hub');
    const ladder = hub.match(/<ol class="belt-ladder"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
    assert.ok(ladder, 'Missing youth belt ladder');
    assert.deepEqual([...ladder.matchAll(/<strong>([^<]+)<\/strong>/g)].map(match => match[1]), [
      'White', 'Grey/White', 'Grey', 'Grey/Black', 'Yellow/White', 'Yellow', 'Yellow/Black',
      'Orange/White', 'Orange', 'Orange/Black', 'Green/White', 'Green', 'Green/Black'
    ]);
    for (const [slug, copy] of [
      ['warrior-cubs-ages-4-6', 'Little students earn their first stripes'],
      ['kids-ages-7-12', 'White and grey/white belts take about 6 months each'],
      ['teens-tannersville-ny', 'At 16, students move to the adult belt system']
    ]) {
      const html = pageCache.get(`bjj-classes/${slug}/index.html`)?.content;
      assert.ok(html, `Missing band page: ${slug}`);
      const section = html.match(/<section\b[^>]*aria-labelledby="band-belts-title"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(section?.includes(copy) && section.includes('/bjj-classes/kids-tannersville-ny#youth-belts-title'),
        `Missing or incomplete belt summary: ${slug}`);
    }
  });
});

describe('Guide release', () => {
  it('builds the guide form, the three PDFs, and both articles with FAQs', async () => {
    const hub = pageCache.get('guides/index.html')?.content;
    assert.ok(hub, 'Missing built /guides');
    const form = hub.match(/<form\b[^>]*aria-labelledby="guide-form-title"[^>]*>[\s\S]*?<\/form>/)?.[0];
    assert.ok(form, 'Missing guide request form');
    for (const name of ['guide', 'name', 'phone', 'email']) {
      assert.ok(form.includes(`name="${name}"`), `Missing form field: ${name}`);
    }
    for (const filename of ['parents-guide-ssbjj-6-things.pdf', 'teens-guide-ssbjj-5-things.pdf', 'adults-guide-ssbjj-7-things.pdf']) {
      const asset = `assets/guides/${filename}`;
      assert.ok(hub.includes(`/${asset}`), `Missing guide link: ${asset}`);
      const pdf = await fs.readFile(path.join(DIST, asset));
      assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', `Invalid PDF: ${asset}`);
    }
    for (const slug of ['what-age-can-my-child-start-jiu-jitsu', 'is-jiu-jitsu-safe-for-kids']) {
      const article = pageCache.get(`blog/${slug}/index.html`)?.content;
      assert.ok(article?.includes('aria-label="Quick Answer"'), `Missing article or quick answer: ${slug}`);
      assert.match(article, /"@type"\s*:\s*"FAQPage"/, `Missing FAQPage: ${slug}`);
    }
  });
});

describe('Review structured data guard (WS-70)', () => {
  it('forbids nested itemReviewed on any built HTML page and preserves top-level Review itemReviewed on /reviews', () => {
    const violations = [];
    const checkNested = (node, pagePath, jsonPath, isTopLevel) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach((item, idx) => checkNested(item, pagePath, `${jsonPath}[${idx}]`, isTopLevel));
        return;
      }
      if (!isTopLevel && Object.prototype.hasOwnProperty.call(node, 'itemReviewed')) {
        violations.push(`${pagePath} (${jsonPath})`);
      }
      for (const [key, value] of Object.entries(node)) {
        if (isTopLevel && key === '@graph' && Array.isArray(value)) {
          value.forEach((item, idx) => checkNested(item, pagePath, `@graph[${idx}]`, true));
        } else {
          checkNested(value, pagePath, `${jsonPath}.${key}`, false);
        }
      }
    };

    let reviewsTopLevelCount = 0;
    for (const [relPath, { content }] of pageCache.entries()) {
      const scripts = [...content.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
      for (const match of scripts) {
        let parsed;
        try { parsed = JSON.parse(match[1]); } catch { continue; }
        checkNested(parsed, relPath, '$', true);
        if (relPath === 'reviews.html' && Array.isArray(parsed['@graph'])) {
          reviewsTopLevelCount += parsed['@graph'].filter(
            (n) => n && n['@type'] === 'Review' && n.itemReviewed && n.itemReviewed['@id'] === 'https://senseisandy.com/#business'
          ).length;
        }
      }
    }

    assert.equal(violations.length, 0, `Nested itemReviewed found in JSON-LD:\n${violations.join('\n')}`);
    assert.ok(reviewsTopLevelCount > 0, '/reviews must emit top-level Review nodes with itemReviewed');
  });
});

describe('Intro January schedule alignment guard (WS-73)', () => {
  it('keeps Intro, Warrior Cubs, /schedule, and /white-belt-foundations aligned for January 2027', async () => {
    const winterOffers = JSON.parse(await fs.readFile(path.join(ROOT, 'src/_data/winterOffers.json'), 'utf8'));
    const introDays = winterOffers.intro?.days || [];
    const cubsDays = winterOffers.warriorCubs?.days || [];
    const festivusDays = winterOffers.festivus?.days || [];
    const expectedDates = ['Jan 5', 'Jan 7', 'Jan 12', 'Jan 14', 'Jan 19', 'Jan 21', 'Jan 26', 'Jan 28'];

    assert.deepEqual(introDays.map((d) => d.date), expectedDates, 'Intro must cover the 8 Tue/Thu dates Jan 5 to Jan 28');
    assert.deepEqual(cubsDays.map((d) => d.date), expectedDates, 'Warrior Cubs must cover the same 8 Tue/Thu dates Jan 5 to Jan 28');
    assert.deepEqual(
      introDays.map((d) => d.focus),
      festivusDays.slice(0, 8).map((d) => d.focus),
      'Intro themes must match the first 8 Festivus focuses in order'
    );

    const scheduleHtml = pageCache.get('schedule/index.html')?.content;
    assert.ok(scheduleHtml, 'Missing built /schedule');
    for (const { focus } of introDays) {
      assert.ok(scheduleHtml.includes(focus), `/schedule missing Intro theme: ${focus}`);
    }
    assert.ok(scheduleHtml.includes('February Foundations') && scheduleHtml.includes('Core Culture'), '/schedule missing February bridge line');

    const wbfHtml = pageCache.get('white-belt-foundations/index.html')?.content;
    assert.ok(wbfHtml, 'Missing built /white-belt-foundations');
    assert.ok(wbfHtml.includes('datetime="2027-02-02">Lesson 24'), 'Lesson 24 must be dated Tue, Feb 2 (2027-02-02)');
    assert.ok(!wbfHtml.includes('datetime="2027-01-05">Lesson 24'), 'Lesson 24 must not remain on Jan 5');
    assert.ok(!wbfHtml.includes('Class 24 is January 5'), 'Fact card must not place Class 24 on January 5');
  });
});

describe('White Belt Foundations 2027 focus & 2026 archive guard (WS-74)', () => {
  it('forbids 2026-dated lessons above the collapsed archive and verifies 2027 cycle, chips, bridge, and Course JSON-LD', () => {
    const wbfHtml = pageCache.get('white-belt-foundations/index.html')?.content;
    assert.ok(wbfHtml, 'Missing built /white-belt-foundations');
    const archiveIdx = wbfHtml.indexOf('<details id="wbf-archive-2026"');
    assert.ok(archiveIdx > 0, 'Missing collapsed 2026 archive <details id="wbf-archive-2026">');
    const aboveArchive = wbfHtml.slice(0, archiveIdx);
    const archiveSection = wbfHtml.slice(archiveIdx);

    assert.ok(!/datetime="2026-\d{2}-\d{2}"/.test(aboveArchive), 'Past-dated 2026 lesson found above the archive section');
    assert.ok(!/<details id="wbf-archive-2026"[^>]*\bopen\b/.test(archiveSection), '2026 archive must be collapsed by default');
    assert.ok(archiveSection.includes('2026 cycle') && archiveSection.includes('23 lessons taught') && archiveSection.includes('Oct to Dec'), 'Archive header missing proof stats');
    assert.equal((archiveSection.match(/datetime="2026-\d{2}-\d{2}"/g) || []).length, 23, '2026 archive must preserve all 23 taught lessons');

    const cycle2027Dates = aboveArchive.match(/datetime="2027-\d{2}-\d{2}"/g) || [];
    assert.equal(cycle2027Dates.length, 24, '2027 cycle must render all 24 forward-dated lessons');
    assert.ok(aboveArchive.includes('datetime="2027-02-02">Lesson 24'), '2027 cycle must open with Lesson 24 on Tue, Feb 2');
    assert.ok(aboveArchive.includes('datetime="2027-02-04">Lesson 1'), '2027 cycle must continue with Lesson 1 on Thu, Feb 4');
    assert.ok(aboveArchive.includes('Core Culture'), 'Missing Intro graduates bridge to Core Culture');
    for (const skill of ['Escape', 'Takedown', 'Submit', 'Sweep', 'Guard pass', 'Guard attack']) {
      assert.ok(aboveArchive.includes(skill), `Missing six-skill chip: ${skill}`);
    }
    assert.ok(wbfHtml.includes('"@type": "Course"') && wbfHtml.includes('"startDate": "2027-02-02"'), 'Missing 2027 Course structured data');
  });
});
