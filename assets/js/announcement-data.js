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
    "https://azure.microsoft.com/updates?id=583590": {
      id: "databricks-gateway", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://azure.microsoft.com/updates?id=583641": {
      id: "perimeter-service-tags", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://azure.microsoft.com/updates?id=583252": {
      id: "sql-replication-lag", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://azure.microsoft.com/updates?id=580100": {
      id: "postgres-autogrow", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://devblogs.microsoft.com/foundry/plugin-for-microsoft-foundry-is-now-generally-available-in-the-github-copilot-app/": {
      id: "foundry-copilot-plugin", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://devblogs.microsoft.com/foundry/trusted-agents-need-trusted-content-whats-new-in-azure-document-intelligence-and-content-understanding/": {
      id: "document-content-updates", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://devblogs.microsoft.com/microsoft365dev/reducing-friction-when-deploying-office-add-ins-to-enterprises-office-js-now-available-on-microsoft/": {
      id: "office-js-endpoint", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/16/business-central-expense-agent/": {
      id: "expense-agent",
      practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/power-platform/blog/power-pages/introducing-near-real-time-data-refresh-for-power-pages/": {
      id: "power-pages-refresh",
      practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/copilot/blog/2026/10/29/microsoft-copilot-for-finance-purpose-built-for-the-way-finance-teams-work/": {
      id: "copilot-finance", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/power-platform/blog/2026/12/07/announcing-the-public-preview-of-the-link-to-fabric-monitoring-dashboard/": {
      id: "fabric-monitor", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/power-platform/blog/power-pages/new-authentication-governance-controls-in-power-pages/": {
      id: "pages-auth", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/04/dynamics-365-project-operations-profitable-growth/": {
      id: "project-operations", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/10/microsoft-copilot-in-dynamics-365-erp-apps-now-in-public-preview-chat-with-copilot-in-the-apps-you-use-every-day/": {
      id: "erp-copilot", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/power-platform/blog/power-pages/use-application-insights-for-monitoring-power-pages-server-activity-preview/": {
      id: "pages-insights", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://azure.microsoft.com/en-us/blog/azure-storage-innovations-built-to-evolve-for-ai-cloud-native-and-mission-critical-applications/": {
      id: "azure-storage", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://azure.microsoft.com/en-us/blog/azure-cloud-hsm-hardware-audit-logging-verifiable-audit-trails-for-security-and-compliance/": {
      id: "cloud-hsm-audit", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
    },
    "https://www.microsoft.com/en-us/security/blog/2026/07/16/least-privilege-for-ai-agents-identity-access-and-tool-binding/": {
      id: "agent-least-privilege", practices: ["Tax", "Audit", "Advisory", "IT Consulting"]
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
