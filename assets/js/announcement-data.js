(function (root) {
  "use strict";

  const areas = [
    ["Azure", /\bazure\b|document intelligence|azure ai/i],
    ["Modern Work", /microsoft 365|office 365|\bteams\b|sharepoint|onedrive|microsoft (?:word|excel|outlook)|\bmodern work\b/i],
    ["Business Process", /dynamics 365|power platform|power apps|power automate|copilot studio|business central/i],
    ["Security", /microsoft security|security blog|\bsecurity\b|\bdefender\b|\bpurview\b|\bentra\b|\bsentinel\b/i],
    ["Fabric", /microsoft fabric|\bfabric\b|\bonelake\b/i]
  ];

  function products(article) {
    const text = [article.title, article.summary, article.source].join(" ");
    const matches = areas.filter((area) => area[1].test(text)).map((area) => area[0]);
    return matches.length ? matches : ["Other"];
  }

  function flatten(payload) {
    const seen = new Set();
    const rows = [];
    (payload.dates || []).forEach((snapshot) => {
      (snapshot.articles || []).forEach((article) => {
        if (!article.link || seen.has(article.link) || !/^\d{4}-\d{2}-\d{2}$/.test(article.publishedDate || "")) return;
        seen.add(article.link);
        rows.push({ ...article, products: products(article) });
      });
    });
    return rows.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || a.title.localeCompare(b.title));
  }

  async function load() {
    const response = await fetch("../data/daily-articles.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Article feed returned HTTP " + response.status);
    const payload = await response.json();
    return { rows: flatten(payload), generatedAt: payload.generatedAt };
  }

  root.BriefAnnouncements = { load, flatten, products };
})(window);
