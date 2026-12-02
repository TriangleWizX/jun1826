import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tournamentsData from "../src/_data/tournaments.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, "..");

const builtPath = path.join(root, "dist", "local-bjj-tournaments-for-families.html");
if (!fs.existsSync(builtPath)) {
  console.error(`Tournament QA failed: built file not found at ${builtPath}`);
  process.exit(1);
}

const html = fs.readFileSync(builtPath, "utf8");
const errors = [];

// Determine build date in America/New_York
const nowIso = process.env.TOURNAMENTS_NOW || new Date().toISOString();
const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: tournamentsData.timeZone || "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).formatToParts(new Date(nowIso));
const getPart = (type) => parts.find((p) => p.type === type)?.value;
const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

const eventsById = new Map(tournamentsData.events.map((e) => [e.id, e]));

// Extract rendered table rows with data-tournament-id
const rowRegex = /<tr\s+data-tournament-id="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g;
let match;
let rowCount = 0;

while ((match = rowRegex.exec(html)) !== null) {
  rowCount += 1;
  const [, id, rowHtml] = match;
  const event = eventsById.get(id);
  if (!event) {
    errors.push(`Rendered table row references unknown tournament id: ${id}`);
    continue;
  }
  const endDate = event.endDate || event.startDate;
  if (endDate < today) {
    errors.push(`Past tournament rendered in table: ${id} (endDate ${endDate} < ${today})`);
  }
  const hrefMatch = rowHtml.match(/<a\s+href="([^"]+)"[^>]*>\s*(?:Register|Event page)\s*<\/a>/);
  if (!hrefMatch) {
    errors.push(`Missing Register/Event page link in row: ${id}`);
  } else if (hrefMatch[1] !== event.sourceUrl) {
    errors.push(`Link mismatch for ${id}: rendered "${hrefMatch[1]}" !== data "${event.sourceUrl}"`);
  }
}

if (rowCount !== tournamentsData.tableEvents.length) {
  errors.push(`Rendered row count (${rowCount}) !== tableEvents.length (${tournamentsData.tableEvents.length})`);
}

// Confirm JSON-LD ItemList block is present and parses cleanly
const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
let foundItemList = false;
for (const block of ldBlocks) {
  try {
    const parsed = JSON.parse(block[1]);
    if (parsed["@type"] === "ItemList" && Array.isArray(parsed.itemListElement)) {
      foundItemList = true;
    }
  } catch (err) {
    errors.push(`JSON-LD block failed to parse: ${err.message}`);
  }
}
if (!foundItemList) {
  errors.push("Missing application/ld+json ItemList block on families tournament page.");
}

if (errors.length) {
  console.error("Tournament QA failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(`Tournament QA passed: ${rowCount} future rows verified for freshness, link parity, and JSON-LD.`);
