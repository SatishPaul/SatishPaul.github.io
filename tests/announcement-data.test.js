"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "assets", "js", "announcement-data.js"), "utf8"), context);
const { products, flatten } = context.window.BriefAnnouncements;
const plain = (value) => JSON.parse(JSON.stringify(value));

test("classifies explicit product mentions and permits multiple areas", () => {
  assert.deepEqual(plain(products({ title: "Microsoft Fabric on Azure", source: "Azure Blog" })), ["Azure", "Fabric"]);
  assert.deepEqual(plain(products({ title: "Updates to Power Automate", source: "Microsoft 365 Blog" })), ["Modern Work", "Business Process"]);
  assert.deepEqual(plain(products({ title: "General update" })), ["Other"]);
});

test("deduplicates snapshots and keeps original publication dates", () => {
  const rows = flatten({ dates: [
    { date: "2026-12-18", articles: [
      { title: "Earlier", link: "https://example.test/1", publishedDate: "2026-12-14" },
      { title: "Latest", link: "https://example.test/2", publishedDate: "2026-12-15" },
      { title: "No publication date", link: "https://example.test/3" }
    ] },
    { date: "2026-12-17", articles: [{ title: "Earlier", link: "https://example.test/1", publishedDate: "2026-12-14" }] }
  ] });
  assert.deepEqual(plain(rows.map((item) => item.publishedDate)), ["2026-12-15", "2026-12-14"]);
  assert.equal(rows.length, 2);
});

test("keeps the curated tax announcement's month distinct from an exact publication date", async () => {
  context.fetch = async () => ({ ok: true, json: async () => ({ dates: [], generatedAt: "2026-12-18T00:00:00Z" }) });
  const { curated } = await context.window.BriefAnnouncements.load();
  assert.equal(curated.length, 1);
  assert.equal(curated[0].publishedMonth, "2026-12");
  assert.equal(curated[0].publishedDate, undefined);
  assert.equal(curated[0].briefingPath, "../tax/document-intelligence/");
});
