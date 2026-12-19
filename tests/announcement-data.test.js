"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "assets", "js", "announcement-data.js"), "utf8"), context);
const { products, flatten, releaseStage } = context.window.BriefAnnouncements;
const { excerpt, isoDate, parseRssItems, twelveMonthsAgoIso, retainArchive, fetchHistory, secureLink, changedArticles } = require("../scripts/daily-tax-audit-it-update.js");
const plain = (value) => JSON.parse(JSON.stringify(value));

test("classifies explicit product mentions and permits multiple areas", () => {
  assert.deepEqual(plain(products({ title: "Microsoft Fabric on Azure", source: "Azure Blog" })), ["Azure", "Fabric"]);
  assert.deepEqual(plain(products({ title: "Updates to Power Automate", source: "Microsoft 365 Blog" })), ["Modern Work", "Business Process"]);
  assert.deepEqual(plain(products({ title: "Dataverse updates", source: "Power Platform Blog" })), ["Business Process"]);
  assert.deepEqual(plain(products({ title: "General update" })), ["Other"]);
});

test("classifies only unambiguous title signals for release stage", () => {
  for (const [title, expected] of [
    ["New agent in private preview", "Private preview"],
    ["Introducing feature in public preview", "Preview"],
    ["New feature (Preview)", "Preview"],
    ["Feature is generally available", "Generally available"],
    ["Feature reaches GA", "Generally available"],
    ["Feature coming to public preview", "Unspecified"],
    ["Feature is not generally available", "Unspecified"],
    ["GA and public preview updates", "Unspecified"],
    ["A preview of our conference", "Unspecified"],
    ["A product announcement", "Unspecified"]
  ]) assert.equal(releaseStage({ title }), expected, title);
});

test("RSS parsing keeps source dates and does not invent missing dates", () => {
  const [item] = parseRssItems("<rss><channel><item><title>Power Apps</title><link>https://example.test/a</link><description>Update</description></item></channel></rss>");
  assert.equal(item.title, "Power Apps");
  assert.equal(isoDate(item.pubDate), null);
  assert.equal(isoDate("invalid"), null);
  assert.equal(isoDate("Fri, 18 Dec 2026 10:00:00 GMT"), "2026-12-18");
});

test("accepts HTTPS sources and upgrades the Microsoft short-link host", () => {
  assert.equal(secureLink("http://aka.ms/example"), "https://aka.ms/example");
  assert.equal(secureLink("https://learn.microsoft.com/a"), "https://learn.microsoft.com/a");
  assert.equal(secureLink("https://example.test/a"), null);
  assert.equal(secureLink("https://notmicrosoft.com/a"), null);
  assert.equal(secureLink("http://example.test/a"), null);
  assert.equal(secureLink("not a URL"), null);
});

test("limits lengthy feed summaries without cutting a word", () => {
  assert.equal(excerpt("A short update", 20), "A short update");
  assert.equal(excerpt("One two three four five", 14), "One two three…");
});

test("retains a rolling calendar year and handles leap day", () => {
  assert.equal(twelveMonthsAgoIso("2026-12-18T12:00:00Z"), "2025-12-18");
  assert.equal(twelveMonthsAgoIso("2024-02-29T12:00:00Z"), "2023-02-28");
  const retained = retainArchive([
    { date: "2025-12-17", articles: [{ publishedDate: "2025-12-18" }] },
    { date: "2026-12-18", articles: [
      { title: "expired", publishedDate: "2025-12-17" },
      { title: "boundary", publishedDate: "2025-12-18" },
      { title: "undated" }
    ] }
  ], "2025-12-18");
  assert.deepEqual(retained.map(s => s.articles.map(a => a.title)), [["boundary", "undated"]]);
});

test("daily snapshots keep new and changed articles without repeating unchanged items", () => {
  const original = { link: "https://example.test/a", title: "Original" };
  const earlier = [
    { date: "2026-12-16", articles: [{ ...original, title: "Older" }] },
    { date: "2026-12-17", articles: [original] }
  ];
  assert.deepEqual(changedArticles([original], earlier), []);
  const changed = { ...original, title: "Updated" };
  const added = { link: "https://example.test/b", title: "New" };
  assert.deepEqual(changedArticles([changed, added], earlier), [changed, added]);
});

test("backfill follows paginated feeds until two pages predate the cutoff", async () => {
  const originalFetch = global.fetch;
  const requested = [];
  global.fetch = async (url) => {
    const page = Number(url.searchParams.get("paged") || 1);
    requested.push(page);
    const date = page === 1 ? "2026-01-01" : "2025-01-01";
    return { ok: true, text: async () => `<rss><item><title>Page ${page}</title><link>https://example.test/${page}</link><pubDate>${date}</pubDate></item></rss>` };
  };
  try {
    const items = await fetchHistory({ name: "Example", url: "https://example.test/feed" }, "2025-12-18");
    assert.deepEqual(requested, [1, 2, 3]);
    assert.equal(items.length, 3);
  } finally {
    global.fetch = originalFetch;
  }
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

test("marks researched guides and adds editorial practice perspectives without duplicates", () => {
  const rows = flatten({ dates: [{ articles: [{
    title: "Power Pages", publishedDate: "2026-12-17",
    link: "https://www.microsoft.com/en-us/power-platform/blog/power-pages/introducing-near-real-time-data-refresh-for-power-pages/",
    industries: [{ name: "IT Consulting" }]
  }] }] });
  assert.equal(rows[0].guideId, "power-pages-refresh");
  assert.deepEqual(plain(rows[0].industries.map(item => item.name)), ["IT Consulting", "Tax", "Audit", "Advisory"]);
  assert.equal(rows[0].industries[1].editorialPerspective, true);
});

test("explorer distinguishes recent, month-only and exact-day results", async () => {
  function element(tag = "") {
    return {
      tag, value: "", checked: false, textContent: "", children: [], options: [], handlers: {},
      appendChild(child) { this.children.push(child); if (child.tag === "option") this.options.push(child); return child; },
      replaceChildren() { this.children = []; },
      addEventListener(type, handler) { this.handlers[type] = handler; },
      setAttribute() {}, closest() { return {}; },
      change() { this.handlers.change(); }
    };
  }
  const ids = ["explorer-date", "explorer-period", "explorer-product", "explorer-service", "explorer-stage", "explorer-guides", "explorer-results", "explorer-count", "explorer-clear", "explorer-status", "hero-total", "hero-guides", "hero-coverage", "guide-status"];
  const elements = Object.fromEntries(ids.map(id => [id, element()]));
  const row = (day) => ({ title: day, link: "https://example.test/" + day, source: "Microsoft", publishedDate: day, products: [], industries: [], releaseStage: "Unspecified" });
  const data = {
    rows: [row("2026-12-19"), row("2026-11-20"), row("2026-11-19")],
    curated: [{ title: "Month only", link: "https://example.test/month", source: "Microsoft", publishedMonth: "2026-12", products: [], industries: [], releaseStage: "Unspecified" }],
    generatedAt: "2026-12-19T12:00:00Z", failedSources: []
  };
  const browser = {
    document: { getElementById: id => elements[id], createElement: element, querySelectorAll: () => [] },
    location: { search: "" }, URLSearchParams, BriefAnnouncements: { load: async () => data }, console
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "assets", "js", "announcement-explorer.js"), "utf8"), browser);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(elements["explorer-count"].textContent, "Showing 4 of 4 updates");
  elements["explorer-period"].value = "30";
  elements["explorer-period"].change();
  assert.equal(elements["explorer-count"].textContent, "Showing 2 of 4 updates");
  elements["explorer-period"].value = "month:2026-12";
  elements["explorer-period"].change();
  assert.equal(elements["explorer-count"].textContent, "Showing 2 of 4 updates");
  elements["explorer-date"].value = "2026-12-19";
  elements["explorer-date"].change();
  assert.equal(elements["explorer-period"].value, "");
  assert.equal(elements["explorer-count"].textContent, "Showing 1 of 4 updates");
  elements["explorer-clear"].handlers.click();
  assert.equal(elements["explorer-count"].textContent, "Showing 4 of 4 updates");
});

test("researched source mappings render their evaluation", async () => {
  const expected = [
    ["databricks-gateway", "https://azure.microsoft.com/updates?id=583590"],
    ["perimeter-service-tags", "https://azure.microsoft.com/updates?id=583641"],
    ["sql-replication-lag", "https://azure.microsoft.com/updates?id=583252"],
    ["postgres-autogrow", "https://azure.microsoft.com/updates?id=580100"],
    ["foundry-copilot-plugin", "https://devblogs.microsoft.com/foundry/plugin-for-microsoft-foundry-is-now-generally-available-in-the-github-copilot-app/"],
    ["document-content-updates", "https://devblogs.microsoft.com/foundry/trusted-agents-need-trusted-content-whats-new-in-azure-document-intelligence-and-content-understanding/"],
    ["office-js-endpoint", "https://devblogs.microsoft.com/microsoft365dev/reducing-friction-when-deploying-office-add-ins-to-enterprises-office-js-now-available-on-microsoft/"],
    ["copilot-finance", "https://www.microsoft.com/en-us/copilot/blog/2026/10/29/microsoft-copilot-for-finance-purpose-built-for-the-way-finance-teams-work/"],
    ["fabric-monitor", "https://www.microsoft.com/en-us/power-platform/blog/2026/12/07/announcing-the-public-preview-of-the-link-to-fabric-monitoring-dashboard/"],
    ["pages-auth", "https://www.microsoft.com/en-us/power-platform/blog/power-pages/new-authentication-governance-controls-in-power-pages/"],
    ["project-operations", "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/04/dynamics-365-project-operations-profitable-growth/"],
    ["erp-copilot", "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/10/microsoft-copilot-in-dynamics-365-erp-apps-now-in-public-preview-chat-with-copilot-in-the-apps-you-use-every-day/"],
    ["pages-insights", "https://www.microsoft.com/en-us/power-platform/blog/power-pages/use-application-insights-for-monitoring-power-pages-server-activity-preview/"],
    ["azure-storage", "https://azure.microsoft.com/en-us/blog/azure-storage-innovations-built-to-evolve-for-ai-cloud-native-and-mission-critical-applications/"],
    ["cloud-hsm-audit", "https://azure.microsoft.com/en-us/blog/azure-cloud-hsm-hardware-audit-logging-verifiable-audit-trails-for-security-and-compliance/"],
    ["agent-least-privilege", "https://www.microsoft.com/en-us/security/blog/2026/07/16/least-privilege-for-ai-agents-identity-access-and-tool-binding/"],
    ["expense-agent", "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/16/business-central-expense-agent/"],
    ["power-pages-refresh", "https://www.microsoft.com/en-us/power-platform/blog/power-pages/introducing-near-real-time-data-refresh-for-power-pages/"]
  ];
  const rows = flatten({ dates: [{ articles: expected.map(([id, link]) => ({
    title: id, link, publishedDate: "2026-12-18", source: "Microsoft"
  })) }] });
  const detail = fs.readFileSync(path.join(__dirname, "..", "assets", "js", "announcement-detail.js"), "utf8");
  const expectedValue = {
    "databricks-gateway": ["30 hours", "$3,000"],
    "perimeter-service-tags": ["5 hours", "$500"],
    "sql-replication-lag": ["10 hours", "$1,000"],
    "postgres-autogrow": ["4 hours", "$400"],
    "foundry-copilot-plugin": ["24 hours", "$2,400"],
    "document-content-updates": ["40 hours", "$3,200"],
    "office-js-endpoint": ["10 hours", "$1,000"],
    "azure-storage": ["8 hours", "$800"],
    "cloud-hsm-audit": ["12 hours", "$1,500"],
    "agent-least-privilege": ["20 hours", "$2,000"],
    "copilot-finance": ["12 hours", "$1,200"],
    "fabric-monitor": ["40 hours", "$3,600"],
    "pages-auth": ["13.3 hours", "$1,200"],
    "project-operations": ["766.7 hours", "$61,333"],
    "erp-copilot": ["33.3 hours", "$3,000"],
    "pages-insights": ["15 hours", "$1,500"],
    "expense-agent": ["120 hours", "$7,200"],
    "power-pages-refresh": ["20 hours", "$1,700"]
  };
  function element(tag = "") {
    return {
      tagName: tag.toUpperCase(), children: [], textContent: "",
      appendChild(child) { this.children.push(child); return child; },
      setAttribute() {}, addEventListener() {}
    };
  }
  for (const [id] of expected) {
    const item = rows.find(row => row.guideId === id);
    assert.ok(item, `${id} must map to its source`);
    const content = element();
    content.textContent = "Loading the briefing…";
    const back = element();
    const document = { getElementById: name => name === "announcement-content" ? content : back, createElement: element };
    const browser = {
      document, URL, URLSearchParams, console,
      location: { search: `?id=${encodeURIComponent(item.link)}&guides=1&period=month%3A2026-12` },
      BriefAnnouncements: { load: async () => ({ rows }) }
    };
    vm.runInNewContext(detail, browser);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(content.textContent, "", `${id}: clear loading state`);
    const nodes = [];
    function walk(node) { nodes.push(node); node.children.forEach(walk); }
    walk(content);
    assert.ok(nodes.some(node => node.textContent.startsWith("Researched guide based")), id);
    for (const section of ["What Microsoft reported", "How it could work", "Applications by service line", "Illustrative business value", "Implementation considerations", "A practical evaluation"]) {
      assert.ok(nodes.some(node => node.textContent === section), `${id}: ${section}`);
    }
    assert.ok(nodes.some(node => node.textContent.startsWith("Worked example:")), `${id}: worked example`);
    assert.ok(nodes.some(node => node.textContent === "A proposed workflow"), `${id}: proposed workflow`);
    assert.ok(nodes.some(node => node.textContent === "What to retain and how to decide"), `${id}: pilot evidence`);
    assert.ok(nodes.some(node => node.className === "detail-jump"), `${id}: section navigation`);
    assert.ok(nodes.some(node => node.className === "value-panel"), `${id}: visual value model`);
    for (const value of expectedValue[id]) assert.ok(nodes.some(node => node.textContent === value), `${id}: ${value}`);
    assert.ok(nodes.some(node => node.textContent.includes("not verified savings")), `${id}: value caveat`);
    assert.ok(!nodes.some(node => node.tagName === "INPUT" || node.tagName === "FORM"), `${id}: no calculator inputs`);
    if (id === "expense-agent") {
      for (const value of ["2,400", "120 hours", "$7,200"]) {
        assert.ok(nodes.some(node => node.textContent === value), `${id}: ${value}`);
      }
    }
    if (id === "project-operations") assert.ok(nodes.some(node => node.textContent === "$61,333"), `${id}: calculate from unrounded hours`);
    if (id === "power-pages-refresh") assert.ok(nodes.some(node => node.textContent === "300"), `${id}: reduced inquiries not total inquiries`);
    assert.ok(nodes.some(node => node.href === item.link), `${id}: original source link`);
    assert.match(back.href, /guides=1/, `${id}: preserve guide filter`);
    assert.match(back.href, /period=month%3A2026-12/, `${id}: preserve month filter`);
    if (id === "expense-agent") {
      assert.ok(nodes.some(node => node.textContent === "Worked example: an engagement trip"));
      assert.ok(nodes.some(node => node.href === "https://aka.ms/BC-EAYouTube"));
    }
    if (id === "power-pages-refresh") assert.ok(nodes.some(node => node.textContent === "Worked example: client evidence requests"));
    if (id === "copilot-finance") assert.ok(nodes.some(node => node.href === "https://aka.ms/Copilot-Cowork-Finance-Video"));
    if (id === "azure-storage") assert.ok(nodes.some(node => node.href === "https://learn.microsoft.com/en-us/shows/azure-friday/automating-data-management-tasks-with-azure-storage-actions"));
    if (id === "fabric-monitor") assert.ok(nodes.some(node => node.href === "https://www.youtube.com/watch?v=gJiLSWLENgs"));
    if (id === "databricks-gateway") {
      for (const section of ["Before you build: prerequisites and ownership", "A concrete test case: what should go in and come out", "Implementation sequence for a controlled pilot", "Routing decision: which path takes priority?", "If the pilot fails: who checks what?"]) {
        assert.ok(nodes.some(node => node.textContent === section), `${id}: ${section}`);
      }
      assert.equal(nodes.filter(node => node.tagName === "TABLE").length, 2);
      assert.ok(nodes.some(node => node.href === "https://www.youtube.com/watch?v=xr2O7nJJl24"));
      assert.ok(nodes.some(node => node.textContent.includes("not our recording")));
    }
  }
});

test("keeps the curated tax announcement's month distinct from an exact publication date", async () => {
  context.fetch = async () => ({ ok: true, json: async () => ({ dates: [], generatedAt: "2026-12-18T00:00:00Z" }) });
  const { curated } = await context.window.BriefAnnouncements.load();
  assert.equal(curated.length, 1);
  assert.equal(curated[0].publishedMonth, "2026-12");
  assert.equal(curated[0].publishedDate, undefined);
  assert.equal(curated[0].briefingPath, "../tax/document-intelligence/");
  context.fetch = async () => ({ ok: true, json: async () => ({ dates: [], generatedAt: "2028-01-01T00:00:00Z" }) });
  assert.equal((await context.window.BriefAnnouncements.load()).curated.length, 0);
});
