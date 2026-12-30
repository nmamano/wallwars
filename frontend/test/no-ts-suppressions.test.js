// Verify that no TypeScript suppression comments remain in frontend/src and
// that strict typechecking passes cleanly.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const frontendRoot = path.resolve(__dirname, "..");
const srcDir = path.join(frontendRoot, "src");

function collectTsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (/\.tsx?$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

test("frontend/src has no TypeScript suppression comments", () => {
  const suppressionPattern = /@ts-(?:ignore|nocheck|expect-error)\b/;
  const matches = [];
  for (const filePath of collectTsFiles(srcDir)) {
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (suppressionPattern.test(line)) {
        matches.push(
          `${path.relative(frontendRoot, filePath)}:${index + 1}: ${line.trim()}`
        );
      }
    });
  }
  assert.deepStrictEqual(matches, []);
});

test("frontend typechecks cleanly with tsc --noEmit", () => {
  const tscBin = path.join(
    frontendRoot,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "tsc.cmd" : "tsc"
  );
  execFileSync(tscBin, ["--noEmit"], {
    cwd: frontendRoot,
    encoding: "utf8",
  });
});
