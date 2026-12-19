(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const date = $("explorer-date");
  const product = $("explorer-product");
  const service = $("explorer-service");
  const stage = $("explorer-stage");
  const guidesOnly = $("explorer-guides");
  const results = $("explorer-results");
  let rows = [];
  let curated = [];
  let dates = [];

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

  function render() {
    const selected = rows.filter((item) => (!date.value || item.publishedDate === date.value) &&
      (!product.value || item.products.includes(product.value)) &&
      (!service.value || (item.industries || []).some((entry) => entry.name === service.value)) &&
      (!stage.value || item.releaseStage === stage.value) &&
      (!guidesOnly.checked || item.guideId));
    const featured = curated.filter((item) => !date.value &&
      (!product.value || item.products.includes(product.value)) &&
      (!service.value || item.industries.some((entry) => entry.name === service.value)) &&
      (!stage.value || item.releaseStage === stage.value) &&
      (!guidesOnly.checked || item.briefingPath));
    $("explorer-count").textContent = `${selected.length + featured.length} ${selected.length + featured.length === 1 ? "update" : "updates"}${date.value ? " · " + prettyDate(date.value) : " · available dates"}`;
    results.replaceChildren();
    if (!selected.length && !featured.length) {
      results.appendChild(node("p", "explorer-empty", "No matching announcements. Try another date or release stage, or clear a filter."));
    }
    featured.concat(selected).forEach((item) => {
      const card = node("article", "explorer-card");
      card.appendChild(node("p", "explorer-meta", item.publishedDate
        ? `${item.source} · ${prettyDate(item.publishedDate)}`
        : `${item.source} · December 2026 (exact date not specified)`));
      const heading = node("h4");
      const link = node("a", "", item.title);
      const query = new URLSearchParams({ id: item.link, date: date.value, product: product.value, service: service.value, stage: stage.value, guides: guidesOnly.checked ? "1" : "" });
      link.href = item.briefingPath || "../announcement/?" + query.toString();
      heading.appendChild(link);
      card.appendChild(heading);
      card.appendChild(node("p", "explorer-summary", (item.summary || "Source summary unavailable.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, "")));
      const tags = node("div", "explorer-tags");
      item.products.forEach((area) => tags.appendChild(node("span", "", area)));
      tags.appendChild(node("span", "service-tag", item.releaseStage === "Unspecified" ? "Stage unspecified" : item.releaseStage + " · title signal"));
      (item.industries || []).forEach((entry) => tags.appendChild(node("span", "service-tag", entry.name)));
      card.appendChild(tags);
      card.appendChild(node("span", "explorer-read", item.briefingPath || item.guideId ? "Read the researched guide →" : "Open automated briefing →"));
      results.appendChild(card);
    });
    $("explorer-prev").disabled = !dates.length || (!!date.value && !dates.some((d) => d < date.value));
    $("explorer-next").disabled = !date.value || !dates.some((d) => d > date.value);
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String($(button.dataset.filter).value === button.dataset.value));
    });
  }

  function setOption(select, value) {
    if (Array.from(select.options).some((option) => option.value === value)) select.value = value;
  }

  function navigate(direction) {
    const candidates = dates.filter((d) => !date.value || (direction < 0 ? d < date.value : d > date.value));
    if (candidates.length) {
      date.value = direction < 0 ? candidates[candidates.length - 1] : candidates[0];
      render();
    }
  }

  [date, product, service, stage, guidesOnly].forEach((control) => control.addEventListener("change", render));
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      $(button.dataset.filter).value = button.dataset.value;
      render();
      if (button.dataset.filter === "explorer-service") $("product-heading").scrollIntoView({ behavior: "auto", block: "nearest" });
    });
  });
  $("explorer-prev").addEventListener("click", () => navigate(-1));
  $("explorer-next").addEventListener("click", () => navigate(1));
  $("explorer-clear").addEventListener("click", () => {
    date.value = "";
    product.value = "";
    service.value = "";
    stage.value = "";
    guidesOnly.checked = false;
    render();
  });

  BriefAnnouncements.load().then((data) => {
    rows = data.rows;
    curated = data.curated;
    dates = Array.from(new Set(rows.map((item) => item.publishedDate))).sort();
    if (!dates.length) {
      $("explorer-count").textContent = "No announcements available yet";
      $("explorer-status").textContent = "The next successful feed scan will update this view.";
      return;
    }
    date.min = dates[0];
    date.max = dates[dates.length - 1];
    date.value = params.get("date") || "";
    setOption(product, params.get("product"));
    setOption(service, params.get("service"));
    setOption(stage, params.get("stage"));
    guidesOnly.checked = params.get("guides") === "1";
    const coverage = `${prettyDate(dates[0])} to ${prettyDate(dates[dates.length - 1])}`;
    $("hero-coverage").textContent = `Available announcements: ${coverage}. Rolling 12-month archive; coverage is not exhaustive.`;
    const guides = rows.filter((item) => item.guideId).length + curated.filter((item) => item.briefingPath).length;
    $("guide-status").textContent = `${guides} researched guides are available in the current archive. Other announcements have automated briefings; their practice and product tags are suggestions.`;
    $("explorer-status").textContent = `Available dated announcements: ${coverage}. The archive retains a rolling 12 months after successful scans, but sources and dates may have gaps. Feed updated ${new Date(data.generatedAt).toLocaleString()}. Month-only updates appear under available dates, not on a specific day.`;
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
