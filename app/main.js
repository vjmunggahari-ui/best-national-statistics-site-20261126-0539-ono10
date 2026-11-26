// WorldLedger router and state. One job: read the hash, render the view,
// wire the controls. No network, no storage: compare picks live in the URL
// hash, so a comparison is a link anyone can open.
import { renderHome, renderCountry, renderCompare, renderRankings, renderSources, mountCharts } from "./views.js";

const view = document.getElementById("view");
const state = { q: "", region: "", sortKey: "pop", sortDir: -1, rankKey: "gdppc", compare: [], trendKey: "pop", compareRegion: "" };

function parseHash(){
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const page = parts[0] || "";
  if (page === "country") return { page, code: (parts[1] || "").toUpperCase() };
  if (page === "compare") {
    const codes = (parts[1] || "").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
    return { page, compare: codes.slice(0, 4) };
  }
  if (page === "rankings") return { page, rankKey: parts[1] || "gdppc" };
  if (page === "sources") return { page };
  return { page: "home" };
}
function render(){
  const route = parseHash();
  state.compare = route.compare || state.compare;
  if (route.rankKey) state.rankKey = route.rankKey;
  let html = "";
  if (route.page === "country") html = renderCountry(route.code, state);
  else if (route.page === "compare") html = renderCompare(state);
  else if (route.page === "rankings") html = renderRankings(state);
  else if (route.page === "sources") html = renderSources();
  else html = renderHome(state);
  view.innerHTML = html;
  document.querySelectorAll("nav a").forEach(a => {
    const href = a.getAttribute("href");
    const on = (route.page === "home" && href === "#/") ||
      (route.page === "rankings" && href.startsWith("#/rankings")) ||
      (route.page === "compare" && href.startsWith("#/compare")) ||
      (route.page === "sources" && href === "#/sources");
    a.classList.toggle("active", on);
  });
  requestAnimationFrame(() => mountCharts(state));
  window.scrollTo(0, 0);
}
function goCompare(code){
  const set = new Set(state.compare);
  if (set.has(code)) set.delete(code);
  else if (set.size < 4) set.add(code);
  state.compare = [...set];
  location.hash = "#/compare/" + state.compare.join(",");
}
view.addEventListener("click", ev => {
  const sort = ev.target.closest("[data-sort]");
  if (sort){
    const key = sort.dataset.sort;
    if (state.sortKey === key) state.sortDir *= -1;
    else { state.sortKey = key; state.sortDir = key === "name" || key === "region" ? 1 : -1; }
    render();
    return;
  }
  const chip = ev.target.closest("[data-region]");
  if (chip){ state.region = chip.dataset.region; render(); return; }
  const cmp = ev.target.closest("[data-compare]");
  if (cmp){ goCompare(cmp.dataset.compare); return; }
  const pick = ev.target.closest("[data-pick]");
  if (pick){ goCompare(pick.dataset.pick); return; }
  const trend = ev.target.closest("[data-trend]");
  if (trend){ state.trendKey = trend.dataset.trend; render(); return; }
  const creg = ev.target.closest("[data-cregion]");
  if (creg){ state.compareRegion = creg.dataset.cregion; render(); return; }
});
view.addEventListener("input", ev => {
  if (ev.target.id === "search"){
    state.q = ev.target.value;
    const pos = ev.target.selectionStart;
    render();
    const input = document.getElementById("search");
    if (input){ input.focus(); input.setSelectionRange(pos, pos); }
  }
});
view.addEventListener("keydown", ev => {
  if (ev.key === "Enter" && ev.target.matches("[data-sort]")){
    const key = ev.target.dataset.sort;
    if (state.sortKey === key) state.sortDir *= -1;
    else { state.sortKey = key; state.sortDir = -1; }
    render();
  }
});
window.addEventListener("hashchange", render);
render();
