(function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const content = document.getElementById("announcement-content");
  const perspectives = {
    "Tax": "Could this help a tax team manage its source documents, tax data, access, or review process? Identify the specific step and the professional who would approve the result.",
    "Audit": "Could this change how an audit team obtains evidence or evaluates a control? Define the evidence needed and whether it is sufficient for the engagement.",
    "Advisory": "Could this affect a client's operating model, risks, or transformation roadmap? Establish the business problem, dependencies, and a measurable outcome before recommending a pilot.",
    "IT Consulting": "What changes would implementation require in the client's architecture, identity, integration, and operations? Check deployment prerequisites and ownership before proposing a solution."
  };
  const considerations = {
    "Azure": "For Azure, examine the workload, deployment region, access model, cost, and integration with existing systems.",
    "Modern Work": "For collaboration workloads, examine permissions, information sharing, retention, and the users' existing processes.",
    "Business Process": "For business applications and automation, examine system-of-record boundaries, connector licensing, approvals, and exception handling.",
    "Security": "For security scenarios, examine identity, least privilege, monitoring, evidence retention, and incident-response ownership.",
    "Fabric": "For analytics, examine source-data quality, lineage, access controls, capacity, and how results will be validated.",
    "Other": "Confirm the relevant product, availability, prerequisites, and limitations in the original Microsoft source."
  };

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  BriefAnnouncements.load().then(({ rows }) => {
    const item = rows.find((row) => row.link === params.get("id"));
    if (!item) {
      content.textContent = "This announcement could not be found in the current archive. Return to the explorer to choose another update.";
      return;
    }
    document.title = item.title + " · Satish Paul Brief";
    const back = document.getElementById("back-to-explorer");
    const query = new URLSearchParams();
    ["date", "product", "service"].forEach((key) => { if (params.get(key)) query.set(key, params.get(key)); });
    back.href = "../events/?" + query.toString() + "#explore";
    add(content, "p", item.products.join(" / ") + " · " + item.source + " · Published " + item.publishedDate, "detail-eyebrow");
    add(content, "h1", item.title);
    add(content, "p", "An automatically assembled briefing for professional-services teams. Product and service-line tags are keyword suggestions, not editorial verification.", "detail-notice");
    add(content, "h2", "What Microsoft reported");
    add(content, "p", (item.summary || "A source summary is not available.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, ""));
    const source = document.createElement("a");
    const url = new URL(item.link);
    if (url.protocol !== "https:") throw new Error("Unexpected source link protocol");
    source.href = url.href;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "Read the original Microsoft source ↗";
    content.appendChild(source);
    add(content, "h2", "Questions for your practice");
    add(content, "p", "These are possible discussion prompts, not evidence that the announcement addresses every use case. Validate applicability with the source and your client context.");
    const grid = document.createElement("div");
    grid.className = "detail-grid";
    const order = Object.keys(perspectives);
    if (order.includes(params.get("service"))) {
      order.splice(order.indexOf(params.get("service")), 1);
      order.unshift(params.get("service"));
    }
    order.forEach((name) => {
      const section = document.createElement("section");
      const matched = (item.industries || []).some((entry) => entry.name === name);
      add(section, "p", matched ? "AUTOMATICALLY TAGGED" : "ADDITIONAL PERSPECTIVE", "detail-label");
      add(section, "h3", name);
      add(section, "p", perspectives[name]);
      grid.appendChild(section);
    });
    content.appendChild(grid);
    add(content, "h2", "Implementation considerations");
    const list = document.createElement("ul");
    item.products.forEach((area) => add(list, "li", considerations[area]));
    add(list, "li", "Verify current availability, licensing, data handling, and any claims before sharing a recommendation.");
    content.appendChild(list);
    add(content, "h2", "Go deeper");
    add(content, "p", "For an example of a researched workflow, architecture, and controls, explore the Tax Document Intelligence field guide. It is a separate example and is not necessarily about this announcement.");
    const guide = document.createElement("a");
    guide.href = "../tax/document-intelligence/";
    guide.textContent = "Explore the Tax field guide →";
    content.appendChild(guide);
  }).catch((error) => {
    content.textContent = "The announcement could not be loaded. Please try again later.";
    console.error(error);
  });
})();
