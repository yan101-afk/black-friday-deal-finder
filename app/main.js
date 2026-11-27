// The deal finder: search, filters, sorting and deal pages on hash routes.
//
//   #/                     the full list, with the filter bar
//   #/deal/<id>            one deal, with its verdict and cross-store prices
//   #/search/<words>       the list with that search already applied
//   #/category/<name>      the list filtered to one category
//
// Everything runs from the site's own files: the deals live in data.js,
// nothing is fetched from another origin, and each deal links out to its
// store. window.__shotReady is false while a page renders and true once
// it is on screen, so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from "./data.js";
import { dealList, dealPage, notFound, percentOff, dollarsOff } from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { query: "", category: "all", store: "all", minOff: 0, sort: "discount" };

const avgOff = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
const best = deals.reduce((a, d) => (percentOff(d) > percentOff(a) ? d : a), deals[0]);

function option(value, label, selected) {
  return `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`;
}

function filterBar() {
  return `<div class="filters">
  <label>Search <input id="q" type="search" placeholder="Try “airpods” or “TV”" value="${state.query.replace(/"/g, "&quot;")}"></label>
  <label>Category <select id="cat">${option("all", "All categories", state.category)}${categories
    .map((c) => option(c, c, state.category))
    .join("")}</select></label>
  <label>Store <select id="store">${option("all", "All stores", state.store)}${stores
    .map((s) => option(s, s, state.store))
    .join("")}</select></label>
  <label>Discount <select id="minoff">
    ${option("0", "Any discount", "0")}
    ${option("25", "25% off or more", "25")}
    ${option("40", "40% off or more", "40")}
    ${option("50", "50% off or more", "50")}
  </select></label>
  <label>Sort <select id="sort">
    ${option("discount", "Biggest discount", state.sort)}
    ${option("saved", "Most dollars saved", state.sort)}
    ${option("price", "Lowest price", state.sort)}
    ${option("az", "A to Z", state.sort)}
  </select></label>
</div>`;
}

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.category === "all" || d.category === state.category) &&
      (state.store === "all" || d.store === state.store) &&
      percentOff(d) >= state.minOff,
  );
  if (state.sort === "discount") shown.sort((a, b) => percentOff(b) - percentOff(a));
  if (state.sort === "saved") shown.sort((a, b) => dollarsOff(b) - dollarsOff(a));
  if (state.sort === "price") shown.sort((a, b) => a.price - b.price);
  if (state.sort === "az") shown.sort((a, b) => a.title.localeCompare(b.title));
  return shown;
}

function renderStats(count) {
  stats.innerHTML = `<strong>${count} of ${deals.length} deals</strong> · average discount ${avgOff}% · biggest cut: ${best.title}, ${percentOff(best)}% off (${dollarsOff(best).toLocaleString("en-US", { style: "currency", currency: "USD" })} saved) · prices checked ${new Date(CHECKED_AT).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC`;
}

function renderList() {
  const shown = applyFilters();
  document.title = "Black Friday Deal Finder 2026";
  app.innerHTML = `<h1>Black Friday deals 2026</h1>
  <p class="lede">Real Black Friday and Cyber Monday deals, each price-checked at its store on 27 November 2026. Search, filter by category or store, and sort by the biggest cut — every deal shows its sale price, usual price, discount and when it was checked.</p>
  ${filterBar()}
  <p class="count" id="count">${shown.length} deal${shown.length === 1 ? "" : "s"} shown</p>
  ${dealList(shown)}`;
  renderStats(shown.length);
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  minoff.value = String(state.minOff);
  q.addEventListener("input", () => {
    state.query = q.value;
    const fresh = applyFilters();
    document.getElementById("count").textContent = `${fresh.length} deal${fresh.length === 1 ? "" : "s"} shown`;
    const grid = app.querySelector(".grid, .empty");
    if (grid) grid.outerHTML = dealList(fresh);
    renderStats(fresh.length);
  });
  cat.addEventListener("change", () => {
    state.category = cat.value;
    renderList();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    renderList();
  });
  minoff.addEventListener("change", () => {
    state.minOff = Number(minoff.value);
    renderList();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    renderList();
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash;
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const searchMatch = hash.match(/^#\/search\/(.+)/);
  const catMatch = hash.match(/^#\/category\/(.+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealPage(found) : notFound();
    stats.innerHTML = "";
  } else {
    if (searchMatch) state.query = decodeURIComponent(searchMatch[1]);
    if (catMatch) state.category = decodeURIComponent(catMatch[1]);
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
