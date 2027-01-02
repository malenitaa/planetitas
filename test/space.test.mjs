// Runs the real script against --from-file fixtures: no token, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../space.mjs", import.meta.url));

// days: { "YYYY-MM-DD": count }. total defaults to their sum; pass another value
// to tell GitHub's own total apart from a sum of the days.
function run(days, flags = [], total) {
  const dir = mkdtempSync(join(tmpdir(), "planetitas-"));
  const contributionDays = Object.entries(days).map(([date, contributionCount]) => ({ date, contributionCount }));
  const totalContributions = total ?? contributionDays.reduce((s, d) => s + d.contributionCount, 0);
  const file = join(dir, "contrib.json");
  writeFileSync(file, JSON.stringify({
    data: { user: { contributionsCollection: { contributionCalendar: { totalContributions, weeks: [{ contributionDays }] } } } },
  }));
  execFileSync(process.execPath, [SCRIPT, "x", dir, "--from-file", file, ...(flags.includes("--lang") ? [] : ["--lang", "en"]), ...flags]);
  const texts = (cls) =>
    [...readFileSync(join(dir, "space.svg"), "utf8").matchAll(new RegExp(`<text class="fade ${cls}"[^>]*>([^<]*)`, "g"))].map((m) => m[1]);
  assert.ok(readFileSync(join(dir, "space-dark.svg"), "utf8").startsWith("<svg"));
  return { planets: texts("lbl"), caption: texts("cap")[0] };
}

const YEAR = ["--calendar-year", "--today", "2027-01-02"];

test("calendar year: a new year with no contributions keeps last year's sky", () => {
  const r = run({ "2026-11-03": 5, "2026-12-20": 9, "2027-01-01": 0 }, YEAR);
  assert.deepEqual(r.planets, ["nov · 5", "dec · 9"]);
  assert.equal(r.caption, "14 contributions in 2026 · one planet per month");
});

test("calendar year: the first contribution of the year starts over with one planet", () => {
  const r = run({ "2026-11-03": 5, "2026-12-20": 9, "2027-01-02": 3 }, YEAR);
  assert.deepEqual(r.planets, ["jan · 3"]);
  assert.equal(r.caption, "3 contributions in 2027 · one planet per month");
});

test("calendar year: both years empty shows an empty sky for the new year", () => {
  const r = run({ "2026-12-20": 0, "2027-01-01": 0 }, YEAR);
  assert.deepEqual(r.planets, []);
  assert.equal(r.caption, "0 contributions in 2027 · one planet per month");
});

test("calendar year: --today decides which year is the current one", () => {
  const r = run({ "2026-11-03": 5, "2027-01-02": 3 }, ["--calendar-year", "--today", "2026-12-31"]);
  assert.deepEqual(r.planets, ["nov · 5"]);
  assert.equal(r.caption, "5 contributions in 2026 · one planet per month");
});

test("last 365 days: uses every day and GitHub's own total", () => {
  const r = run({ "2026-11-03": 5, "2026-12-20": 9, "2027-01-02": 3 }, [], 99);
  assert.deepEqual(r.planets, ["nov · 5", "dec · 9", "jan · 3"]);
  assert.equal(r.caption, "99 contributions in the last year · one planet per month");
});

test("last 365 days: a month that shows up twice keeps only the newest", () => {
  const r = run({ "2025-12-29": 7, "2026-01-20": 30, "2026-06-10": 5, "2026-12-20": 9, "2027-01-02": 3 });
  assert.deepEqual(r.planets, ["jun · 5", "dec · 9", "jan · 3"]);
});

test("months with no contributions get no planet", () => {
  const r = run({ "2026-03-01": 0, "2026-04-10": 2, "2026-05-15": 0 });
  assert.deepEqual(r.planets, ["apr · 2"]);
});

test("--lang pins the language of labels and caption", () => {
  const r = run({ "2027-01-02": 3 }, [...YEAR, "--lang", "es"]);
  assert.deepEqual(r.planets, ["ene · 3"]);
  assert.equal(r.caption, "3 contribuciones en 2027 · un planeta por mes");
});
