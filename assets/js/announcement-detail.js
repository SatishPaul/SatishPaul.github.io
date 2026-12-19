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
  const guides = {
    "expense-agent": {
      reported: "Microsoft announced general availability of Expense Agent for Dynamics 365 Business Central on December 16, 2026. It describes receipt capture and extraction, policy checks, approvals, travel requests and corporate-card matching. Microsoft Learn describes Business Central online: employees review expenses, approvers make decisions, and authorized users manually post approved reports.",
      scenario: "A professional-services firm could use a controlled travel-and-expense workflow for client engagements: an employee submits a receipt, verifies the extracted merchant, date, amount and category, and assigns the expense to the appropriate engagement. An approver checks the report before finance posts it. Client billing, tax treatment and the firm's own controls still require validation.",
      perspectives: {
        "Tax": "Review proposed VAT and withholding amounts against local rules and receipt evidence before posting. The announcement describes suggestions, not a tax determination.",
        "Audit": "Inspect approval history, supporting receipts, policy exceptions and manual-posting permissions. Define evidence retention and test how overrides are recorded.",
        "Advisory": "Map the current travel-to-reimbursement process and handoffs, then assess whether fewer missing receipts or faster approvals justify a controlled rollout.",
        "IT Consulting": "Assess Business Central online setup, identity, roles, integrations, data residency and supported languages; validate deployment and ongoing ownership with the client."
      },
      controls: [
        "Keep employee review, independent approvals and authorized posting in the process. Test policy exceptions, duplicates and incorrect extraction; AI-assisted evaluation must be enabled.",
        "Validate personal and client data handling, retention, access and any cross-geography AI data movement with the organization's policies.",
        "Confirm available functionality, subscriptions, country and language support for the specific environment; do not assume one announcement defines all licensing requirements."
      ],
      value: "Illustrative example, not a Microsoft benchmark: 2,400 expense reports per year × 3 minutes saved per report ÷ 60 = 120 hours of potential staff capacity. At an assumed $60 fully loaded hourly rate, that is $7,200 in gross capacity value. The estimate assumes review and exceptions are already included in the future-state time; it excludes licensing, implementation, support and rework. Measure actual end-to-end times and quality before making an ROI claim.",
      steps: [
        "Baseline a sample of current reports, including employee preparation, approvals, exception handling and finance posting.",
        "Configure a limited group, policies and approvers; use representative receipts and check extraction, tax suggestions and authorization.",
        "Compare complete processing time and exception rates, review audit evidence, and decide whether the results justify expansion."
      ],
      documentation: "https://learn.microsoft.com/en-us/dynamics365/business-central/expense-management/expense-agent"
    },
    "power-pages-refresh": {
      reported: "Microsoft's December 17, 2026 announcement describes near-real-time server-side cache invalidation when Dataverse data used by a Power Pages site changes outside the site. Microsoft says invalidation typically occurs 15–20 seconds after a committed change, with updated data retrieved on the next request. The announcement does not give a guaranteed maximum or specify a release stage.",
      scenario: "A firm could display engagement-request status in a client portal while staff update the underlying Dataverse record through a model-driven app or automation. After the update, the next page request may show fresher status. This is a proposed use case: test it in the target environment before relying on it for a client commitment.",
      perspectives: {
        "Tax": "A tax client portal could show a request's status after staff update it. Confirm access to each engagement and avoid exposing sensitive client data.",
        "Audit": "A portal could show whether requested evidence was received. Fresh status is not proof of evidence completeness, integrity, or audit sufficiency.",
        "Advisory": "Assess whether reducing stale portal statuses would reduce status inquiries or handoff friction, and compare the benefit with implementation effort.",
        "IT Consulting": "Test external creates, updates and deletes on tracked Dataverse tables, plus portal permissions, cache behavior, user refresh and high-volume delays."
      },
      controls: [
        "Enable Dataverse change tracking on the relevant tables. Tables without it retain their existing expiration behavior.",
        "Invalidation is asynchronous; an open browser page does not refresh itself, and heavy change volumes can increase delay. Design for stale data and verify the actual user experience.",
        "The announcement and the linked Learn caching article describe different behavior for external changes. Verify current documentation, tenant availability and configuration before making an SLA or removing an existing workaround."
      ],
      value: "Illustrative example, not a product benchmark: if 1,200 avoidable status inquiries per year are reduced by 25%, and each takes 4 minutes of staff time, 300 × 4 ÷ 60 = 20 hours of potential annual capacity. At $85 per hour, gross capacity value is $1,700. This assumes the reduction is caused by better freshness and excludes development, licensing and support. Validate inquiry volumes, causality and actual timing in a pilot.",
      steps: [
        "Measure current update-to-visible timing and the number and cause of status inquiries; select non-sensitive representative records.",
        "Enable change tracking where appropriate and test externally created, updated and deleted records using real portal permissions.",
        "Measure a range of latencies under representative load, verify open-page behavior, and document fallback and escalation paths before rollout."
      ],
      documentation: "https://learn.microsoft.com/en-us/power-pages/admin/clear-server-side-cache"
    }
  };

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function addValueEstimator(parent) {
    add(parent, "h2", "Explore potential business value");
    add(parent, "p", "If this update fits a measurable workflow, enter your own annual volume, time and labor assumptions. This is a planning aid, not evidence that the feature saves time.");
    const form = document.createElement("form");
    const fields = document.createElement("div");
    fields.className = "value-inputs";
    const inputs = [
      ["Annual items", "items"],
      ["Current minutes per item", "before"],
      ["Proposed minutes per item, including review", "after"],
      ["Fully loaded labor rate per hour", "rate"]
    ].map(([label, name]) => {
      const wrapper = document.createElement("label");
      wrapper.textContent = label;
      const input = document.createElement("input");
      input.type = "number";
      input.name = name;
      input.min = "0";
      input.step = "any";
      input.required = true;
      wrapper.appendChild(input);
      fields.appendChild(wrapper);
      return input;
    });
    form.appendChild(fields);
    const result = add(form, "p", "Enter all four assumptions to calculate an estimate.", "value-result");
    result.setAttribute("aria-live", "polite");
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", () => {
      if (inputs.some((input) => input.value === "" || !input.validity.valid || !Number.isFinite(input.valueAsNumber))) {
        result.textContent = "Enter four non-negative numbers to calculate an estimate.";
        return;
      }
      const [items, before, after, rate] = inputs.map((input) => input.valueAsNumber);
      const hours = items * (before - after) / 60;
      const value = hours * rate;
      if (!Number.isFinite(hours) || !Number.isFinite(value)) {
        result.textContent = "These inputs are too large to calculate. Enter smaller values.";
        return;
      }
      result.textContent = `Approximately ${hours.toLocaleString(undefined, { maximumFractionDigits: 2 })} hours of annual capacity change and ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} gross annual capacity value in your chosen currency. Calculated from the unrounded inputs above.`;
    });
    parent.appendChild(form);
    add(parent, "p", "Include exception handling in the proposed time. This estimate excludes product usage, licensing, implementation, support, training and other costs. A negative result indicates additional time. Capacity value is not guaranteed cash savings or ROI.");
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
    ["date", "product", "service", "stage"].forEach((key) => { if (params.get(key)) query.set(key, params.get(key)); });
    back.href = "../events/?" + query.toString() + "#explore";
    add(content, "p", item.products.join(" / ") + " · " + item.source + " · Published " + item.publishedDate, "detail-eyebrow");
    add(content, "h1", item.title);
    const guide = guides[item.guideId];
    add(content, "p", guide ? "Researched guide based on the cited Microsoft announcement and documentation. Practice scenarios and value estimates are illustrative, not product guarantees." : "An automatically assembled briefing for professional-services teams. Product and service-line tags are keyword suggestions, not editorial verification.", "detail-notice");
    add(content, "h2", "What Microsoft reported");
    add(content, "p", guide ? guide.reported : (item.summary || "A source summary is not available.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, ""));
    const source = document.createElement("a");
    const url = new URL(item.link);
    if (url.protocol !== "https:") throw new Error("Unexpected source link protocol");
    source.href = url.href;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "Read the original Microsoft source ↗";
    content.appendChild(source);
    if (guide) {
      add(content, "h2", "How it could work");
      add(content, "p", guide.scenario);
    }
    add(content, "h2", guide ? "Applications by service line" : "Questions for your practice");
    add(content, "p", guide ? "These are proposed applications, not claims that Microsoft designed the feature specifically for these practices." : "These are possible discussion prompts, not evidence that the announcement addresses every use case. Validate applicability with the source and your client context.");
    const grid = document.createElement("div");
    grid.className = "detail-grid";
    const order = Object.keys(perspectives);
    const selectedService = params.get("service");
    const shown = order.includes(selectedService) ? [selectedService] : order;
    shown.forEach((name) => {
      const section = document.createElement("section");
      const matched = (item.industries || []).some((entry) => entry.name === name);
      add(section, "p", guide ? "ILLUSTRATIVE APPLICATION" : matched ? "AUTOMATICALLY TAGGED" : "ADDITIONAL PERSPECTIVE", "detail-label");
      add(section, "h3", name);
      add(section, "p", guide ? guide.perspectives[name] : perspectives[name]);
      grid.appendChild(section);
    });
    content.appendChild(grid);
    if (guide) {
      add(content, "h2", "Illustrative business value");
      add(content, "p", guide.value);
    }
    addValueEstimator(content);
    add(content, "h2", "Implementation considerations");
    const list = document.createElement("ul");
    if (guide) guide.controls.forEach((control) => add(list, "li", control));
    else item.products.forEach((area) => add(list, "li", considerations[area]));
    add(list, "li", "Verify current availability, licensing, data handling, and any claims before sharing a recommendation.");
    content.appendChild(list);
    if (guide) {
      add(content, "h2", "A practical evaluation");
      const steps = document.createElement("ol");
      guide.steps.forEach((step) => add(steps, "li", step));
      content.appendChild(steps);
      const documentation = document.createElement("a");
      documentation.href = guide.documentation;
      documentation.target = "_blank";
      documentation.rel = "noopener noreferrer";
      documentation.textContent = "Read Microsoft Learn documentation ↗";
      content.appendChild(documentation);
    }
  }).catch((error) => {
    content.textContent = "The announcement could not be loaded. Please try again later.";
    console.error(error);
  });
})();
