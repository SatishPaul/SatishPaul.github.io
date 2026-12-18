#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const DAILY_FILE = path.join(DATA_DIR, "daily-articles.json");

const SOURCES = [
  { name: "Azure Updates", url: "https://www.microsoft.com/releasecommunications/api/v2/azure/rss" },
  { name: "Microsoft 365 Blog", url: "https://www.microsoft.com/en-us/microsoft-365/blog/feed/", pageable: true },
  { name: "Azure Blog", url: "https://azure.microsoft.com/en-us/blog/feed/", pageable: true },
  { name: "Dynamics 365 Blog", url: "https://www.microsoft.com/en-us/dynamics-365/blog/feed/", pageable: true },
  { name: "Power Platform Blog", url: "https://www.microsoft.com/en-us/power-platform/blog/feed/", pageable: true },
  { name: "Microsoft Fabric Blog", url: "https://blog.fabric.microsoft.com/en-us/blog/feed/" },
  { name: "Microsoft Foundry Blog", url: "https://devblogs.microsoft.com/foundry/feed/" },
  { name: "Microsoft 365 Developer Blog", url: "https://devblogs.microsoft.com/microsoft365dev/feed/" },
  { name: "Microsoft Security Blog", url: "https://www.microsoft.com/en-us/security/blog/feed/", pageable: true }
];

const SERVICE_LINE_RULES = {
  "Tax": {
    keywords: [
      "tax", "compliance", "regulation", "reporting", "finance", "financial", "excel", "ledger",
      "governance", "risk", "copilot", "power bi", "erp", "sap", "oracle"
    ],
    offerings: [
      { name: "Tax Compliance & Provision", keywords: ["compliance", "reporting", "ledger", "finance"] },
      { name: "Tax Technology Transformation", keywords: ["copilot", "automation", "power platform", "integration"] },
      { name: "Transfer Pricing & Cross-border", keywords: ["global", "cross-border", "regulation", "policy"] }
    ]
  },
  "Audit": {
    keywords: [
      "audit", "controls", "governance", "risk", "compliance", "security", "identity", "purview",
      "defender", "policy", "assurance", "evidence", "monitoring", "sox", "internal control"
    ],
    offerings: [
      { name: "External Audit Enablement", keywords: ["assurance", "evidence", "audit", "quality"] },
      { name: "Internal Audit & Controls", keywords: ["controls", "sox", "policy", "monitoring"] },
      { name: "Audit Data & Analytics", keywords: ["analytics", "power bi", "data", "insight"] }
    ]
  },
  "Advisory": {
    keywords: [
      "advisory", "strategy", "performance", "deals", "risk", "transformation", "value creation",
      "operations", "cost", "planning", "modernization", "workflow", "insights"
    ],
    offerings: [
      { name: "Risk Advisory", keywords: ["risk", "governance", "compliance", "policy"] },
      { name: "Deals & Transaction Advisory", keywords: ["deals", "valuation", "integration", "merger"] },
      { name: "Performance Improvement", keywords: ["performance", "operations", "cost", "efficiency"] }
    ]
  },
  "IT Consulting": {
    keywords: [
      "consulting", "architecture", "migration", "deployment", "automation", "azure", "devops",
      "ai", "copilot", "dynamics", "power platform", "integration", "managed service", "platform",
      "infrastructure", "application modernization", "power apps", "power automate", "power pages",
      "dataverse", "business central", "business applications"
    ],
    offerings: [
      { name: "Cloud & Platform Engineering", keywords: ["azure", "infrastructure", "platform", "deployment"] },
      { name: "Data & AI Transformation", keywords: ["ai", "copilot", "analytics", "data"] },
      { name: "Managed Services Modernization", keywords: ["managed service", "operations", "automation", "monitoring"] }
    ]
  }
};

function isoDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function twelveMonthsAgoIso(value) {
  const date = new Date(value);
  const year = date.getUTCFullYear() - 1;
  const month = date.getUTCMonth();
  const day = Math.min(date.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function retainArchive(dates, cutoff) {
  return dates
    .filter(snapshot => snapshot.date >= cutoff)
    .map(snapshot => ({
      ...snapshot,
      articles: (snapshot.articles || []).filter(article =>
        !article.publishedDate || article.publishedDate >= cutoff)
    }));
}

function stripTags(text) {
  return String(text || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function decodeXml(text) {
  const decoded = String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");
  return decoded
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

function excerpt(text, maxLength = 320) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength);
  const boundary = cut.lastIndexOf(" ");
  return cut.slice(0, boundary > 0 ? boundary : maxLength) + "…";
}

function secureLink(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol === "http:" && host === "aka.ms") url.protocol = "https:";
  const official = host === "aka.ms" || host === "microsoft.com" || host.endsWith(".microsoft.com");
  return url.protocol === "https:" && official ? url.href : null;
}

function parseRssItems(xml) {
  const out = [];
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const itemXml of items) {
    const title = decodeXml(stripTags((itemXml.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || ""));
    const link = decodeXml(stripTags((itemXml.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || ""));
    const pubDate = decodeXml(stripTags((itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || ""));
    const description = decodeXml(stripTags((itemXml.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] || ""));
    if (!title || !link) continue;
    out.push({ title, link, pubDate, description });
  }
  return out;
}

function scoreIndustries(text) {
  const hay = text.toLowerCase();
  const scored = [];
  for (const [industry, rules] of Object.entries(SERVICE_LINE_RULES)) {
    let score = 0;
    const matched = [];
    for (const keyword of rules.keywords) {
      if (hay.includes(keyword)) {
        score += 1;
        matched.push(keyword);
      }
    }
    if (score > 0) scored.push({ industry, score, matched });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored;
}

function matchServiceLines(industry, text) {
  const hay = text.toLowerCase();
  const rules = SERVICE_LINE_RULES[industry];
  if (!rules) return [];
  const matched = [];
  for (const offering of rules.offerings) {
    const hit = offering.keywords.some(k => hay.includes(k));
    if (hit) matched.push(offering.name);
  }
  return matched.slice(0, 3);
}

function whyItMatters(industry, matched, serviceLines) {
  const top = matched.slice(0, 3).join(", ");
  const sl = serviceLines.length ? ` Service lines: ${serviceLines.join(", ")}.` : "";
  if (industry === "Tax") return `Useful for tax teams because it impacts compliance, provision quality, or tax technology workflows (${top}).${sl}`;
  if (industry === "Audit") return `Useful for audit teams because it strengthens controls, evidence quality, and assurance readiness (${top}).${sl}`;
  if (industry === "Advisory") return `Useful for advisory teams because it can improve risk, deals, and performance-transformation outcomes (${top}).${sl}`;
  return `Useful for IT consulting because it can accelerate cloud, data/AI, and managed service transformations (${top}).${sl}`;
}

function detailedWriteUp(industry, title, summary, serviceLines, matched) {
  const signal = matched.slice(0, 2).join(" and ");
  const lines = serviceLines.length ? `Primary fit: ${serviceLines.join(", ")}.` : "Primary fit: core service delivery workstreams.";
  if (industry === "Tax") {
    return `${summary} For Tax teams, this announcement can be translated into better compliance execution, stronger evidence continuity, and more scalable tax-technology operating models. ${lines} Key signal: ${signal}.`;
  }
  if (industry === "Audit") {
    return `${summary} For Audit teams, this improves how controls are monitored, how evidence is gathered, and how assurance quality can be sustained across engagements. ${lines} Key signal: ${signal}.`;
  }
  if (industry === "Advisory") {
    return `${summary} For Advisory teams, this can influence risk posture, transformation sequencing, and value-realization choices in client programs. ${lines} Key signal: ${signal}.`;
  }
  return `${summary} For IT Consulting teams, this announcement informs architecture, implementation priorities, and managed-service modernization decisions. ${lines} Key signal: ${signal}.`;
}

function applicationAngles(industry, serviceLines) {
  const line = serviceLines[0] || industry;
  if (industry === "Tax") {
    return [
      `Map ${line} opportunities where workflow automation or control evidence is still manual.`,
      "Use this as a trigger to refine your tax-data governance and close-calendar playbook.",
      "Package a pilot use case with measurable cycle-time and quality outcomes."
    ];
  }
  if (industry === "Audit") {
    return [
      `Map ${line} use cases to strengthen control testing and evidence traceability.`,
      "Prioritize engagements with recurring documentation bottlenecks.",
      "Design an assurance-ready operating cadence with explicit quality checkpoints."
    ];
  }
  if (industry === "Advisory") {
    return [
      `Position ${line} in transformation roadmaps tied to executive KPIs.`,
      "Use this update in value-creation discussions for risk and performance outcomes.",
      "Create a near-term pilot and define success metrics before scale-out."
    ];
  }
  return [
    `Apply ${line} to cloud, data, and AI delivery accelerators for current clients.`,
    "Prioritize architecture and operating-model changes with clear ROI hypotheses.",
    "Embed this capability in managed-service offers and modernization sprints."
  ];
}

function recommendedActions(industry) {
  return [
    `Add this announcement to your ${industry} weekly client update narrative.`,
    "Identify one active engagement where this capability can be piloted immediately.",
    "Prepare a client conversation starter focused on measurable business outcomes."
  ];
}

async function fetchSource(source, page = 1) {
  const url = new URL(source.url);
  if (page > 1) url.searchParams.set("paged", String(page));
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; SatishPaulBriefBot/1.0; +https://satishpaul.github.io/)" }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`Fetch failed ${source.url}: ${res.status}`);
  const xml = await res.text();
  const items = parseRssItems(xml);
  if (!items.length) throw new Error(`No RSS items found at ${source.url}`);
  return items.map(item => ({ ...item, source: source.name }));
}

async function fetchHistory(source, cutoff) {
  const items = [];
  const seen = new Set();
  let olderPages = 0;
  for (let page = 1; page <= 100; page++) {
    const batch = await fetchSource(source, page);
    const fresh = batch.filter(item => !seen.has(item.link));
    if (!fresh.length) throw new Error(`${source.name} repeated page ${page}; historical coverage is incomplete.`);
    fresh.forEach(item => seen.add(item.link));
    items.push(...fresh);
    const dates = fresh.map(item => isoDate(item.pubDate));
    olderPages = dates.every(date => date && date < cutoff) ? olderPages + 1 : 0;
    if (olderPages === 2) return items;
  }
  throw new Error(`${source.name} reached the 100-page backfill limit; historical coverage is incomplete.`);
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadExisting() {
  if (!fs.existsSync(DAILY_FILE)) {
    return { generatedAt: null, dates: [] };
  }
  return JSON.parse(fs.readFileSync(DAILY_FILE, "utf8"));
}

function dedupeByLink(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    if (seen.has(item.link)) continue;
    seen.add(item.link);
    out.push(item);
  }
  return out;
}

function changedArticles(items, earlierSnapshots) {
  const latest = new Map();
  for (const snapshot of [...earlierSnapshots].sort((a, b) => b.date.localeCompare(a.date))) {
    for (const article of snapshot.articles || []) {
      if (!latest.has(article.link)) latest.set(article.link, article);
    }
  }
  return items.filter(article => !latest.has(article.link) ||
    JSON.stringify(article) !== JSON.stringify(latest.get(article.link)));
}

async function main() {
  ensureDataDir();
  const existing = loadExisting();
  const today = isoDate(new Date());
  const cutoff = twelveMonthsAgoIso(new Date());
  const backfill = process.argv.includes("--backfill");

  const fetched = await Promise.allSettled(SOURCES.map(source =>
    backfill && source.pageable ? fetchHistory(source, cutoff) : fetchSource(source)));
  const sourceItems = [];
  const failedSources = [];
  for (const [index, r] of fetched.entries()) {
    if (r.status === "fulfilled") sourceItems.push(...r.value);
    else {
      failedSources.push(SOURCES[index].name);
      console.error(`Source failed: ${SOURCES[index].name}: ${r.reason.message}`);
    }
  }
  if (fetched.every(r => r.status === "rejected")) throw new Error("All daily sources failed; retaining the existing archive.");

  const filtered = [];
  for (const item of sourceItems) {
    const link = secureLink(item.link);
    if (!link) {
      console.error(`Skipping item with invalid, non-HTTPS, or non-Microsoft link: ${item.link}`);
      continue;
    }
    const publishedDate = isoDate(item.pubDate);
    if (!publishedDate) {
      console.error(`Skipping item with missing or invalid publication date: ${item.link}`);
      continue;
    }
    const text = `${item.title} ${item.description}`;
    const scored = scoreIndustries(text);
    if (!scored.length) continue;
    const summary = excerpt(item.description);
    const industries = scored.map(s => {
      const serviceLines = matchServiceLines(s.industry, text);
      return {
        name: s.industry,
        score: s.score,
        serviceLines,
        whyItMatters: whyItMatters(s.industry, s.matched, serviceLines),
        detailedWriteUp: detailedWriteUp(s.industry, item.title, summary, serviceLines, s.matched),
        applicationAngles: applicationAngles(s.industry, serviceLines),
        recommendedActions: recommendedActions(s.industry)
      };
    });
    filtered.push({
      title: item.title,
      link,
      source: item.source,
      publishedDate,
      summary,
      industries
    });
  }

  const recent = filtered.filter(item => item.publishedDate >= cutoff);
  const ranked = recent.sort((a, b) => {
    const ad = a.publishedDate || "";
    const bd = b.publishedDate || "";
    if (ad !== bd) return bd.localeCompare(ad);
    const as = (a.industries || []).reduce((sum, i) => sum + (i.score || 0), 0);
    const bs = (b.industries || []).reduce((sum, i) => sum + (i.score || 0), 0);
    return bs - as;
  });
  const retained = retainArchive(existing.dates || [], cutoff);
  const previousToday = retained.find(d => d.date === today);
  const earlier = retained.filter(d => d.date !== today);
  const top = changedArticles(dedupeByLink(ranked.concat(previousToday ? previousToday.articles : [])), earlier);
  const dateEntry = { date: today, scannedAtUtc: new Date().toISOString(), articles: top };

  const keep = retained.filter(d => d.date !== today);
  keep.push(dateEntry);
  keep.sort((a, b) => b.date.localeCompare(a.date));

  const out = {
    generatedAt: new Date().toISOString(),
    failedSources,
    dates: keep
  };

  fs.writeFileSync(DAILY_FILE, JSON.stringify(out, null, 2));
  console.log(`Wrote ${DAILY_FILE} with ${top.length} articles for ${today}.`);
}

if (require.main === module) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { excerpt, isoDate, parseRssItems, twelveMonthsAgoIso, retainArchive, fetchHistory, secureLink, changedArticles };
