(function (root) {
  "use strict";

  const areas = [
    ["Azure", /\bazure\b|document intelligence|azure ai/i],
    ["Modern Work", /microsoft 365|office 365|\bteams\b|sharepoint|onedrive|microsoft (?:word|excel|outlook)|\bmodern work\b/i],
    ["Business Process", /dynamics 365|power platform|power apps|power automate|power pages|copilot studio|business central|business applications|dataverse/i],
    ["Security", /microsoft security|security blog|\bsecurity\b|\bdefender\b|\bpurview\b|\bentra\b|\bsentinel\b/i],
    ["Fabric", /microsoft fabric|\bfabric\b|\bonelake\b/i]
  ];

  const curated = [{
    title: "2026 US tax forms: a review-first approach to Document Intelligence",
    link: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/whats-new?view=doc-intel-4.0.0#december-2026",
    source: "Microsoft Learn",
    publishedMonth: "2026-12",
    summary: "Microsoft updated its prebuilt models for selected 2026 US tax forms. See how a tax team could turn extracted data into a review-ready workpaper.",
    industries: [{ name: "Tax" }],
    products: ["Azure"],
    briefingPath: "../tax/document-intelligence/"
  }];

  const guides = {
    "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/16/business-central-expense-agent/": {
      id: "expense-agent",
      practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/power-platform/blog/power-pages/introducing-near-real-time-data-refresh-for-power-pages/": {
      id: "power-pages-refresh",
      practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    }
  };

  function products(article) {
    const text = [article.title, article.summary, article.source].join(" ");
    const matches = areas.filter((area) => area[1].test(text)).map((area) => area[0]);
    return matches.length ? matches : ["Other"];
  }

  function releaseStage(article) {
    const title = article.title || "";
    if (/\b(?:not|isn.t|is not|will be|coming|planned|expected|previously|formerly)\s+(?:yet\s+|soon\s+|to\s+|in\s+)*(?:generally available|general availability|ga|(?:public |private )?preview)\b/i.test(title)) return "Unspecified";
    const privatePreview = /\bprivate preview\b/i.test(title);
    const preview = /\bpublic preview\b|\bin preview\b|\bpreview (?:is )?(?:now )?available\b|[\[(]\s*preview\s*[\])]/i.test(title.replace(/\bprivate preview\b/ig, ""));
    const ga = /\bgenerally available\b|\bgeneral availability\b|\bGA\b/.test(title) ||
      /\bgenerally available\b|\bgeneral availability\b/i.test(title);
    if ([privatePreview, preview, ga].filter(Boolean).length !== 1) return "Unspecified";
    return privatePreview ? "Private preview" : preview ? "Preview" : "Generally available";
  }

  function flatten(payload) {
    const seen = new Set();
    const rows = [];
    (payload.dates || []).forEach((snapshot) => {
      (snapshot.articles || []).forEach((article) => {
        if (!article.link || seen.has(article.link) || !/^\d{4}-\d{2}-\d{2}$/.test(article.publishedDate || "")) return;
        seen.add(article.link);
        const guide = guides[article.link];
        const industries = (article.industries || []).slice();
        if (guide) guide.practices.forEach((name) => {
          if (!industries.some((entry) => entry.name === name)) industries.push({ name, editorialPerspective: true });
        });
        rows.push({ ...article, industries, products: products(article), releaseStage: releaseStage(article), guideId: guide && guide.id });
      });
    });
    return rows.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || a.title.localeCompare(b.title));
  }

  function currentCurated(generatedAt) {
    const scan = new Date(generatedAt);
    if (Number.isNaN(scan.getTime())) return [];
    const cutoff = new Date(Date.UTC(scan.getUTCFullYear() - 1, scan.getUTCMonth(), 1)).toISOString().slice(0, 7);
    const latest = scan.toISOString().slice(0, 7);
    return curated.filter((item) => item.publishedMonth >= cutoff && item.publishedMonth <= latest)
      .map((item) => ({ ...item, releaseStage: releaseStage(item) }));
  }

  async function load() {
    const response = await fetch("../data/daily-articles.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Article feed returned HTTP " + response.status);
    const payload = await response.json();
    return { rows: flatten(payload), curated: currentCurated(payload.generatedAt), generatedAt: payload.generatedAt, failedSources: payload.failedSources || [] };
  }

  root.BriefAnnouncements = { load, flatten, products, releaseStage };
})(window);
