import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const fail = (message) => errors.push(message);
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const canonical = JSON.parse(read("src/_data/schedule.json"));
const expected = [
  ["Monday", "Youth/Teen", "5:00 PM", "No-Gi"],
  ["Tuesday", "Youth/Teen", "5:00 PM", "Gi"],
  ["Wednesday", "Youth/Teen", "5:00 PM", "No-Gi"],
  ["Thursday", "Youth/Teen", "5:00 PM", "Gi"],
  ["Friday", "Youth/Teen", "5:00 PM", "Gi"],
  ["Monday", "Adult", "6:00 PM", "Gi"],
  ["Tuesday", "Adult", "6:00 PM", "Gi"],
  ["Wednesday", "Adult", "6:00 PM", "Gi"],
  ["Thursday", "Adult", "6:00 PM", "Gi"],
  ["Friday", "Adult", "6:00 PM", "Gi"],
  ["Saturday", "Adult", "9:00 AM", "No-Gi"],
  ["Saturday", "Women", "10:15 AM", "No-Gi"],
  ["Saturday", "Adult", "11:00 AM", "Open Mat"]
];
const active = canonical.groupClasses.filter((item) => item.active);
for (const [day, audience, time, format] of expected) {
  const match = active.find((item) => item.day === day && item.audience === audience && item.format === format);
  if (!match || match.time !== time || match.format !== format) fail(`canonical schedule mismatch: ${day} ${audience}`);
  if (match && !match.id) fail(`canonical class is missing an id: ${day} ${audience}`);
}
if (canonical.privateCoaching?.slots?.some((slot) => slot.time !== "By request")) fail("private coaching contains a recurring time");
const bootcampExpected = [
  ["tuesday-alley-bootcamp", "Tuesday", "Strength"],
  ["thursday-alley-bootcamp", "Thursday", "Engine"]
];
for (const [id, day, focus] of bootcampExpected) {
  const entry = canonical.groupClasses.find((item) => item.id === id);
  if (!entry || entry.day !== day || entry.time !== "6:30 AM" || entry.endTime !== "7:10 AM" ||
      entry.capacity !== 8 || entry.focus !== focus || !entry.active) {
    fail(`canonical bootcamp schedule mismatch: ${id}`);
  }
}
const foundationsClasses = active.filter((item) => item.publicLabel === "White Belt Foundations");
if (foundationsClasses.length !== 2 || foundationsClasses.some((item) => !["Tuesday", "Thursday"].includes(item.day) || item.time !== "6:00 PM")) fail("White Belt Foundations must be listed only Tuesday and Thursday at 6 PM.");
const womensDates = canonical.datedClasses || [];
const expectedWomenTime = (date) => (date >= "2026-12-12" ? "10:15 AM" : "9:00 AM");
if (womensDates.length > 0 && (womensDates.length !== 6 || womensDates.some((item) => item.time !== expectedWomenTime(item.date) || item.audience !== "Women" || item.ages !== "18+"))) fail("Women’s Foundations must list six approved Saturday sessions for adults when active.");
if (womensDates.some((item) => item.date === "2026-11-28")) fail("Women’s Foundations must skip November 28.");

const scheduleJs = read("data/schedule.js");
if (!scheduleJs.includes('scheduling: "by_request"') || !scheduleJs.includes("publicRecurringSlots: []")) fail("data/schedule.js does not model private coaching as request-based");
if (!read("src/blog/bjj-schedule-windham-ny/index.html").includes('href="/schedule"')) fail("Windham schedule guide does not link to /schedule");

const allowHistorical = new Set(["src/holiday-schedule.html", "dist/holiday-schedule.html"]);
const banned = [/semi[- ]private/i, /book free goal mapping/i, /free goal mapping/i, /30-day confidence guarantee/i, /6:30\s*AM/i, /6:30AM/i, /10:00\s*AM/i, /\b10\s*AM\b/i];
const files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory() && !["node_modules", ".git", ".tmb"].includes(name)) walk(full);
    else if (stat.isFile() && /\.(html|md|js|json)$/.test(name)) files.push(path.relative(root, full));
  }
}
walk(path.join(root, "src"));
for (const file of files) {
  if (allowHistorical.has(file)) continue;
  const body = read(file);
  // The giveaway rules must state their approved opening time. This exact
  // dated event is not a recurring class time; keep scanning all other times.
  if (file === "src/giveaway-rules.html" &&
      (body.match(/Thursday, November 19, 2026 at 7:30 AM ET/g) || []).length !== 1) {
    fail("giveaway rules must state the approved opening date and time once");
  }
  // The approved bootcamp entries are the sole source allowed to carry these
  // early-morning times. Mask only those exact JSON fields before the global scan.
  const scanBody = file === "src/giveaway-rules.html"
    ? body.replace("Thursday, November 19, 2026 at 7:30 AM ET", "GIVEAWAY_OPENING_TIME")
    : file === "src/_data/schedule.json"
    ? body
        .replace(/("id": "(?:tuesday|thursday)-alley-bootcamp"[\s\S]*?"active": true)/g, (entry) =>
          entry.replace(/"(?:time|endTime)": "(?:6:30 AM|7:10 AM)"/g, '"time": "BOOTCAMP_TIME"'))
        .replace(/("id": "saturday-adult-nogi"[\s\S]*?"active": true)/g, (entry) =>
          entry.replace(/"endTime": "10:00 AM"/g, '"endTime": "SATURDAY_START_END"'))
        .replace(/"endTime":"10:00 AM"/g, '"endTime":"WOMEN_END"')
    : file === "dist/schedule/index.html"
      ? body
          .replace(/&quot;id&quot;:&quot;(?:tuesday|thursday)-alley-bootcamp&quot;,[^}]*?&quot;active&quot;:true/g, (entry) =>
            entry.replace(/&quot;(?:time|endTime)&quot;:&quot;(?:6:30 AM|7:10 AM)&quot;/g, "&quot;time&quot;:&quot;BOOTCAMP_TIME&quot;"))
          .replace(/&quot;id&quot;:&quot;saturday-adult-nogi&quot;,[^}]*?&quot;active&quot;:true/g, (entry) =>
            entry.replace(/&quot;endTime&quot;:&quot;10:00 AM&quot;/g, "&quot;endTime&quot;:&quot;SATURDAY_START_END&quot;"))
          .replaceAll('&quot;endTime&quot;:&quot;10:00 AM&quot;', '&quot;endTime&quot;:&quot;WOMEN_END&quot;')
          .replaceAll("9:00–10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9:00-10:00 AM", "SATURDAY_START_RANGE")
          .replaceAll("9:00 to 10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9 to 10 AM", "SATURDAY_START_RANGE")
          .replaceAll("9 to 10 AM", "SATURDAY_START_RANGE")
          .replaceAll("10:00–11:30 AM", "FESTIVUS_SAT_SPLIT")
          .replaceAll("10:00-11:30 AM", "FESTIVUS_SAT_SPLIT")
          .replaceAll("10 to 11:30 AM", "FESTIVUS_SAT_SPLIT")
      : body
      // These exact rendered labels are permitted only after the canonical rows above pass.
      .replaceAll("Tue + Thu, 6:30 AM", "BOOTCAMP_TIME")
      .replaceAll("Tuesday 6:30 AM Bootcamp", "BOOTCAMP_TIME")
      .replaceAll("Thursday 6:30 AM Bootcamp", "BOOTCAMP_TIME")
      .replaceAll("9:00–10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9:00-10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9:00 AM–10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9:00 AM – 10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9:00 to 10:00 AM", "SATURDAY_START_RANGE")
      .replaceAll("9 to 10 AM", "SATURDAY_START_RANGE")
      .replaceAll("10:00–11:30 AM", "FESTIVUS_SAT_SPLIT")
      .replaceAll("10:00-11:30 AM", "FESTIVUS_SAT_SPLIT")
      .replaceAll("10 to 11:30 AM", "FESTIVUS_SAT_SPLIT")
      .replaceAll('"end": "10:00 AM"', '"end": "SATURDAY_START_END"')
      .replaceAll('"end_time": "10:00 AM"', '"end_time": "SATURDAY_START_END"')
      .replaceAll('"endTime": "10:00"', '"endTime": "SATURDAY_START_END"');
  for (const rule of banned) if (rule.test(scanBody)) fail(`${file}: contains banned volatile fact or legacy term ${rule}`);
}

for (const file of [
  "src/blog/gi-bjj-windham-ny/index.html",
  "src/blog/jiu-jitsu-windham-ny/index.html",
  "src/blog/private-jiu-jitsu-lessons-windham-ny/index.html",
  "src/blog/no-gi-windham-ny/index.html"
]) {
  if (read(file).includes('href="/student-hub"')) fail(`${file}: Student Hub remains in acquisition/editorial helper links`);
}

if (errors.length) {
  console.error(errors.map((error) => `VOLATILE FACT QA FAIL: ${error}`).join("\n"));
  process.exit(1);
}
console.log(`Volatile operational-fact QA passed (${files.length} files checked).`);
