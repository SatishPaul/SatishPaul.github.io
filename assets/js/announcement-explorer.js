(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const date = $("explorer-date");
  const period = $("explorer-period");
  const product = $("explorer-product");
  const service = $("explorer-service");
  const stage = $("explorer-stage");
  const guidesOnly = $("explorer-guides");
  const results = $("explorer-results");
  let rows = [];
  let curated = [];
  let dates = [];
  let scanDay = "";

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function prettyDate(value) {
    const parts = value.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  function matchesPeriod(item) {
    if (date.value) return item.publishedDate === date.value;
    if (!period.value) return true;
    if (period.value.startsWith("month:")) return (item.publishedDate || item.publishedMonth || "").slice(0, 7) === period.value.slice(6);
    if (!item.publishedDate || !scanDay) return false;
    const start = new Date(scanDay + "T00:00:00Z");
    start.setUTCDate(start.getUTCDate() - Number(period.value) + 1);
    return item.publishedDate >= start.toISOString().slice(0, 10) && item.publishedDate <= scanDay;
  }

  function render() {
    const selected = rows.filter((item) => matchesPeriod(item) &&
      (!product.value || item.products.includes(product.value)) &&
      (!service.value || (item.industries || []).some((entry) => entry.name === service.value)) &&
      (!stage.value || item.releaseStage === stage.value) &&
      (!guidesOnly.checked || item.guideId));
    const featured = curated.filter((item) => matchesPeriod(item) &&
      (!product.value || item.products.includes(product.value)) &&
      (!service.value || item.industries.some((entry) => entry.name === service.value)) &&
      (!stage.value || item.releaseStage === stage.value) &&
      (!guidesOnly.checked || item.briefingPath));
    $("explorer-count").textContent = `Showing ${(selected.length + featured.length).toLocaleString()} of ${(rows.length + curated.length).toLocaleString()} updates`;
    results.replaceChildren();
    if (!selected.length && !featured.length) {
      results.appendChild(node("p", "explorer-empty", "No matching announcements. Try another date or release stage, or clear a filter."));
    }
    featured.concat(selected).forEach((item) => {
      const card = node("article", "explorer-card");
      card.appendChild(node("p", "explorer-meta", item.publishedDate
        ? `${item.source} · ${prettyDate(item.publishedDate)}`
        : `${item.source} · ${new Date(item.publishedMonth + "-01T00:00:00Z").toLocaleDateString(undefined, { year: "numeric", month: "long", timeZone: "UTC" })} (exact day not specified)`));
      const heading = node("h4");
      const link = node("a", "", item.title);
      const query = new URLSearchParams({ id: item.link, date: date.value, period: period.value, product: product.value, service: service.value, stage: stage.value, guides: guidesOnly.checked ? "1" : "" });
      link.href = item.briefingPath || "../announcement/?" + query.toString();
      heading.appendChild(link);
      card.appendChild(heading);
      card.appendChild(node("p", "explorer-summary", (item.summary || "Source summary unavailable.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, "")));
      const tags = node("div", "explorer-tags");
      item.products.forEach((area) => tags.appendChild(node("span", "", area)));
      tags.appendChild(node("span", "service-tag", item.releaseStage === "Unspecified" ? "Everything else · stage not identified" : item.releaseStage + " · title signal"));
      (item.industries || []).forEach((entry) => tags.appendChild(node("span", "service-tag", entry.name)));
      card.appendChild(tags);
      card.appendChild(node("span", "explorer-read", item.briefingPath || item.guideId ? "Read the industry analysis →" : "Open automated briefing →"));
      results.appendChild(card);
    });
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String($(button.dataset.filter).value === button.dataset.value));
    });
  }

  function setOption(select, value) {
    if (Array.from(select.options).some((option) => option.value === value)) select.value = value;
  }

  [product, service, stage, guidesOnly].forEach((control) => control.addEventListener("change", render));
  date.addEventListener("change", () => { if (date.value) period.value = ""; render(); });
  period.addEventListener("change", () => { date.value = ""; render(); });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      $(button.dataset.filter).value = button.dataset.value;
      render();
      if (button.dataset.filter === "explorer-service") $("product-heading").scrollIntoView({ behavior: "auto", block: "nearest" });
    });
  });
  $("explorer-clear").addEventListener("click", () => {
    date.value = "";
    period.value = "";
    product.value = "";
    service.value = "";
    stage.value = "";
    guidesOnly.checked = false;
    render();
  });

  BriefAnnouncements.load().then((data) => {
    rows = data.rows;
    curated = data.curated;
    scanDay = data.generatedAt.slice(0, 10);
    dates = Array.from(new Set(rows.map((item) => item.publishedDate))).sort();
    if (!dates.length) {
      $("explorer-count").textContent = "No announcements available yet";
      $("explorer-status").textContent = "The next successful feed scan will update this view.";
      return;
    }
    date.min = dates[0];
    date.max = dates[dates.length - 1];
    date.value = params.get("date") || "";
    if (date.value) date.closest("details").open = true;
    const months = Array.from(new Set(rows.concat(curated).map((item) => (item.publishedDate || item.publishedMonth || "").slice(0, 7)).filter(Boolean))).sort().reverse();
    months.forEach((month) => {
      const option = document.createElement("option");
      option.value = "month:" + month;
      option.textContent = new Date(month + "-01T00:00:00Z").toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
      period.appendChild(option);
    });
    if (!date.value) setOption(period, params.get("period"));
    setOption(product, params.get("product"));
    setOption(service, params.get("service"));
    setOption(stage, params.get("stage"));
    guidesOnly.checked = params.get("guides") === "1";
    const coverage = `${prettyDate(dates[0])} to ${prettyDate(dates[dates.length - 1])}`;
    $("hero-coverage").textContent = `Available announcements: ${coverage}. Rolling 12-month archive; coverage is not exhaustive.`;
    const guides = rows.filter((item) => item.guideId).length + curated.filter((item) => item.briefingPath).length;
    $("hero-total").textContent = (rows.length + curated.length).toLocaleString();
    $("hero-guides").textContent = guides.toLocaleString();
    $("guide-status").textContent = `${guides} source-researched industry analyses are available, with varying depth. Other announcements have automated briefings; practice and product tags are suggestions.`;
    $("explorer-status").textContent = `Available dated announcements: ${coverage}. The archive retains a rolling 12 months after successful scans, but sources and dates may have gaps. Feed updated ${new Date(data.generatedAt).toLocaleString()}. Recent-period filters count back from the latest feed scan and exclude month-only updates; month filters include them.`;
    if (data.failedSources.length) $("explorer-status").textContent += " Latest scan could not read: " + data.failedSources.join(", ") + ". Results may be incomplete.";
    render();
  }).catch((error) => {
    $("explorer-count").textContent = "Announcements could not be loaded";
    $("hero-coverage").textContent = "Announcement coverage could not be loaded.";
    $("guide-status").textContent = "Guide availability could not be loaded.";
    $("explorer-status").textContent = "Please try again later.";
    console.error(error);
  });
})();
