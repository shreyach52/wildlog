import test from "node:test";
import assert from "node:assert/strict";
import { filterJournal, journalBackup } from "../src/journal.js";

const entries = [
  { name: "Holy basil", fact: "A fragrant plant", note: "Garden", confidence: "High" },
  { name: "Fern", fact: "Green fronds", confidence: "low" },
];

test("searches names, facts and notes in entry order", () => {
  assert.deepEqual(filterJournal(entries, "  BASIL garden "), [entries[0]]);
  assert.deepEqual(filterJournal(entries, "green"), [entries[1]]);
  assert.deepEqual(filterJournal(entries, ""), entries);
});

test("combines confidence and text filters", () => {
  assert.deepEqual(filterJournal(entries, "plant", "high"), [entries[0]]);
  assert.deepEqual(filterJournal(entries, "plant", "low"), []);
});

test("exports the complete journal with a version and timestamp", () => {
  const date = new Date("2026-01-01T00:00:00Z");
  assert.deepEqual(JSON.parse(journalBackup(entries, date)), {
    version: 1, exportedAt: date.toISOString(), entries,
  });
});
