import { execFileSync } from "node:child_process";

export default function articleDates() {
  const datesByPath = {};

  try {
    const output = execFileSync(
      "git",
      ["log", "--format=COMMIT %cI", "--name-only", "--", "src/"],
      {
        encoding: "utf8",
        maxBuffer: 32 * 1024 * 1024,
      }
    );

    let currentDate = null;

    for (const rawLine of output.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;

      if (line.startsWith("COMMIT ")) {
        currentDate = line.slice("COMMIT ".length).trim();
        continue;
      }

      if (!currentDate) continue;

      const normalized = line.replace(/^\.\//, "");
      const dotted = `./${normalized}`;

      if (!datesByPath[normalized]) {
        const entry = {
          published: currentDate,
          modified: currentDate,
        };
        datesByPath[normalized] = entry;
        datesByPath[dotted] = entry;
      } else {
        datesByPath[normalized].published = currentDate;
      }
    }
  } catch {
    return {};
  }

  return datesByPath;
}
