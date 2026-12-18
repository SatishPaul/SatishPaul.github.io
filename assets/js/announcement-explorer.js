(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const date = $("explorer-date");
  const product = $("explorer-product");
  const service = $("explorer-service");
  const results = $("explorer-results");
  let rows = [];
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
    const selected = rows.filter((item) => item.publishedDate === date.value &&
      (!product.value || item.products.includes(product.value)) &&
      (!service.value || (item.industries || []).some((entry) => entry.name === service.value)));
    $("explorer-count").textContent = `${selected.length} ${selected.length === 1 ? "update" : "updates"}${date.value ? " · " + prettyDate(date.value) : ""}`;
    results.replaceChildren();
    if (!selected.length) {
      results.appendChild(node("p", "explorer-empty", "No matching announcements on this publication date. Try another date or clear a filter."));
    }
    selected.forEach((item) => {
      const card = node("article", "explorer-card");
      card.appendChild(node("p", "explorer-meta", `${item.source} · ${prettyDate(item.publishedDate)}`));
      const heading = node("h4");
      const link = node("a", "", item.title);
      const query = new URLSearchParams({ id: item.link, date: date.value, product: product.value, service: service.value });
      link.href = "../announcement/?" + query.toString();
      heading.appendChild(link);
      card.appendChild(heading);
      card.appendChild(node("p", "explorer-summary", (item.summary || "Source summary unavailable.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, "")));
      const tags = node("div", "explorer-tags");
      item.products.forEach((area) => tags.appendChild(node("span", "", area)));
      (item.industries || []).forEach((entry) => tags.appendChild(node("span", "service-tag", entry.name)));
      card.appendChild(tags);
      card.appendChild(node("span", "explorer-read", "Read the briefing →"));
      results.appendChild(card);
    });
    $("explorer-prev").disabled = !dates.some((d) => d < date.value);
    $("explorer-next").disabled = !dates.some((d) => d > date.value);
  }

  function setOption(select, value) {
    if (Array.from(select.options).some((option) => option.value === value)) select.value = value;
  }

  function navigate(direction) {
    const candidates = dates.filter((d) => direction < 0 ? d < date.value : d > date.value);
    if (candidates.length) {
      date.value = direction < 0 ? candidates[candidates.length - 1] : candidates[0];
      render();
    }
  }

  [date, product, service].forEach((control) => control.addEventListener("change", render));
  $("explorer-prev").addEventListener("click", () => navigate(-1));
  $("explorer-next").addEventListener("click", () => navigate(1));
  $("explorer-clear").addEventListener("click", () => {
    date.value = dates[dates.length - 1] || "";
    product.value = "";
    service.value = "";
    render();
  });

  BriefAnnouncements.load().then((data) => {
    rows = data.rows;
    dates = Array.from(new Set(rows.map((item) => item.publishedDate))).sort();
    if (!dates.length) {
      $("explorer-count").textContent = "No announcements available yet";
      $("explorer-status").textContent = "The next successful feed scan will update this view.";
      return;
    }
    date.min = dates[0];
    date.max = dates[dates.length - 1];
    date.value = params.get("date") || dates[dates.length - 1];
    if (!date.value) date.value = dates[dates.length - 1];
    setOption(product, params.get("product"));
    setOption(service, params.get("service"));
    $("explorer-status").textContent = "Feed updated " + new Date(data.generatedAt).toLocaleString() + ". Coverage and tags are automated; verify details in the source.";
    render();
  }).catch((error) => {
    $("explorer-count").textContent = "Announcements could not be loaded";
    $("explorer-status").textContent = "Please try again later.";
    console.error(error);
  });
})();
