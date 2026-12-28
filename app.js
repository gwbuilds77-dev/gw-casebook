/**
 * GW Casebook (No Hype) — Zero-dependency ES Module frontend
 * Reads ./data/cases.json (built by scripts/validate_cases.py --build)
 */

// Keep the standalone article readable until both the UI and data are ready.
if (document.body.classList.contains("static-mode")) {
  const home = new URL("./index.html", import.meta.url);
  const response = await fetch(home, { mode: "same-origin", redirect: "error" });
  if (!response.ok) throw new Error("Cannot load reader UI");
  const shell = new DOMParser().parseFromString(await response.text(), "text/html");
  shell.querySelectorAll("script, noscript, #article-index").forEach(node => node.remove());
  if (!shell.getElementById("case-dialog")) throw new Error("Missing reader UI");
  for (const link of shell.body.querySelectorAll('a[href^="./"]')) {
    link.href = new URL(link.getAttribute("href"), home).href;
  }
  document.body.append(...shell.body.children);
}

const CATEGORIES = ["全部", "教育", "程式與開發", "AI 新聞", "其他"];

const SVG_NS = "http://www.w3.org/2000/svg";

/** Inline Lucide icon geometries (24x24 viewBox, stroke-only). */
const LUCIDE_PATHS = {
  "shield-check": [
    "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
    "m9 12 2 2 4-4",
  ],
  star: ["m12 2 3.1 6.3 7 .9-5.1 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5.1-4.9 7-.9Z"],
  "arrow-right": ["M5 12h14", "m12 5 7 7-7 7"],
  "arrow-up-right": ["M7 7h10v10", "M7 17 17 7"],
  "play-circle": ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M10 8l6 4-6 4V8Z"],
  "graduation-cap": [
    "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",
    "M22 10v6",
    "M6 12.5V16a6 3 0 0 0 12 0v-3.5",
  ],
  "code-2": ["m18 16 4-4-4-4", "m6 8-4 4 4 4", "m14.5 4-5 16"],
  newspaper: [
    "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2",
    "M18 14h-8",
    "M15 18h-5",
    "M10 6h8v4h-8V6Z",
  ],
  compass: [
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    "M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z",
  ],
};

const CATEGORY_ICON_MAP = {
  教育: "graduation-cap",
  程式與開發: "code-2",
  "AI 新聞": "newspaper",
  其他: "compass",
};

function createLucideIcon(name, sizeClass = "lucide--xs", extraClass = "") {
  const paths = LUCIDE_PATHS[name];
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", `lucide ${sizeClass}${extraClass ? ` ${extraClass}` : ""}`);
  if (paths) {
    for (const d of paths) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
  }
  return svg;
}

const state = {
  cases: [],
  activeCategory: "全部",
  query: "",
  activeCaseId: null,
  checkOnly: false,
  storyScroll: 0,
  copyResetTimer: null,
};

const els = {
  controlsSentinel: document.getElementById("controls-sentinel"),
  controlsBar: document.getElementById("controls-bar"),
  totalCountMeta: document.getElementById("total-count-meta"),
  indexUpdatedAt: document.getElementById("index-updated-at"),
  categoryTabs: Array.from(document.querySelectorAll(".category-tab")),
  categoryNav: document.querySelector(".category-tabs"),
  searchBox: document.querySelector(".search-box"),
  searchInput: document.getElementById("search-input"),
  searchClear: document.getElementById("search-clear"),
  resultsSummary: document.getElementById("results-summary"),
  casesGrid: document.getElementById("cases-grid"),
  emptyState: document.getElementById("empty-state"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  missingCaseBanner: document.getElementById("missing-case-banner"),
  missingCaseText: document.getElementById("missing-case-text"),
  missingCaseDismiss: document.getElementById("missing-case-dismiss"),
  loadErrorBanner: document.getElementById("load-error-banner"),
  loadErrorText: document.getElementById("load-error-text"),
  backToTop: document.getElementById("back-to-top"),
  dialog: document.getElementById("case-dialog"),
  dialogBody: document.getElementById("dialog-body"),
  readingProgress: document.getElementById("reading-progress"),
  dialogCloseBtn: document.getElementById("dialog-close-btn"),
  dialogCategory: document.getElementById("dialog-category"),
  dialogExampleBadge: document.getElementById("dialog-example-badge"),
  dialogVerified: document.getElementById("dialog-verified"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogTaxonomy: document.getElementById("dialog-taxonomy"),
  dialogStory: document.getElementById("dialog-story"),
  dialogTakeaways: document.getElementById("dialog-takeaways"),
  takeawayProven: document.getElementById("takeaway-proven"),
  takeawayNotProven: document.getElementById("takeaway-not-proven"),
  takeawayFirstStep: document.getElementById("takeaway-first-step"),
  takeawayPromptWrap: document.getElementById("takeaway-prompt-wrap"),
  takeawayPrompt: document.getElementById("takeaway-prompt"),
  takeawayCopy: document.getElementById("takeaway-copy"),
  takeawayCopyStatus: document.getElementById("takeaway-copy-status"),
  takeawayCopyText: document.getElementById("takeaway-copy-text"),
  takeawayTestNote: document.getElementById("takeaway-test-note"),
  dialogClaimSection: document.getElementById("dialog-claim-section"),
  dialogCheckcardHead: document.getElementById("dialog-checkcard-head"),
  dialogClaim: document.getElementById("dialog-claim"),
  dialogEvidence: document.getElementById("dialog-evidence"),
  dialogDumb: document.getElementById("dialog-dumb"),
  dialogSmart: document.getElementById("dialog-smart"),
  dialogRisk: document.getElementById("dialog-risk"),
  dialogSourceLink: document.getElementById("dialog-source-link"),
  readerSource: document.getElementById("reader-source-label"),
  dialogView: document.getElementById("dialog-view"),
  retryLoad: document.getElementById("retry-load"),
  dialogSourcePlaceholder: document.getElementById("dialog-source-placeholder"),
  dialogCopyLink: document.getElementById("dialog-copy-link"),
  dialogCopyText: document.getElementById("dialog-copy-text"),
  dialogVideoLink: document.getElementById("dialog-video-link"),
  dialogDemoNote: document.getElementById("dialog-demo-note"),
};

/**
 * Only allow http/https URLs for external anchors.
 */
function safeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}

// Keep resource links stable when navigating between the archive and article paths.
const root = new URL("./", import.meta.url);
for (const link of document.querySelectorAll('a[href^="."], link[href^="."]')) {
  link.href = new URL(link.getAttribute("href"), document.baseURI).href;
}
const evidenceFilter = document.querySelector("#evidence-filter");
const savedFilter = document.querySelector("#saved-filter");
const pairDialog = document.querySelector("#pair-dialog");
const pairBar = document.querySelector("#pair-bar");
const savedKey = "gw-casebook-saved";
let savedOnly = false;
let pair = [];

// Only article IDs, reading times and the last seen timeline revision stay on this device.
const readingKey = "gw-casebook-reading-v1";
const readingFilter = document.querySelector("#reading-filter");
const tagPanel = document.querySelector("#tag-panel");
const tagSearch = document.querySelector("#tag-search");
const tagIndex = document.querySelector("#tag-index");
const selectedTag = document.querySelector("#selected-tag");
const tagKey = value => foldSearch(value).replace(/\s+/g, "");
const tagsByKey = new Map();
const recordsById = new Map();
let activeTag = "";
let reading = readActivity();

function readActivity() {
  try {
    const rows = JSON.parse(localStorage.getItem(readingKey));
    if (Array.isArray(rows)) return new Map(rows.filter(row =>
      Array.isArray(row) && typeof row[0] === "string" && row[1] &&
      typeof row[1] === "object" && !Array.isArray(row[1])));
  } catch { /* Private browsing may block storage. */ }
  return new Map();
}

function writeActivity() {
  try {
    localStorage.setItem(readingKey, JSON.stringify([...reading]));
  } catch {
    document.querySelector("#activity-warning").hidden = false;
    document.querySelector("#reader-warning").hidden = false;
  }
}

function unseen(record) {
  const entry = reading.get(record.id);
  return entry && entry.revision !== record._revision && record.updates.length > 0;
}

function matchesReading(record) {
  const entry = reading.get(record.id);
  switch (readingFilter.value) {
    case "read": return Boolean(entry?.at);
    case "unread": return !entry?.at;
    case "following": return Boolean(entry?.following);
    case "new": return unseen(record);
    case "timeline": return record.updates.length > 0;
    default: return true;
  }
}

function updateReadingLabels() {
  const count = state.cases.filter(unseen).length;
  const notice = document.querySelector("#new-updates");
  notice.hidden = !count;
  notice.textContent = `有新進度 · ${count}`;
  const clear = document.querySelector("#forget-reading");
  clear.hidden = readingFilter.value !== "read" || !state.cases.some(c => reading.get(c.id)?.at);
  document.querySelector("#activity-note").hidden = !readingFilter.value;
  for (const slot of els.casesGrid.children) {
    const badge = slot.querySelector(".reading-badge");
    const record = recordsById.get(slot.firstElementChild.dataset.caseId);
    const entry = reading.get(record.id);
    badge.classList.toggle("has-update", Boolean(unseen(record)));
    badge.textContent = unseen(record) ? "有新進度" : entry?.at ? "已讀" : "未讀";
    if (readingFilter.value === "read" && entry?.at) {
      badge.textContent = new Date(entry.at).toLocaleString("zh-TW", {
        month:"numeric", day:"numeric", hour:"2-digit", minute:"2-digit"
      });
    }
  }
}

function changeActivity(record, changes) {
  const previous = reading.get(record.id) || {revision:record._revision};
  const next = {...previous, ...changes};
  if (next.at || next.following) reading.set(record.id, next);
  else reading.delete(record.id);
  writeActivity();
  updateReaderButtons(record);
  updateReadingLabels();
}

function updateReaderButtons(record) {
  const entry = reading.get(record.id);
  const follow = document.querySelector("#follow-case");
  follow.textContent = entry?.following ? "✓ 追蹤中" : "追蹤進度";
  follow.setAttribute("aria-pressed", String(Boolean(entry?.following)));
  follow.onclick = () => changeActivity(record, {following: !entry?.following});
  const mark = document.querySelector("#mark-case");
  mark.textContent = entry?.at ? "標為未讀" : "標為已讀";
  mark.onclick = () => changeActivity(record, entry?.at ? {at:0} : {at:Date.now(), revision:record._revision});
}

function renderTimeline(record) {
  const panel = document.querySelector("#timeline");
  panel.classList.remove("timeline-drawing");
  timelineDrawVersion++;
  panel.hidden = !record.updates.length;
  panel.open = Boolean(unseen(record));
  const latest = record.updates.at(-1);
  panel.querySelector("summary").textContent = latest ? "案例進度 · " + latest.date : "";
  const list = panel.querySelector("ol");
  list.replaceChildren();
  for (const item of [...record.updates].reverse()) {
    const row = element("li", "");
    const link = element("a", "查看來源");
    link.href = safeHttpUrl(item.source_url);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    row.append(element("time", item.date), element("p", item.summary), link);
    list.append(row);
  }
  const card = document.querySelector("#download-card");
  card.hidden = !record.share_card;
  if (record.share_card) {
    card.href = new URL(record.share_card, root).href;
    card.download = "GW-" + record.id + ".png";
  }
  updateReaderButtons(record);
}

function tagHref(value) {
  const url = new URL(root);
  if (value) url.searchParams.set("tag", value);
  return url.href;
}

function topicLink(label, count) {
  const link = element("a", "#" + label);
  link.href = tagHref(label);
  link.className = "meta-chip topic";
  if (count) link.append(element("span", String(count)));
  if (tagKey(label) === activeTag) link.setAttribute("aria-current", "true");
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || els.dialog.open) return;
    event.preventDefault();
    setTag(tagKey(label) === activeTag ? "" : label, true, link);
  };
  return link;
}

function renderTagIndex() {
  tagIndex.replaceChildren();
  const term = tagKey(tagSearch.value.replace(/^#/, ""));
  const matches = [...tagsByKey.entries()].filter(([key]) => key.includes(term));
  matches.sort((a,b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label,"zh-TW"));
  for (const [, {label, count}] of matches) tagIndex.append(topicLink(label, count));
  if (!matches.length) tagIndex.textContent = "找不到符合的標籤";
}

function setTag(value, push = true, trigger = null) {
  // Measure before the index/card is replaced; the animated copy is decorative.
  const origin = push && value && trigger && canMove() ? trigger.getBoundingClientRect() : null;
  clearDiscoveryFlights("tag");
  activeTag = tagKey(value);
  if (push) history.pushState(null, "", tagHref(value));
  tagPanel.open = false;
  tagSearch.value = "";
  selectedTag.hidden = !activeTag;
  const displayTag = tagsByKey.get(activeTag)?.label || value;
  selectedTag.textContent = "#" + displayTag + " ×";
  selectedTag.setAttribute("aria-label", "移除標籤 " + displayTag);
  renderTagIndex();
  renderCases();
  if (push) {
    (activeTag ? selectedTag : tagPanel.querySelector("summary")).focus({preventScroll:true});
    document.querySelector("#cases-section").scrollIntoView({block:"start", ...(origin ? {behavior:"instant"} : {})});
    if (origin && activeTag) {
      const target = selectedTag.getBoundingClientRect();
      if (visibleRect(target)) flyDiscovery(origin, target, "#" + displayTag, "tag", selectedTag);
    }
  }
}

function initReading() {
  tagsByKey.clear();
  recordsById.clear();
  for (const record of state.cases) {
    recordsById.set(record.id, record);
    record._tags = new Set();
    for (const label of record.tags || []) {
      const key = tagKey(label);
      if (record._tags.has(key)) continue;
      record._tags.add(key);
      if (!tagsByKey.has(key)) tagsByKey.set(key, {label, count:0});
      tagsByKey.get(key).count++;
    }
    // Keep old shared links searchable without adding aliases to the topic index.
    for (const label of record.legacy_tags || []) record._tags.add(tagKey(label));
    record.updates ||= [];
    record._revision = JSON.stringify([record.updates.length, record.updates.at(-1)]);
  }
  const timeline = document.querySelector("#timeline");
  timeline.ontoggle = () => {
    if (timeline.open && !timeline.hidden) scheduleTimelineDraw();
    else {
      timelineDrawVersion++;
      timeline.classList.remove("timeline-drawing");
    }
  };
  tagSearch.oninput = renderTagIndex;
  tagPanel.onkeydown = event => {
    if (event.key === "Escape") {
      tagPanel.open = false;
      tagPanel.querySelector("summary").focus();
    }
  };
  selectedTag.onclick = () => setTag("");
  readingFilter.onchange = () => renderCases();
  document.querySelector("#new-updates").onclick = () => {
    readingFilter.value = "new";
    renderCases();
    readingFilter.focus();
  };
  document.querySelector("#forget-reading").onclick = () => {
    if (!confirm("清除此瀏覽器的全部閱讀紀錄？收藏與追蹤會保留。")) return;
    for (const [id, entry] of reading) {
      if (entry.following) reading.set(id, {...entry, at:0});
      else reading.delete(id);
    }
    writeActivity();
    readingFilter.value = "";
    renderCases();
    readingFilter.focus();
  };
  setTag(new URLSearchParams(location.search).get("tag") || "", false);
}

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey));
    if (Array.isArray(ids)) return new Set(ids);
  } catch { /* Storage may be blocked. Keep an in-memory list. */ }
  return new Set();
}
let saved = readSaved();

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function updateActions() {
  savedFilter.setAttribute("aria-pressed", String(savedOnly));
  document.querySelector("#saved-note").hidden = !savedOnly;
  const count = savedFilter.querySelector(".saved-total");
  count.textContent = String(state.cases.filter(c => saved.has(c.id)).length);
  for (const button of document.querySelectorAll("[data-save], [data-pair]")) {
    const isSave = button.hasAttribute("data-save");
    const active = isSave ? saved.has(button.dataset.save) : pair.includes(button.dataset.pair);
    button.setAttribute("aria-pressed", String(active));
    if (isSave) button.querySelector(".save-label").textContent = active ? "已收藏" : "收藏";
    else button.textContent = active ? "✓ 已選" : "＋ 對照";
    button.disabled = !isSave && !active && pair.length === 2;
  }
  pairBar.hidden = !pair.length;
  const selectedList = document.querySelector("#pair-selected-list");
  selectedList.replaceChildren();
  pair.forEach(id => {
    const record = state.cases.find(item => item.id === id); if (!record) return;
    const chip = element("span", ""); chip.className = "pair-selected-chip";
    const title = element("span", record.title); title.className = "pair-selected-title";
    const remove = element("button", "×"); remove.type = "button"; remove.dataset.removePair = id; remove.setAttribute("aria-label", "移除對照案例：" + record.title);
    chip.append(title, remove); selectedList.append(chip);
  });
  document.querySelector("#pair-start").disabled = pair.length !== 2;
  document.querySelector("#pair-count").textContent = pair.length === 1 ? "再選一篇" : "選擇兩篇案例";
}

function actionsFor(record, allowPair) {
  const row = document.createElement("div");
  row.className = "case-actions";
  const save = element("button", "");
  save.append(createLucideIcon("star", "lucide--xs", "save-star"), element("span", "收藏"));
  save.lastElementChild.className = "save-label";
  save.dataset.save = record.id;
  save.setAttribute("aria-label", "收藏 " + record.title);
  save.onclick = () => {
    const adding = !saved.has(record.id);
    if (!adding) saved.delete(record.id);
    else saved.add(record.id);
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
    } catch {
      if (els.dialog.open) row.querySelector("span").textContent = "收藏僅限本次瀏覽";
      document.querySelector("#storage-note").hidden = false;
    }
    if (savedOnly) {
      renderCases();
      if (!els.dialog.open) savedFilter.focus();
    } else updateActions();
    if (canMove()) {
      const count = savedFilter.querySelector(".saved-total");
      pulseDiscovery(count, [{opacity:.35,transform:"translateY(4px)"},{opacity:1,transform:"none"}], 190);
      // Re-rendering a saved-only list may remove the original control.
      const icon = save.isConnected ? save.querySelector(".save-star") : null;
      if (icon) pulseDiscovery(icon, adding
        ? [{transform:"scale(.78)"},{transform:"scale(1.32) rotate(8deg)",offset:.46},{transform:"none"}]
        : [{transform:"none"},{transform:"scale(.78)",offset:.45},{transform:"none"}], adding ? 360 : 220);
    }
  };
  row.append(element("span", record.evidence_type), save);
  if (allowPair) {
    const select = element("button", "對照");
    select.dataset.pair = record.id;
    select.setAttribute("aria-label", "對照 " + record.title);
    select.onclick = () => {
      const adding = !pair.includes(record.id);
      if (adding && pair.length >= 2) return;
      const origin = adding && canMove() ? select.getBoundingClientRect() : null;
      const first = !pair.length;
      pair = adding ? [...pair, record.id] : pair.filter(id => id !== record.id);
      clearDiscoveryFlights("paper");
      updateActions();
      if (origin) {
        const chip = [...pairBar.querySelectorAll(".pair-selected-chip")]
          .find(node => node.querySelector("[data-remove-pair]")?.dataset.removePair === record.id);
        if (chip) {
          const target = chip.getBoundingClientRect();
          if (first) pulseDiscovery(pairBar, [{translate:"0 6px",opacity:0},{translate:"0 0",opacity:1}], 190);
          flyDiscovery(origin, target, record.title, "paper", chip);
        }
      }
    };
    row.append(select);
  }
  return row;
}

function showRelated(record) {
  const section = document.querySelector("#related");
  section.replaceChildren(element("h3", "相關案例"));
  const matches = (record.related || []).filter(({id}) => recordsById.has(id));
  section.hidden = !matches.length;
  for (const {id, question} of matches) {
    const c = recordsById.get(id);
    const evidence = c.evidence_type === record.evidence_type
      ? "同為" + c.evidence_type
      : record.evidence_type + " → " + c.evidence_type;
    const reason = question + " · " + evidence;
    const link = element("a", "");
    const title = element("span", c.title);
    title.className = "related-title";
    link.append(element("small", reason), title);
    link.href = caseHref(c.id);
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigateRelated(c.id, link.href);
    };
    section.append(link);
  }
}

function pairHref() {
  const url = new URL(root);
  url.searchParams.set("compare", pair.join(","));
  return url.href;
}

function showPair() {
  const records = pair.map(id => state.cases.find(c => c.id === id));
  const table = document.querySelector("#pair-table");
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (const [index, record] of records.entries()) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.id = "pair-" + index;
    const link = element("a", record.title);
    link.href = caseHref(record.id);
    cell.append(link);
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [label, field] of [["證據類型", "evidence_type"], ["來源", "source_label"],
    ["查核日期", "verified_date"], ["摘要", "claim_summary"], ["關鍵證據", "evidence_quote_and_data"],
    ["常見誤區", "dumb_approach"], ["更好的做法", "smart_takeaway"], ["限制與風險", "limitations_and_risks"],
    ["自己能試的第一步", "first_step"]]) {
    const group = element("th", label);
    group.colSpan = 2;
    group.id = "field-" + field;
    body.insertRow().append(group);
    const row = body.insertRow();
    for (const [index, record] of records.entries()) {
      const cell = row.insertCell();
      cell.setAttribute("headers", "pair-" + index + " " + group.id);
      if (field === "source_label" && safeHttpUrl(record.source_url)) {
        const link = element("a", record[field] || "查看來源");
        link.href = safeHttpUrl(record.source_url);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        cell.append(link);
      } else appendRichText(cell, (field === "first_step"
        ? record.reader_takeaways?.first_step : record[field]) || "未提供");
    }
  }
  document.querySelector("#pair-copy").textContent = "複製對照連結";
  document.querySelector("#pair-url").hidden = true;
  pairDialog.showModal();
  table.parentElement.scrollTop = 0;
}

function bindDiscovery() {
  pairBar.addEventListener("click", event => {
    const remove = event.target.closest("[data-remove-pair]");
    if (!remove) return;
    const id = remove.dataset.removePair;
    pair = pair.filter(item => item !== id);
    clearDiscoveryFlights("paper");
    updateActions();
    // Rebuilding the chip list removes the focused button; restore a useful target.
    const next = pairBar.querySelector("[data-remove-pair]");
    const original = [...els.casesGrid.querySelectorAll("[data-pair]")].find(button => button.dataset.pair === id);
    (next || original || savedFilter).focus({preventScroll:true});
  });
  document.addEventListener("click", event => {
    if (tagPanel.open && !tagPanel.contains(event.target)) tagPanel.open = false;
  });
  evidenceFilter.onchange = () => renderCases({animate:true});
  savedFilter.onclick = () => {
    savedOnly = !savedOnly;
    renderCases({animate:true});
  };
  window.addEventListener("storage", event => {
    if (event.key === readingKey || event.key === null) {
      reading = readActivity();
      if (state.activeCaseId) updateReaderButtons(state.cases.find(c => c.id === state.activeCaseId));
      if (readingFilter.value && !els.dialog.open) renderCases();
      else updateReadingLabels();
    }
    if (event.key !== savedKey && event.key !== null) return;
    saved = readSaved();
    if (savedOnly) renderCases();
    else updateActions();
  });
  document.querySelector("#pair-clear").onclick = () => {
    const first = document.querySelector('[data-pair][aria-pressed="true"]');
    pair = [];
    clearDiscoveryFlights("paper");
    updateActions();
    (first || savedFilter).focus();
  };
  document.querySelector("#pair-start").onclick = () => {
    history.pushState({fromPairList:true}, "", pairHref());
    showPair();
  };
  document.querySelector("#pair-close").onclick = () => pairDialog.close();
  pairDialog.onclose = () => {
    if (!new URLSearchParams(location.search).has("compare")) return;
    if (history.state?.fromPairList) history.back();
    else history.replaceState(null, "", root);
  };
  document.querySelector("#pair-copy").onclick = async event => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(pairHref());
      button.textContent = "已複製連結";
    } catch {
      const field = document.querySelector("#pair-url");
      field.hidden = false;
      field.value = pairHref();
      field.select();
    }
  };
}

function caseHref(id, checkOnly = false) {
  if (!checkOnly) return new URL("assets/articles/" + id + ".html", root).href;
  const url = new URL(root);
  url.searchParams.set("case", id);
  url.searchParams.set("view", "check");
  return url.href;
}

function clearCaseUrl() {
  history.replaceState(null, "", root);
}

function articleId() {
  return new URLSearchParams(location.search).get("case") ||
    location.pathname.match(/\/assets\/articles\/([a-z0-9-]+)\.html$/)?.[1];
}

function foldSearch(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[‐‑–—−]/g, "-");
}

function normalizeForSearch(record) {
  const parts = [
    record.id,
    record.category,
    record.title,
    record.claim_summary,
    ...(record.updates || []).map(entry => entry.summary),
    record.evidence_quote_and_data,
    record.dumb_approach,
    record.smart_takeaway,
    record.limitations_and_risks,
    ...Object.values(record.reader_takeaways || {}).filter(value => typeof value === "string"),
    record.source_label,
    record.source_url,
    ...(Array.isArray(record.story_blocks)
      ? record.story_blocks.map((block) =>
          stripInlineMarks(block.text || block.caption || ""),
        )
      : []),
    ...(Array.isArray(record.tools) ? record.tools : []),
    ...(Array.isArray(record.tags) ? record.tags : []),
    ...(record.entities || []),
    ...(record.legacy_tags || []),
  ];
  // Keep field boundaries so two neighboring fields cannot form a false match.
  return parts.filter(Boolean).map((part) => foldSearch(part).replace(/\s+/g, "")).join(" ");
}

function getFilteredCases() {
  const terms = foldSearch(state.query).trim().split(/\s+/)
    .map((term) => term.replace(/^#(?=.)/, ""));
  const results = state.cases.filter((item) =>
    matchesReading(item) && (!activeTag || item._tags.has(activeTag)) &&
    (state.activeCategory === "全部" || item.category === state.activeCategory) &&
    (!savedOnly || saved.has(item.id)) &&
    (!evidenceFilter.value || evidenceFilter.value === item.evidence_type) &&
    terms.every((term) => item._searchText.includes(term)),
  );
  if (readingFilter.value === "read") results.sort((a,b) => reading.get(b.id).at - reading.get(a.id).at);
  return results;
}

function updateCategoryCounts() {
  const counts = Object.fromEntries(CATEGORIES.map((cat) => [cat, 0]));
  counts["全部"] = state.cases.length;
  for (const item of state.cases) {
    if (Object.hasOwn(counts, item.category)) {
      counts[item.category] += 1;
    }
  }
  for (const cat of CATEGORIES) {
    const badge = document.querySelector(`[data-count-for="${cat}"]`);
    if (badge) badge.textContent = String(counts[cat]);
  }
}

function createMetaDate(label, value) {
  const el = document.createElement("time");
  el.className = "mono meta-date-line";
  el.dateTime = value;
  el.appendChild(createLucideIcon("shield-check", "lucide--xs"));
  el.appendChild(document.createTextNode(`${label}：${value}`));
  return el;
}

function createCategoryPillContent(element, category) {
  element.replaceChildren();
  const iconName = CATEGORY_ICON_MAP[category];
  if (iconName) {
    element.appendChild(createLucideIcon(iconName, "lucide--xs"));
  }
  element.appendChild(document.createTextNode(category));
}

function createChip(text, isTool = false) {
  if (!isTool) return topicLink(text);
  const chip = document.createElement("span");
  chip.className = "meta-chip meta-chip--tool";
  chip.textContent = text;
  return chip;
}

function appendSearchHighlights(target, value) {
  const text = typeof value === "string" ? value : "";
  const terms = state.query.trim().toLocaleLowerCase().split(/\s+/).map(term => term.replace(/^#/, "")).filter(Boolean);
  if (!terms.length) { target.textContent = text; return; }
  let cursor = 0;
  while (cursor < text.length) {
    let next = -1, matched = "";
    for (const term of terms) { const at = text.toLocaleLowerCase().indexOf(term, cursor); if (at >= 0 && (next < 0 || at < next || (at === next && term.length > matched.length))) { next = at; matched = term; } }
    if (next < 0) { target.append(document.createTextNode(text.slice(cursor))); break; }
    if (next > cursor) target.append(document.createTextNode(text.slice(cursor, next)));
    const mark = document.createElement("mark"); mark.className = "search-hit"; mark.textContent = text.slice(next, next + matched.length); target.append(mark); cursor = next + matched.length;
  }
}

function createCaseCard(record, index) {
  const card = document.createElement("article");
  card.className = "case-card";
  card.style.setProperty("--enter-index", String(Math.min(index, 7)));
  card.dataset.caseId = record.id;

  const meta = document.createElement("div");
  meta.className = "case-card__meta";

  const catLabel = document.createElement("span");
  catLabel.className = "category-label";
  createCategoryPillContent(catLabel, record.category);
  meta.appendChild(catLabel);
  const badge = element("small", "");
  badge.className = "reading-badge";
  meta.append(badge);

  if (record.is_example) {
    const badge = document.createElement("span");
    badge.className = "example-badge";
    badge.textContent = "範例格式";
    meta.appendChild(badge);
  }

  if (record.verified_date) {
    const dates = document.createElement("div");
    dates.className = "case-card__dates";
    dates.appendChild(createMetaDate("查核", record.verified_date));
    meta.appendChild(dates);
  }

  const title = document.createElement("h2");
  title.className = "case-card__title";
  const articleLink = document.createElement("a");
  articleLink.href = caseHref(record.id);
  appendSearchHighlights(articleLink, record.title);
  articleLink.setAttribute("aria-haspopup", "dialog");
  title.appendChild(articleLink);

  const summary = document.createElement("p");
  summary.className = "case-card__summary";
  appendSearchHighlights(summary, record.claim_summary);

  const summaryViewport = document.createElement("div");
  summaryViewport.className = "summary-viewport";
  summaryViewport.id = `summary-${record.id}`;
  summaryViewport.append(summary);
  const summaryControl = document.createElement("div");
  summaryControl.className = "summary-control";
  summaryControl.hidden = true;
  const summaryToggle = document.createElement("button");
  summaryToggle.type = "button";
  summaryToggle.className = "summary-toggle";
  summaryToggle.setAttribute("aria-controls", summaryViewport.id);
  summaryToggle.setAttribute("aria-expanded", "false");
  const summaryToggleText = document.createElement("span");
  summaryToggleText.textContent = "展開完整摘要";
  const chevron = document.createElementNS(SVG_NS, "svg");
  chevron.setAttribute("viewBox","0 0 24 24");
  chevron.setAttribute("aria-hidden","true");
  chevron.setAttribute("class","summary-chevron");
  const arrow = document.createElementNS(SVG_NS,"path");
  arrow.setAttribute("d","m6 9 6 6 6-6");
  chevron.append(arrow);
  summaryToggle.append(summaryToggleText,chevron);
  summaryControl.append(summaryToggle);
  card.append(meta, title, summaryViewport, summaryControl);

  const tools = Array.isArray(record.tools) ? record.tools : [];
  const tags = Array.isArray(record.tags) ? record.tags : [];
  if (tools.length > 0 || tags.length > 0) {
    const chipRow = document.createElement("div");
    chipRow.className = "case-card__chips";
    for (const tool of tools.slice(0, 2)) {
      chipRow.appendChild(createChip(tool, true));
    }
    for (const tag of tags.slice(0, 3)) {
      chipRow.appendChild(createChip(tag, false));
    }
    card.appendChild(chipRow);
  }

  card.append(actionsFor(record, true));
  const footer = document.createElement("div");
  footer.className = "case-card__footer";

  const readTrigger = document.createElement("span");
  readTrigger.className = "case-card__read-trigger";
  readTrigger.appendChild(document.createTextNode("查看完整拆解"));
  readTrigger.appendChild(createLucideIcon("arrow-right", "lucide--sm", "icon-arrow"));
  footer.appendChild(readTrigger);
  const checkLink = document.createElement("a");
  checkLink.className = "case-card__check";
  checkLink.href = caseHref(record.id, true);
  checkLink.setAttribute("aria-label", `只看查核卡：${record.title}`);
  checkLink.setAttribute("aria-haspopup", "dialog");
  const checkIcon = createLucideIcon("shield-check");
  checkLink.append(checkIcon, "查核卡");
  // One replay per pointer entry (not per mousemove); keyboard users get it too.
  checkLink.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") animateShield(checkIcon);
  });
  checkLink.addEventListener("focus", () => {
    if (checkLink.matches(":focus-visible")) animateShield(checkIcon);
  });
  footer.appendChild(checkLink);

  const videoUrl = safeHttpUrl(record.video_url);
  if (videoUrl) {
    const videoLink = document.createElement("a");
    videoLink.className = "video-pill";
    videoLink.href = videoUrl;
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    videoLink.appendChild(createLucideIcon("play-circle", "lucide--sm"));
    videoLink.appendChild(document.createTextNode("觀看拆解"));
    videoLink.appendChild(createLucideIcon("arrow-up-right", "lucide--xs", "icon-ext"));
    footer.appendChild(videoLink);
  }

  card.appendChild(footer);

  // Preserve text selection, video links and native open-in-new-tab gestures.
  card.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    const link = event.target.closest("a");
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        (link && link !== articleLink && link !== checkLink) ||
        (!link && !window.getSelection()?.isCollapsed)) return;
    event.preventDefault();
    (link || articleLink).focus({ preventScroll: true });
    openCaseModal(record.id, { checkOnly: link === checkLink, trigger: card });
  });
  articleLink.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      articleLink.click();
    }
  });

  const glare = document.createElement("div");
  glare.className = "case-card__glare";
  glare.setAttribute("aria-hidden", "true");
  card.appendChild(glare);
  const slot = document.createElement("div");
  slot.className = "case-card-slot";
  slot.append(card);
  bindDirectionalShadow(slot, card, glare);
  bindSummaryPreview(slot, card, summaryViewport, summary, summaryControl, summaryToggle, summaryToggleText);
  return slot;
}

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const motionEase = "cubic-bezier(0.22, 1, 0.36, 1)";
const canMove = () => !motionPreference.matches && typeof Element.prototype.animate === "function";
const visibleRect = (r) => r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;

// Discovery motions are visual only: state, navigation, and storage commit immediately.
const discoveryFlights = new Map();
const discoveryPulses = new WeakMap();
function pulseDiscovery(element, frames, duration) {
  if (!element || !canMove()) return;
  discoveryPulses.get(element)?.cancel();
  const animation = element.animate(frames, {duration, easing:motionEase});
  discoveryPulses.set(element, animation);
}
function clearDiscoveryFlights(kind = null) {
  for (const [animation, group] of discoveryFlights) {
    if (!kind || group === kind) animation.cancel();
  }
}
function flyDiscovery(source, target, label, kind, destination) {
  if (!canMove() || !visibleRect(source) || !visibleRect(target) || !target.width || !target.height) return;
  // Fixed, text-only ghosts avoid cloning interactive elements or the 3D card.
  const ghost = element("div", label);
  ghost.className = "discovery-flight discovery-flight--" + kind;
  ghost.setAttribute("aria-hidden", "true");
  const paper = kind === "paper";
  const width = paper ? 96 : Math.min(Math.max(source.width, 42), innerWidth - 24);
  const height = paper ? 48 : Math.max(source.height, 24);
  const left = source.left + source.width / 2 - width / 2;
  const top = source.top + source.height / 2 - height / 2;
  Object.assign(ghost.style, {left:left+"px", top:top+"px", width:width+"px", height:height+"px"});
  document.body.append(ghost);
  const dx = target.left + target.width / 2 - left - width / 2;
  const dy = target.top + target.height / 2 - top - height / 2;
  const scale = Math.min(1, target.width / width, target.height / height);
  const transform = `translate(${dx}px,${dy}px) scale(${scale})`;
  clearDiscoveryFlights(kind);
  const animation = ghost.animate([
    {transform:"none",opacity:.92},
    {transform,opacity:.9,offset:.85},
    {transform,opacity:0}
  ], {duration:paper ? 400 : 330,easing:motionEase,fill:"forwards"});
  discoveryFlights.set(animation, kind);
  animation.finished.then(() => {
    if (destination.isConnected && visibleRect(destination.getBoundingClientRect())) {
      pulseDiscovery(destination, paper
        ? [{transform:"scale(.86)"},{transform:"scale(1.1)",offset:.55},{transform:"none"}]
        : [{opacity:.65},{opacity:1}], 190);
    }
  }).catch(()=>{}).finally(() => {ghost.remove(); discoveryFlights.delete(animation);});
}
window.addEventListener("resize", () => clearDiscoveryFlights());
motionPreference.addEventListener?.("change", () => {
  clearDiscoveryFlights();
  if (motionPreference.matches) refreshSummaryPreviews(true);
});

let timelineDrawVersion = 0;
function scheduleTimelineDraw() {
  const version = ++timelineDrawVersion;
  const panel = document.querySelector("#timeline");
  if (!canMove() || panel.hidden || !panel.open) return;
  const draw = () => {
    if (version !== timelineDrawVersion || !canMove() || !els.dialog.open || readerClosing || panel.hidden || !panel.open) return;
    panel.classList.remove("timeline-drawing");
    // The native details stays fully accessible and the entries never disappear.
    void panel.offsetWidth;
    panel.classList.add("timeline-drawing");
  };
  if (readerMotion?.playState === "running") readerMotion.finished.then(draw).catch(()=>{});
  else requestAnimationFrame(draw);
}

// A stable grid slot contains the original article; desktop expansion is lifted
// out of flow. Touch / narrow layouts expand in place. No duplicate article.
const desktopSummary = window.matchMedia("(min-width:821px) and (any-hover:hover) and (any-pointer:fine)");
let activeSummary = null;
function bindSummaryPreview(slot, card, viewport, summary, control, toggle, label) {
  let expanded = false, pinned = false, over = false, blocked = false;
  let timer = 0, motion = null, closing = false;
  const clearTimer = () => {clearTimeout(timer);timer=0;};
  const updateSummaryLabel = () => {
    label.textContent=expanded?"收起摘要":desktopSummary.matches?"展開摘要":"展開完整摘要";
    toggle.setAttribute("aria-label",expanded?"收起摘要":"展開完整摘要");
  };
  const refresh = () => {
    if (!slot.isConnected || expanded || closing) return;
    updateSummaryLabel();
    const overflowing = summary.scrollHeight > summary.clientHeight + 1;
    control.hidden = !overflowing;
    card.classList.toggle("has-summary-overflow",overflowing);
  };
  const release = () => {
    slot.classList.remove("summary-floating");
    slot.style.removeProperty("--summary-slot-height");
    card.style.removeProperty("--summary-card-height");
  };
  const finish = (target) => {
    viewport.style.removeProperty("height");
    card.classList.remove("summary-expanding");
    if (!target) {
      closing=false;
      release();
      refresh();
    }
  };
  const setExpanded = (target, instant = false) => {
    clearTimer();
    if (target && control.hidden) return;
    if (expanded===target && !closing) return;
    const start = viewport.offsetHeight;
    // Summary height and pointer motion are independent: expanding in place
    // must not cancel an actively moving pointer's tilt or spotlight.
    motion?.cancel();motion=null;
    expanded=target;
    if (target) {
      if(desktopSummary.matches && activeSummary && activeSummary!==api) activeSummary.close(true);
      activeSummary=desktopSummary.matches ? api : null;
      if(desktopSummary.matches && !slot.classList.contains("summary-floating")) {
        // Slot itself never translates; keep its fractional height to avoid even
        // a subpixel shift in later rows when the article floats.
        const heldHeight=slot.getBoundingClientRect().height;
        slot.style.setProperty("--summary-slot-height",heldHeight+"px");
        card.style.setProperty("--summary-card-height",heldHeight+"px");
        slot.classList.add("summary-floating");
      }
      card.classList.add("summary-expanded","summary-expanding");
      closing=false;
    } else {
      if (activeSummary===api) activeSummary=null;
      closing=true;
      card.classList.remove("summary-expanded");
      // Keep unclamped text while the viewport shrinks; clamp at completion.
      card.classList.add("summary-expanding");
    }
    toggle.setAttribute("aria-expanded",String(target));
    updateSummaryLabel();
    const lines=Number.parseFloat(getComputedStyle(viewport).getPropertyValue("--summary-lines")) || 2;
    const lineHeight=Number.parseFloat(getComputedStyle(summary).lineHeight);
    const destination=target?summary.scrollHeight:Math.min(summary.scrollHeight,lines*lineHeight);
    viewport.style.height=destination+"px";
    if(instant || !canMove() || Math.abs(start-destination)<1) {finish(target);return;}
    const anim=viewport.animate([{height:start+"px"},{height:destination+"px"}],{duration:target?280:230,easing:motionEase});
    motion=anim;
    anim.finished.then(()=>{if(motion===anim){motion=null;finish(target);}}).catch(()=>{});
  };
  const api={
    refresh,
    close(instant=false){pinned=false;setExpanded(false,instant);},
    dismiss(){pinned=false;blocked=true;setExpanded(false);},
    dispose(){clearTimer();motion?.cancel();if(activeSummary===api)activeSummary=null;}
  };
  slot.summaryPreview=api;
  slot.addEventListener("pointerenter",event=>{
    if(event.pointerType!=="mouse" || !desktopSummary.matches) return;
    over=true;
    if(!blocked&&!expanded&&!control.hidden) timer=setTimeout(()=>{if(over&&!blocked)setExpanded(true)},320);
  });
  slot.addEventListener("pointerleave",()=>{
    over=false;blocked=false;clearTimer();
    if(expanded&&!pinned&&desktopSummary.matches) setExpanded(false);
  });
  toggle.addEventListener("click",event=>{
    event.stopPropagation();
    if(expanded){pinned=false;blocked=true;setExpanded(false);}
    else {pinned=true;blocked=false;setExpanded(true);}
  });
  slot.addEventListener("focusout",event=>{
    if(desktopSummary.matches && pinned && !slot.contains(event.relatedTarget)){
      pinned=false;if(!over&&expanded)setExpanded(false);
    }
  });
  slot.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&expanded){event.stopPropagation();pinned=false;blocked=true;setExpanded(false);toggle.focus({preventScroll:true});}
  });
}
function refreshSummaryPreviews(reset = false) {
  for(const slot of els.casesGrid.children){
    if(reset)slot.summaryPreview?.close(true);
    slot.summaryPreview?.refresh();
  }
}

// The card is an editorial paper surface, not a moving control. Only the
// active mouse card has a pending frame; CSS eases the final transform and
// removes it completely after the pointer rests so small text stays sharp.
let activeCardMotion = null;
const resetActiveCardMotion = () => activeCardMotion?.();
finePointer.addEventListener?.("change", resetActiveCardMotion);
motionPreference.addEventListener?.("change", resetActiveCardMotion);
window.addEventListener("blur", resetActiveCardMotion);
window.addEventListener("resize", resetActiveCardMotion, {passive:true});
window.addEventListener("scroll", resetActiveCardMotion, {passive:true});
function bindDirectionalShadow(slot, card, glare) {
  let frame = 0, idleTimer = 0, point = null;
  const canTilt = () => finePointer.matches && !motionPreference.matches;
  const isControl = target => target.closest(
    "button, a:not(.case-card__title a), input, select, textarea, .case-actions, .case-card__footer, .summary-control"
  );
  const properties = ["--card-x","--card-y","--shadow-x","--shadow-y","--tilt-x","--tilt-y"];
  const reset = () => {
    cancelAnimationFrame(frame);
    clearTimeout(idleTimer);
    frame = idleTimer = 0;
    point = null;
    card.classList.remove("is-tilting", "has-directional-shadow", "is-card-pressed");
    for (const property of properties) card.style.removeProperty(property);
    // Keep the decorative layer at its last position while opacity fades out.
    if (activeCardMotion === reset) activeCardMotion = null;
  };
  const render = () => {
    frame = 0;
    if (!point || !card.isConnected || !canTilt()) {
      reset(); return;
    }
    // Measure untransformed layout once per frame. The slot stays stable even
    // during a desktop floating summary; the card's layout height follows it.
    const bounds = slot.getBoundingClientRect();
    const height = card.offsetHeight;
    if (!bounds.width || !height) { reset(); return; }
    const clamp = value => Math.max(-1, Math.min(1, value));
    const x = clamp((point.x - bounds.left) / bounds.width * 2 - 1);
    const y = clamp((point.y - bounds.top) / height * 2 - 1);
    const values = {
      "--card-x": `${(x * 2.5).toFixed(2)}px`,
      "--card-y": `${(y * 1.5).toFixed(2)}px`,
      "--shadow-x": `${(-x * 5).toFixed(2)}px`,
      "--shadow-y": `${(-y * 4).toFixed(2)}px`,
      "--tilt-x": `${(-y * 1.5).toFixed(2)}deg`,
      "--tilt-y": `${(x * 1.5).toFixed(2)}deg`
    };
    for (const [property, value] of Object.entries(values)) card.style.setProperty(property, value);
    glare.style.setProperty("--glare-x", `${(x * 50).toFixed(1)}%`);
    glare.style.setProperty("--glare-y", `${(y * 50).toFixed(1)}%`);
    card.classList.add("has-directional-shadow", "is-tilting");
  };
  const armIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(reset, 260);
  };
  const move = event => {
    if (event.pointerType !== "mouse" || !canTilt() || isControl(event.target) ||
        window.getSelection()?.isCollapsed === false) {
      reset(); return;
    }
    if (activeCardMotion !== reset) {
      resetActiveCardMotion();
      activeCardMotion = reset;
    }
    // Layout changes can cause pointer events without physical movement.
    // Only a changed client position extends the idle deadline.
    if (point?.x === event.clientX && point?.y === event.clientY) return;
    point = {x:event.clientX, y:event.clientY};
    if (!frame) frame = requestAnimationFrame(render);
    armIdle();
  };
  card.resetCardMotion = reset;
  // Use the untransformed grid slot as the tracking boundary so a tilted
  // edge or a floating summary cannot create its own pointerleave/reset loop.
  slot.addEventListener("pointerenter", move);
  slot.addEventListener("pointermove", move, {passive:true});
  slot.addEventListener("pointerleave", reset);
  slot.addEventListener("pointercancel", reset);
  card.addEventListener("focusin", reset);
  card.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.pointerType !== "mouse" || !canTilt() || isControl(event.target)) return;
    move(event);
    if (activeCardMotion === reset) card.classList.add("is-card-pressed");
  });
  card.addEventListener("pointerup", () => {
    card.classList.remove("is-card-pressed");
    if (activeCardMotion === reset) armIdle();
  });
}
let cardGhosts = new Set();
function clearCardGhosts() {
  for (const ghost of cardGhosts) ghost.remove();
  cardGhosts.clear();
}
function animateRemoval(card, rect) {
  const ghost = card.cloneNode(true);
  ghost.classList.add("case-card--ghost");
  // The fixed ghost already starts at the translated visual rectangle.
  ghost.classList.remove("has-directional-shadow", "is-tilting", "is-card-pressed");
  ghost.style.removeProperty("transform");
  for (const property of ["--card-x","--card-y","--shadow-x","--shadow-y","--tilt-x","--tilt-y"]) ghost.style.removeProperty(property);
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  Object.assign(ghost.style, {position:"fixed", top:rect.top+"px", left:rect.left+"px",
    width:rect.width+"px", height:rect.height+"px", margin:"0", zIndex:"3"});
  document.body.append(ghost);
  cardGhosts.add(ghost);
  const animation = ghost.animate([
    {opacity:1, transform:"translateY(0) scale(1)"},
    {opacity:0, transform:"translateY(-7px) scale(.975)"}
  ], {duration:180, easing:"ease-out"});
  animation.finished.catch(()=>{}).finally(()=>{ghost.remove(); cardGhosts.delete(ghost)});
}
function renderCases({animate = false} = {}) {
  const filtered = getFilteredCases();
  const moving = animate && canMove();
  clearCardGhosts();
  const before = new Map();
  if (moving) {
    const remaining = new Set(filtered.map(record => record.id));
    for (const slot of els.casesGrid.children) {
      slot.summaryPreview?.close(true);
      const card = slot.firstElementChild;
      const rect = card.getBoundingClientRect();
      before.set(card.dataset.caseId, rect);
      if (!remaining.has(card.dataset.caseId) && visibleRect(rect)) animateRemoval(card, rect);
    }
  }
  els.casesGrid.classList.toggle("motion-layout", moving);
  for (const slot of els.casesGrid.children) {
    slot.firstElementChild?.resetCardMotion?.();
    slot.summaryPreview?.dispose();
  }
  els.casesGrid.replaceChildren();
  els.casesGrid.classList.toggle("is-searching", Boolean(state.query.trim()));

  if (filtered.length === 0) {
    els.casesGrid.hidden = true;
    els.emptyState.hidden = false;
    const title = document.querySelector("#empty-state-title");
    const description = document.querySelector("#empty-state-desc");
    const reset = document.querySelector("#reset-filters-label");
    if (savedOnly && state.cases.some(record => saved.has(record.id))) { title.textContent = "沒有符合目前篩選的收藏"; description.textContent = "收藏仍保留在這個瀏覽器。清除篩選條件即可再次瀏覽。"; reset.textContent = "返回全部案例"; }
    else if (savedOnly) { title.textContent = "這裡還沒有收藏"; description.textContent = "看到值得留下的案例時，按下卡片上的收藏星號，它就會出現在這裡。"; reset.textContent = "返回全部案例"; }
    else if (readingFilter.value === "following") { title.textContent = "目前沒有追蹤中的案例"; description.textContent = "你可以在文章內追蹤值得持續觀察的案例；有新進度時，回來就能找到。"; reset.textContent = "瀏覽全部案例"; }
    else if (activeTag) { title.textContent = "這個標籤暫時沒有案例"; description.textContent = "試試其他主題標籤，或移除目前標籤繼續探索。"; reset.textContent = "清除篩選條件"; }
    else if (state.query.trim()) { title.textContent = "沒有找到相符的案例"; description.textContent = "可以縮短關鍵字、換一種說法，或清除搜尋重新探索。"; reset.textContent = "清除搜尋與篩選"; }
    else if (readingFilter.value === "new" || readingFilter.value === "timeline") { title.textContent = "目前沒有符合的案例進度"; description.textContent = "目前沒有符合這個進度條件的紀錄。"; reset.textContent = "瀏覽全部案例"; }
    else { title.textContent = "目前沒有符合條件的案例"; description.textContent = "試著切換分類、證據類型，或清除篩選條件瀏覽所有已收錄案例。"; reset.textContent = "重設分類與搜尋"; }
  } else {
    els.casesGrid.hidden = false;
    els.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach((record, index) => {
      fragment.appendChild(createCaseCard(record, index));
    });
    els.casesGrid.appendChild(fragment);
    refreshSummaryPreviews();
    if (moving) {
      let incomingIndex = 0;
      for (const slot of els.casesGrid.children) {
        const card = slot.firstElementChild;
        const rect = card.getBoundingClientRect();
        if (!visibleRect(rect)) continue;
        const previous = before.get(card.dataset.caseId);
        if (previous && visibleRect(previous)) {
          const dx = previous.left - rect.left, dy = previous.top - rect.top;
          if (Math.abs(dx) + Math.abs(dy) > 1) {
            card.animate([{transform:`translate(${dx}px, ${dy}px)`},{transform:"none"}],
              {duration:380,easing:motionEase});
          }
        } else {
          card.animate([{opacity:0,transform:"translateY(14px) scale(.985)"},{opacity:1,transform:"none"}],
            {duration:310,delay:Math.min(incomingIndex++,4)*25,easing:motionEase,fill:"backwards"});
        }
      }
    }
  }

  updateActions();
  updateReadingLabels();
  const keyword = state.query.trim();
  const scope = state.activeCategory === "全部" ? "全部分類" : state.activeCategory;
  els.resultsSummary.textContent = keyword
    ? `顯示 ${filtered.length} / ${state.cases.length} 筆（${scope} · 關鍵字「${keyword}」）`
    : `顯示 ${filtered.length} / ${state.cases.length} 筆（${scope}）`;
}

let tabIndicator;
function syncTabIndicator() {
  const nav = els.categoryNav;
  const active = els.categoryTabs.find(tab=>tab.classList.contains("is-active"));
  if (!nav || !active) return;
  if (!tabIndicator) {
    tabIndicator = document.createElement("span");
    tabIndicator.className = "category-indicator";
    tabIndicator.setAttribute("aria-hidden","true");
    nav.appendChild(tabIndicator);
    nav.classList.add("has-indicator");
  }
  const inset = 6;
  tabIndicator.style.setProperty("--indicator-x", `${active.offsetLeft + inset}px`);
  tabIndicator.style.setProperty("--indicator-y", `${active.offsetTop + active.offsetHeight - 2}px`);
  tabIndicator.style.setProperty("--indicator-width", `${Math.max(0,active.offsetWidth-inset*2)}px`);
}
function setActiveCategory(category) {
  const oldCategory = state.activeCategory;
  state.activeCategory = CATEGORIES.includes(category) ? category : "全部";
  for (const tab of els.categoryTabs) {
    const isActive = tab.dataset.category === state.activeCategory;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  }
  syncTabIndicator();
  renderCases({animate: oldCategory !== state.activeCategory});
}

const URL_PATTERN = /(https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&()*+,;=%]+)/g;
const TRAILING_PUNCTUATION = /[\u3002\u3001\uff0c\uff09\u3011\u300d\u300f.,;:!?]+$/;

/** Append text to an element, turning http(s) URLs into safe clickable links. */
function appendRichText(element, text) {
  const value = typeof text === "string" ? text : "";
  let lastIndex = 0;
  for (const match of value.matchAll(URL_PATTERN)) {
    let rawUrl = match[0];
    const trailing = rawUrl.match(TRAILING_PUNCTUATION);
    if (trailing) rawUrl = rawUrl.slice(0, -trailing[0].length);
    const url = safeHttpUrl(rawUrl);
    if (!url) continue;
    if (match.index > lastIndex) {
      element.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
    }
    const link = document.createElement("a");
    link.href = url;
    link.textContent = rawUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "rich-link";
    element.appendChild(link);
    lastIndex = match.index + rawUrl.length;
  }
  if (lastIndex < value.length) {
    element.appendChild(document.createTextNode(value.slice(lastIndex)));
  }
}

/** Strip story paragraph inline bold (**bold**) for search text. */
function stripInlineMarks(text) {
  return typeof text === "string" ? text.replace(/\*\*([^*]+)\*\*/g, "$1") : "";
}

const INLINE_MARK_PATTERN = /\*\*(.+?)\*\*/g;

/**
 * Append a story paragraph, supporting **bold** only.
 * No nesting: bold content is plain text (URLs still linkify).
 * Unclosed/empty marks fall back to literal text.
 */
function appendStoryParagraph(element, text) {
  const value = typeof text === "string" ? text : "";
  let lastIndex = 0;
  for (const match of value.matchAll(INLINE_MARK_PATTERN)) {
    const inner = match[1];
    if (!inner.trim() || inner.includes("**")) continue;
    if (match.index > lastIndex) {
      appendRichText(element, value.slice(lastIndex, match.index));
    }
    const marked = document.createElement("strong");
    marked.className = "story__strong";
    appendRichText(marked, inner);
    element.appendChild(marked);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < value.length) {
    appendRichText(element, value.slice(lastIndex));
  }
}

function setRichText(element, text) {
  element.replaceChildren();
  appendRichText(element, text);
}

const STORY_IMAGE_SRC_PATTERN = /^assets\/cases\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*\.webp$/;

function renderStory(record) {
  els.dialogStory.replaceChildren();
  const blocks = Array.isArray(record.story_blocks) ? record.story_blocks : [];
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    if (block.type === "heading" && typeof block.text === "string") {
      const heading = document.createElement("h3");
      heading.className = "story__heading";
      heading.textContent = block.text;
      els.dialogStory.appendChild(heading);
    } else if (block.type === "paragraph" && typeof block.text === "string") {
      const paragraph = document.createElement("p");
      paragraph.className = "story__paragraph";
      appendStoryParagraph(paragraph, block.text);
      els.dialogStory.appendChild(paragraph);
    } else if (block.type === "quote" && typeof block.text === "string") {
      const quote = document.createElement("blockquote");
      quote.className = "story__quote";
      appendRichText(quote, block.text);
      els.dialogStory.appendChild(quote);
    } else if (block.type === "image") {
      const creditUrl = safeHttpUrl(block.credit_url);
      if (
        typeof block.src !== "string" ||
        !STORY_IMAGE_SRC_PATTERN.test(block.src) ||
        block.src.includes("..") ||
        !creditUrl
      ) {
        continue;
      }
      const figure = document.createElement("figure");
      figure.className = "story__figure";
      const img = document.createElement("img");
      if (block.width && block.height) {
        img.width = block.width;
        img.height = block.height;
      }
      img.src = new URL(block.src, root).href;
      img.alt = typeof block.alt === "string" ? block.alt : "";
      img.loading = "lazy";
      img.decoding = "async";
      figure.appendChild(img);
      const figcaption = document.createElement("figcaption");
      figcaption.className = "story__caption";
      if (typeof block.caption === "string" && block.caption) {
        figcaption.appendChild(document.createTextNode(`${block.caption} `));
      }
      const creditLink = document.createElement("a");
      creditLink.href = creditUrl;
      creditLink.textContent = `來源：${typeof block.credit === "string" ? block.credit : ""}`;
      creditLink.target = "_blank";
      creditLink.rel = "noopener noreferrer";
      creditLink.className = "rich-link";
      figcaption.appendChild(creditLink);
      figure.appendChild(figcaption);
      els.dialogStory.appendChild(figure);
    }
  }
}

function readerJumpTarget(key) {
  return key === "story" ? els.dialogStory : key === "takeaways"
    ? els.dialogTakeaways : document.querySelector("#heading-evidence");
}
function jumpReader(key, smooth = false) {
  const target = readerJumpTarget(key);
  if (!target || target.hidden || !els.dialog.open) return;
  const body = els.dialogBody;
  const nav = document.querySelector("#reader-quick-nav");
  const inset = nav.hidden ? 16 : nav.offsetHeight + 12;
  // Keep scrolling inside the reader, not the background page. offsetTop
  // avoids distorted rect coordinates while the modal itself animates.
  const bodyRect = body.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const scale = body.offsetHeight ? bodyRect.height / body.offsetHeight : 1;
  const destination = body.scrollTop + (targetRect.top - bodyRect.top) / (scale || 1) - inset;
  body.scrollTo({top:Math.max(0,destination), behavior:smooth && canMove() ? "smooth" : "instant"});
}
function updateReadingProgress() {
  const { scrollTop, scrollHeight, clientHeight } = els.dialogBody;
  const nav = document.querySelector("#reader-quick-nav");
  if (nav && !nav.hidden) {
    const items = [...nav.querySelectorAll("[data-reader-jump]")]
      .filter(button => !button.hidden)
      .map(button => [button, readerJumpTarget(button.dataset.readerJump)]);
    let active = items[0]?.[0];
    const navRect = nav.getBoundingClientRect();
    const bodyRect = els.dialogBody.getBoundingClientRect();
    const scale = els.dialogBody.offsetHeight ? bodyRect.height / els.dialogBody.offsetHeight : 1;
    const paddingTop = parseFloat(getComputedStyle(els.dialogBody).paddingTop) || 0;
    nav.classList.toggle("is-stuck", scrollTop > 0 && navRect.top <= bodyRect.top + paddingTop * scale + 2);
    const cutoff = Math.max(navRect.bottom, bodyRect.top) + 18;
    for (const [button, node] of items) if (node && !node.hidden && node.getBoundingClientRect().top <= cutoff) active = button;
    if (scrollHeight - clientHeight - scrollTop < 2) active = items.at(-1)?.[0];
    for (const [button] of items) {
      if (button === active) button.setAttribute("aria-current", "location");
      else button.removeAttribute("aria-current");
    }
  }
  const scrollable = scrollHeight - clientHeight;
  const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
  els.readingProgress.style.setProperty("--scroll-progress", String(ratio));
}

function resetCopyButton() {
  if (state.copyResetTimer) {
    window.clearTimeout(state.copyResetTimer);
    state.copyResetTimer = null;
  }
  els.dialogCopyLink.classList.remove("is-copied");
  els.dialogCopyText.textContent = state.checkOnly ? "複製查核卡連結" : "複製文章連結";
}

function populateDialog(record) {
  createCategoryPillContent(els.dialogCategory, record.category);
  els.dialogExampleBadge.hidden = !record.is_example;

  els.dialogVerified.replaceChildren();
  if (record.verified_date) {
    els.dialogVerified.appendChild(createLucideIcon("shield-check", "lucide--xs"));
    els.dialogVerified.appendChild(document.createTextNode(`查核：${record.verified_date}`));
    els.dialogVerified.hidden = false;
  } else {
    els.dialogVerified.hidden = true;
  }

  els.dialogTitle.textContent = record.title;
  const hasStory = Boolean(record.story_blocks?.length);
  els.dialogStory.replaceChildren();
  els.dialogView.hidden = !hasStory;
  els.dialogClaimSection.hidden = hasStory;
  els.dialogCheckcardHead.hidden = !hasStory;
  els.dialogClaim.textContent = record.claim_summary;
  setRichText(els.dialogEvidence, record.evidence_quote_and_data);
  setRichText(els.dialogDumb, record.dumb_approach);
  setRichText(els.dialogSmart, record.smart_takeaway);
  setRichText(els.dialogRisk, record.limitations_and_risks);

  const takeaways = record.reader_takeaways;
  const hasTakeaways = Boolean(takeaways?.proven && takeaways?.not_proven && takeaways?.first_step);
  els.dialogTakeaways.hidden = !hasTakeaways;
  if (hasTakeaways) {
    els.takeawayProven.textContent = takeaways.proven;
    els.takeawayNotProven.textContent = takeaways.not_proven;
    els.takeawayFirstStep.textContent = takeaways.first_step;
    els.takeawayPromptWrap.hidden = !takeaways.prompt;
    els.takeawayPrompt.textContent = takeaways.prompt || "";
    els.takeawayCopyStatus.textContent = "";
    els.takeawayCopy.classList.remove("is-copied");
    els.takeawayCopyText.textContent = "複製問法";
    els.takeawayTestNote.textContent = takeaways.prompt_tested
      ? `${takeaways.prompt_tested.date} 以 ${takeaways.prompt_tested.model} 用合成情境實測合格：` : "";
  }

  const tools = Array.isArray(record.tools) ? record.tools : [];
  const tags = Array.isArray(record.tags) ? record.tags : [];
  els.dialogTaxonomy.replaceChildren();
  if (tools.length > 0 || tags.length > 0) {
    for (const tool of tools) {
      els.dialogTaxonomy.appendChild(createChip(tool, true));
    }
    for (const tag of tags) {
      els.dialogTaxonomy.appendChild(createChip(tag, false));
    }
    els.dialogTaxonomy.hidden = false;
  } else {
    els.dialogTaxonomy.hidden = true;
  }

  const sourceUrl = safeHttpUrl(record.source_url);
  els.readerSource.hidden = !record.source_label;
  els.readerSource.textContent = record.source_label ? `來源：${record.source_label}` : "";
  if (sourceUrl) {
    els.dialogSourceLink.href = sourceUrl;
    els.dialogSourceLink.setAttribute("aria-label",
      `查看來源：${record.source_label || new URL(sourceUrl).hostname}（開新分頁）`);
    els.dialogSourceLink.hidden = false;
    els.dialogSourcePlaceholder.hidden = true;
  } else {
    els.dialogSourceLink.hidden = true;
    els.dialogSourcePlaceholder.textContent = "範例格式（無來源連結）";
    els.dialogSourcePlaceholder.hidden = false;
  }

  const videoUrl = safeHttpUrl(record.video_url);
  if (videoUrl) {
    els.dialogVideoLink.href = videoUrl;
    els.dialogVideoLink.hidden = false;
  } else {
    els.dialogVideoLink.hidden = true;
  }

  els.dialogDemoNote.hidden = !record.is_example;
}

function showMissingCaseBanner(requestedId) {
  els.missingCaseText.textContent = `找不到識別碼為「${requestedId}」的案例，可能尚未上架或已調整連結。你可以繼續瀏覽下方已收錄案例。`;
  els.missingCaseBanner.hidden = false;
}

function hideMissingCaseBanner() {
  els.missingCaseBanner.hidden = true;
}

const homeTitle = document.body.dataset.homeTitle || document.title;
const homeSummary = document.body.dataset.homeSummary || document.querySelector('meta[name="description"]').content;

function updatePageInfo(record, checkOnly = false) {
  const title = record ? record.title + " · GW Casebook" : homeTitle;
  const summary = record ? record.claim_summary : homeSummary;
  const url = record ? caseHref(record.id) : root.href;
  document.title = (checkOnly ? "查核卡｜" : "") + title;
  const image = new URL(record?.share_card || "assets/og-image.png", root).href;
  const fields = {"og:image": image, "twitter:image": image, "og:title": title, "twitter:title": title, "description": summary,
    "og:description": summary, "twitter:description": summary, "og:url": url,
    "og:type": record ? "article" : "website"};
  for (const [key, value] of Object.entries(fields)) {
    document.querySelector(`meta[name="${key}"], meta[property="${key}"]`).content = value;
  }
  const schema = document.querySelector('script[type="application/ld+json"]');
  if (schema && JSON.parse(schema.textContent).mainEntityOfPage !== url) schema.remove();
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!record) {
    canonical?.remove();
    return;
  }
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = url;
}

function setReaderView(record, checkOnly) {
  state.checkOnly = checkOnly;
  const showStory = !checkOnly && !els.dialogView.hidden;
  // A direct check-card link should not download the story images.
  if (showStory && !els.dialogStory.childElementCount) renderStory(record);
  els.dialogStory.hidden = !showStory;
  els.dialogTaxonomy.hidden = checkOnly || !els.dialogTaxonomy.childElementCount;
  els.dialogView.textContent = checkOnly ? "讀完整故事" : "只看查核卡";
  if (!checkOnly) changeActivity(record, {at:Date.now(), revision:record._revision});
  updatePageInfo(record, checkOnly);
  resetCopyButton();
  // Preserve the reader's previous story position when switching back from the check card.
  if (checkOnly) {
    els.dialogBody.scrollTop = 0;
    requestAnimationFrame(() => {
      if (!els.dialog.open || state.activeCaseId !== record.id || !state.checkOnly) return;
      jumpReader("evidence");
      updateReadingProgress();
    });
  } else {
    els.dialogBody.scrollTop = state.storyScroll;
    window.requestAnimationFrame(updateReadingProgress);
  }
  const nav = document.querySelector("#reader-quick-nav"); nav.hidden = !showStory && els.dialogTakeaways.hidden;
  nav.querySelector('[data-reader-jump="story"]').hidden = !showStory;
  nav.querySelector('[data-reader-jump="takeaways"]').hidden = els.dialogTakeaways.hidden;
  nav.querySelector('[data-reader-jump="evidence"]').hidden = false;
}

let readerOrigin = null;
let readerMotion = null;
let readerClosing = false;
let relatedMotion = null;
function cancelRelatedMotion() {
  relatedMotion?.cancel();
  relatedMotion = null;
}
function navigateRelated(caseId, href) {
  cancelRelatedMotion();
  const navigate = () => {
    openCaseModal(caseId, {syncUrl:false});
    history.replaceState(history.state, "", href);
    els.dialogCloseBtn.focus({preventScroll:true});
    if (canMove()) relatedMotion = els.dialogBody.animate([
      {opacity:.35,transform:"translateY(4px)"},{opacity:1,transform:"none"}
    ], {duration:220,easing:motionEase});
  };
  if (!canMove() || readerClosing) { navigate(); return; }
  const from = state.activeCaseId;
  const fade = els.dialogBody.animate([{opacity:1},{opacity:.15}], {duration:95,easing:"ease-in",fill:"forwards"});
  relatedMotion = fade;
  fade.finished.then(() => {
    if (relatedMotion === fade && els.dialog.open && !readerClosing && state.activeCaseId === from) navigate();
  }).catch(()=>{});
}
function readerTransform(origin) {
  if (!origin?.isConnected) return "translateY(14px) scale(.98)";
  const source = origin.getBoundingClientRect();
  const target = els.dialog.getBoundingClientRect();
  if (!visibleRect(source) || !target.width || !target.height) return "translateY(14px) scale(.98)";
  const clamp = (v, max) => Math.max(-max, Math.min(max,v));
  const x = clamp(source.left+source.width/2-target.left-target.width/2, innerWidth*.42);
  const y = clamp(source.top+source.height/2-target.top-target.height/2, innerHeight*.42);
  const sx = Math.max(.52,Math.min(.95,source.width/target.width));
  const sy = Math.max(.42,Math.min(.97,source.height/target.height));
  return `translate(${x}px,${y}px) scale(${sx},${sy})`;
}
function playReaderMotion(frames, options) {
  els.dialog.classList.add("motion-compositing");
  const motion = els.dialog.animate(frames, options);
  readerMotion = motion;
  motion.finished.catch(() => {}).then(() => {
    if (readerMotion === motion) els.dialog.classList.remove("motion-compositing");
  });
  return motion;
}
function animateReaderOpen() {
  if (!canMove()) return;
  readerMotion?.cancel();
  // Only compositor-friendly properties change; the panel is laid out once.
  const originTransform = readerTransform(readerOrigin);
  playReaderMotion([
    {transform:originTransform,opacity:.36},
    {transform:"none",opacity:1}
  ], {duration:370,easing:motionEase});
}
// Shared shield-outline then checkmark motion, with precise retriggering.
const shieldMotions = new WeakMap();
function animateShield(icon, delay = 0) {
  if (!icon || !canMove()) return;
  shieldMotions.get(icon)?.forEach(animation => animation.cancel());
  const motions = Array.from(icon.querySelectorAll("path"), (path, index) => {
    path.setAttribute("pathLength", "1");
    return path.animate([
      {strokeDasharray:"1 1",strokeDashoffset:1},
      {strokeDasharray:"1 1",strokeDashoffset:0}
    ], {
      duration:index ? 200 : 300,
      delay:delay + (index ? 180 : 0),
      easing:"ease-out",
      fill:"backwards"
    });
  });
  shieldMotions.set(icon, motions);
}
function animateVerifiedMark(delay = 0) {
  if (!els.dialogVerified.hidden) animateShield(els.dialogVerified.querySelector("svg"), delay);
}
function animateReaderView(record, checkOnly) {
  // The scroll position is part of the new view. Do not FLIP every child:
  // that used to move the sticky navigation while the reader was scrolling.
  setReaderView(record, checkOnly);
  if (canMove()) {
    const target = checkOnly ? readerJumpTarget("evidence") : els.dialogStory;
    pulseDiscovery(target, [{opacity:.65},{opacity:1}], 190);
  }
}
function openCaseModal(caseId, { checkOnly = false, syncUrl = true, trigger = null } = {}) {
  const record = state.cases.find((item) => item.id === caseId);
  if (!record) {
    showMissingCaseBanner(caseId);
    return;
  }
  hideMissingCaseBanner();
  cancelRelatedMotion();
  if (readerClosing) {
    readerClosing = false;
    readerMotion?.cancel();
    els.dialog.classList.remove("motion-closing");
  }
  const opening = !els.dialog.open;
  if (opening) readerOrigin = trigger;
  state.activeCaseId = record.id;
  state.storyScroll = 0;
  populateDialog(record);
  document.querySelector("#reader-actions").replaceChildren(actionsFor(record, false));
  renderTimeline(record);
  showRelated(record);
  updateActions();
  if (syncUrl) {
    history.pushState({ fromCaseList: true }, "", caseHref(caseId, checkOnly));
  }
  if (opening) {
    els.dialog.classList.toggle("motion-reader", canMove());
    els.dialog.showModal();
  }
  setReaderView(record, checkOnly);
  if (opening) animateReaderOpen();
  if (document.querySelector("#timeline").open) scheduleTimelineDraw();
  beginEditorialHighlights();
  // Do not redraw SVG strokes while the large reader is moving.
  animateVerifiedMark(opening ? 380 : 0);
}

function closeCaseModal() {
  if (!els.dialog.open || readerClosing) return;
  cancelRelatedMotion();
  if (!canMove()) { els.dialog.close(); return; }
  // Close smoothly even if the opening animation has not finished.
  const style = getComputedStyle(els.dialog);
  const current = {transform:style.transform,opacity:style.opacity};
  readerMotion?.cancel();
  const destination = readerTransform(readerOrigin);
  // Stop any pending shield draw before the full-panel animation.
  shieldMotions.get(els.dialogVerified.querySelector("svg"))?.forEach(animation => animation.cancel());
  readerClosing = true;
  els.dialog.classList.add("motion-closing");
  const exit = playReaderMotion([current,
    {transform:destination,opacity:.18}], {duration:280,easing:"cubic-bezier(.4,0,.7,1)",fill:"forwards"});
  exit.finished.catch(()=>{}).then(()=>{
    if (readerClosing && readerMotion===exit && els.dialog.open) {
      els.dialog.close();
      exit.cancel();
    }
  });
}

function handleDialogClose() {
  if (els.dialog.open) return;
  readerClosing = false;
  cancelRelatedMotion();
  timelineDrawVersion++;
  readerMotion?.cancel();
  els.dialog.classList.remove("motion-reader","motion-closing","motion-compositing");
  readerOrigin = null;
  resetEditorialHighlights();
  state.activeCaseId = null;
  if (readingFilter.value) {
    const triggerId = document.activeElement.closest(".case-card")?.dataset.caseId;
    renderCases();
    if (triggerId) {
      const remaining = [...els.casesGrid.querySelectorAll(".case-card")].find(c => c.dataset.caseId === triggerId);
      (remaining?.querySelector(".case-card__title a") || readingFilter).focus({preventScroll:true});
    }
  }
  updatePageInfo();
  resetCopyButton();
  // A Back navigation already removed the case. Never send a direct visitor away.
  if (!articleId()) return;
  if (history.state?.fromCaseList) history.back();
  else clearCaseUrl();
}

function syncReaderFromUrl() {
  const params = new URLSearchParams(location.search);
  const id = articleId();
  if (params.has("compare") && !id) {
    const ids = params.get("compare").split(",");
    if (ids.length === 2 && ids[0] !== ids[1] && ids.every(id => state.cases.some(c => c.id === id))) {
      pair = ids;
      updateActions();
      showPair();
      return;
    }
    els.missingCaseText.textContent = "這組對照連結不完整或案例已下架，請重新選擇兩篇案例。";
    els.missingCaseBanner.hidden = false;
    clearCaseUrl();
    return;
  }
  if (pairDialog.open) pairDialog.close();
  const tag = params.get("tag") || "";
  if (!id && tagKey(tag) !== activeTag) setTag(tag, false);
  if (id) {
    openCaseModal(id, { checkOnly: params.get("view") === "check", syncUrl: false });
  } else {
    hideMissingCaseBanner();
    closeCaseModal();
  }
}

// 09: remove the clear control only after it has faded, while updating results immediately.
let clearMotion = null;
function syncSearchState() {
  const hasValue = state.query.length > 0;
  const button = els.searchClear;
  els.searchBox?.classList.toggle("has-value", hasValue);
  clearMotion?.cancel();
  clearMotion = null;
  if (hasValue) {
    const entering = button.hidden || button.disabled;
    button.hidden = false;
    button.disabled = false;
    button.removeAttribute("aria-hidden");
    if (entering && canMove()) {
      clearMotion = button.animate([{opacity:0,transform:"scale(.72) rotate(-30deg)"},
        {opacity:1,transform:"none"}], {duration:205,easing:motionEase});
    }
    return;
  }
  if (button.hidden) return;
  button.disabled = true;
  button.setAttribute("aria-hidden","true");
  if (!canMove()) { button.hidden = true; return; }
  const exit = button.animate([{opacity:1,transform:"none"},
    {opacity:0,transform:"scale(.65) rotate(35deg)"}],
    {duration:190,easing:"ease-in",fill:"forwards"});
  clearMotion = exit;
  exit.finished.then(() => {
    if (clearMotion !== exit) return;
    button.hidden = true;
    exit.cancel();
    clearMotion = null;
  }).catch(() => {});
}

// 11/13: editorial strokes reveal only when the relevant headings are read.
let editorialObserver = null;
function resetEditorialHighlights() {
  editorialObserver?.disconnect();
  editorialObserver = null;
  els.dialogBody.classList.remove("editorial-motion");
  els.dialogBody.querySelectorAll(".editorial-revealed").forEach(el=>el.classList.remove("editorial-revealed"));
}
function beginEditorialHighlights() {
  resetEditorialHighlights();
  if (!canMove() || !("IntersectionObserver" in window)) return;
  const targets = els.dialogBody.querySelectorAll("#heading-evidence,.compare-panel__header");
  els.dialogBody.classList.add("editorial-motion");
  const observe = () => {
    if (!els.dialog.open || readerClosing || !els.dialogBody.classList.contains("editorial-motion")) return;
    editorialObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.closest(".compare-panel")?.classList.add("editorial-revealed");
        entry.target.classList.add("editorial-revealed");
        editorialObserver?.unobserve(entry.target);
      }
    }, {root:els.dialogBody,threshold:0.45});
    targets.forEach(target=>editorialObserver.observe(target));
  };
  if (readerMotion?.playState === "running") readerMotion.finished.then(observe).catch(()=>{});
  else observe();
}

function bindEvents() {
  syncTabIndicator();
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(syncTabIndicator);
    observer.observe(els.categoryNav);
    els.categoryTabs.forEach(tab=>observer.observe(tab));
  }
  document.fonts?.ready.then(syncTabIndicator);
  window.addEventListener("resize",syncTabIndicator,{passive:true});
  let summaryResizeFrame=0;
  window.addEventListener("resize",()=>{
    cancelAnimationFrame(summaryResizeFrame);
    summaryResizeFrame=requestAnimationFrame(()=>refreshSummaryPreviews(true));
  },{passive:true});
  document.fonts?.ready.then(()=>refreshSummaryPreviews());
  desktopSummary.addEventListener?.("change", () => refreshSummaryPreviews(true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !els.dialog.open && !pairDialog.open) activeSummary?.dismiss();
  });
  for (const tab of els.categoryTabs) {
    tab.addEventListener("click", () => {
      setActiveCategory(tab.dataset.category || "全部");
    });
  }

  els.searchInput.addEventListener("input", () => {
    const clearing = Boolean(state.query) && !els.searchInput.value;
    state.query = els.searchInput.value;
    syncSearchState();
    renderCases({animate:clearing});
  });

  els.searchClear.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.searchInput.focus({preventScroll:true});
    syncSearchState();
    renderCases({animate:true});
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    savedOnly = false;
    readingFilter.value = "";
    if (activeTag) setTag("");
    evidenceFilter.value = "";
    state.query = "";
    els.searchInput.value = "";
    syncSearchState();
    setActiveCategory("全部");
  });

  els.missingCaseDismiss.addEventListener("click", () => {
    hideMissingCaseBanner();
    clearCaseUrl();
  });

  document.querySelector("#reader-quick-nav").addEventListener("click", event => {
    const button = event.target.closest("[data-reader-jump]");
    if (button) jumpReader(button.dataset.readerJump, true);
  });
  els.dialogCloseBtn.addEventListener("click", closeCaseModal);
  els.dialog.addEventListener("cancel",event=>{
    if (canMove()) {event.preventDefault(); closeCaseModal();}
  });
  els.dialogView.addEventListener("click", () => {
    const record = state.cases.find((item) => item.id === state.activeCaseId);
    if (!record) return;
    if (!state.checkOnly) state.storyScroll = els.dialogBody.scrollTop;
    animateReaderView(record, !state.checkOnly);
    history.replaceState(history.state, "", caseHref(record.id, state.checkOnly));
  });
  window.addEventListener("popstate", syncReaderFromUrl);
  let progressFrame = 0;
  els.dialogBody.addEventListener("scroll", () => {
    if (!progressFrame) progressFrame = requestAnimationFrame(() => {
      progressFrame = 0;
      if (els.dialog.open) updateReadingProgress();
    });
  }, {passive:true});

  // Light-dismiss when clicking directly on the dialog backdrop area outside the panel.
  els.dialog.addEventListener("click", (event) => {
    if (event.target === els.dialog) {
      closeCaseModal();
    }
  });

  els.dialog.addEventListener("close", handleDialogClose);

  let takeawayCopyTimer = null;
  els.takeawayCopy.addEventListener("click", async () => {
    const text = els.takeawayPrompt.textContent.trim();
    if (!text) return;
    clearTimeout(takeawayCopyTimer);
    try {
      await navigator.clipboard.writeText(text);
      els.takeawayCopy.classList.add("is-copied");
      els.takeawayCopyText.textContent = "已複製問法";
      els.takeawayCopyStatus.textContent = "已複製問法";
    } catch {
      els.takeawayCopy.classList.remove("is-copied");
      els.takeawayCopyText.textContent = "請手動選取";
      els.takeawayCopyStatus.textContent = "複製失敗，請手動選取文字";
    }
    takeawayCopyTimer = setTimeout(() => {
      els.takeawayCopy.classList.remove("is-copied");
      els.takeawayCopyText.textContent = "複製問法";
      els.takeawayCopyStatus.textContent = "";
    }, 2200);
  });
  els.dialogCopyLink.addEventListener("click", async () => {
    const shareUrl = caseHref(state.activeCaseId, state.checkOnly);
    try {
      await navigator.clipboard.writeText(shareUrl);
      els.dialogCopyLink.classList.add("is-copied");
      els.dialogCopyText.textContent = "已複製連結";
    } catch {
      els.dialogCopyText.textContent = "請複製網址列";
    }
    if (state.copyResetTimer) {
      window.clearTimeout(state.copyResetTimer);
    }
    state.copyResetTimer = window.setTimeout(resetCopyButton, 2200);
  });

  // 10/15: scroll-state updates only on threshold changes; no per-frame layout writes.
  if (els.backToTop) {
    const home = document.querySelector(".masthead__home-link");
    const syncBackToTop = () => {
      const show = window.scrollY >= 480;
      if (!show && document.activeElement === els.backToTop) home?.focus({preventScroll:true});
      els.backToTop.classList.toggle("is-visible", show);
    };
    syncBackToTop();
    els.backToTop.hidden = false;
    window.addEventListener("scroll", syncBackToTop, {passive:true});
    els.backToTop.addEventListener("click", () => {
      home?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:canMove() ? "smooth" : "instant"});
    });
  }
  if (els.controlsSentinel && els.controlsBar) {
    const syncCompact = (top) => els.controlsBar.classList.toggle("is-stuck", top < 0);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) syncCompact(entry.boundingClientRect.top);
      }, {threshold:[0,1]});
      observer.observe(els.controlsSentinel);
    } else {
      const sync = () => syncCompact(els.controlsSentinel.getBoundingClientRect().top);
      window.addEventListener("scroll",sync,{passive:true});
      sync();
    }
  }

  // Convenience shortcut: press "/" outside inputs to jump to search.
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !event.isComposing && !event.altKey && !event.metaKey && !event.ctrlKey &&
      !event.target.isContentEditable &&
      !els.dialog.open &&
      document.activeElement !== els.searchInput &&
      !(document.activeElement instanceof HTMLInputElement) &&
      !(document.activeElement instanceof HTMLTextAreaElement)
    ) {
      event.preventDefault();
      els.searchInput.focus();
    }
  });
}

async function loadCases() {
  els.loadErrorBanner.hidden = true;
  els.casesGrid.setAttribute("aria-busy", "true");
  els.resultsSummary.textContent = "正在載入案例索引…";
  els.totalCountMeta.textContent = "載入中…";
  const controls = [...els.categoryTabs, els.searchInput];
  for (const control of controls) control.disabled = true;
  try {
    const response = await fetch(new URL("data/cases.json", root), { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    const rawCases = Array.isArray(payload) ? payload : payload.cases;
    if (!Array.isArray(rawCases)) {
      throw new Error("索引檔格式不正確");
    }

    state.cases = rawCases.map((record) => ({
      ...record,
      _searchText: normalizeForSearch(record),
    }));

    els.totalCountMeta.textContent = `收錄 ${state.cases.length} 筆案例`;

    if (payload.generated_at) {
      els.indexUpdatedAt.textContent = `索引產生於 ${payload.generated_at.slice(0, 10)}`;
    } else {
      els.indexUpdatedAt.textContent = `共 ${state.cases.length} 筆資料`;
    }

    document.querySelector("#article-index")?.remove();
    document.querySelector("#static-story")?.remove();
    document.body.classList.remove("static-mode");
    evidenceFilter.length = 1;
    for (const type of new Set(state.cases.map(c => c.evidence_type))) {
      evidenceFilter.add(new Option(type, type));
    }
    updateCategoryCounts();
    syncTabIndicator();
    initReading();

    for (const control of controls) control.disabled = false;
    syncReaderFromUrl();
  } catch (error) {
    console.error("無法載入案例索引", error);
    els.casesGrid.hidden = true;
    els.emptyState.hidden = true;
    els.totalCountMeta.textContent = "索引載入失敗";
    els.resultsSummary.textContent = "暫時無法顯示案例";
    els.loadErrorText.textContent = "案例載入失敗。請確認網路連線，或稍後再試。";
    els.loadErrorBanner.hidden = false;
  } finally {
    els.casesGrid.setAttribute("aria-busy", "false");
  }
}


// --- Reading theme: click-to-toggle light/dark lever and system choice ---
const THEME_KEY = "gw-casebook-theme";
const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
let themeRequest = 0;
let activeThemeTransition = null;
let themeDelay = 0;
let selectedThemeMode = currentThemeMode();

function currentThemeMode() {
  const mode = document.documentElement.dataset.themeMode;
  return mode === "light" || mode === "dark" ? mode : "system";
}

function applyTheme(mode) {
  const dark = mode === "dark" || (mode === "system" && themeMedia.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themeMode = mode;
  document.documentElement.dataset.switchState = dark ? "dark" : "light";
  const toggle = document.getElementById("theme-toggle");
  if (toggle) toggle.setAttribute("aria-checked", String(dark));
  const systemBtn = document.getElementById("theme-system-btn");
  if (systemBtn) systemBtn.setAttribute("aria-pressed", String(mode === "system"));
  updateSystemThemeLabel();
}

function updateSystemThemeLabel() {
  const systemBtn = document.getElementById("theme-system-btn");
  if (systemBtn) {
    const label = `跟隨系統主題（目前：${themeMedia.matches ? "深色" : "淺色"}）`;
    systemBtn.setAttribute("aria-label", label);
    systemBtn.title = label;
  }
}

function cancelThemeChange() {
  clearTimeout(themeDelay);
  themeDelay = 0;
  activeThemeTransition?.skipTransition();
  activeThemeTransition = null;
  return ++themeRequest;
}

function saveThemeMode(mode, trigger) {
  const request = cancelThemeChange();
  selectedThemeMode = mode;
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch (e) {}

  const reduceMotion = motionPreference.matches;
  const dark = mode === "dark" || (mode === "system" && themeMedia.matches);
  const samePalette = dark === (document.documentElement.dataset.theme === "dark");
  // Use a coherent before/after snapshot, or commit the entire palette at once.
  document.documentElement.dataset.switchState = dark ? "dark" : "light";

  const commit = () => {
    if (request !== themeRequest) return;
    if (samePalette || motionPreference.matches) {
      applyTheme(mode);
      return;
    }
    if (document.startViewTransition && trigger) {
      const rect = trigger.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      try {
        const transition = document.startViewTransition(() => {
          if (request === themeRequest) applyTheme(mode);
        });
        activeThemeTransition = transition;
        transition.finished.catch(() => {}).finally(() => {
          if (activeThemeTransition === transition) activeThemeTransition = null;
        });
        transition.ready.then(() => {
          if (request !== themeRequest) return;
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 480,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        }).catch(() => {});
      } catch {
        applyTheme(mode);
      }
    } else {
      applyTheme(mode);
    }
  };
  if (!samePalette && !reduceMotion && document.startViewTransition && trigger) themeDelay = setTimeout(commit, 100);
  else commit();
}

function initThemeSwitch() {
  applyTheme(selectedThemeMode);
  const toggle = document.getElementById("theme-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    // The entire native button toggles; position of the click is irrelevant.
    const dark = document.documentElement.dataset.switchState === "dark";
    saveThemeMode(dark ? "light" : "dark", toggle);
  });
  const systemBtn = document.getElementById("theme-system-btn");
  if (systemBtn) systemBtn.addEventListener("click", () => {
    saveThemeMode("system", systemBtn);
  });
  motionPreference.addEventListener?.("change", () => {
    if (!motionPreference.matches) return;
    cancelThemeChange();
    applyTheme(selectedThemeMode);
    // Finish in-flight visual transitions at the current logical state.
    if (readerClosing && els.dialog.open) els.dialog.close();
    readerMotion?.cancel();
    cancelRelatedMotion();
    resetEditorialHighlights();
  });
  themeMedia.addEventListener("change", () => {
    if (selectedThemeMode === "system") {
      cancelThemeChange();
      applyTheme("system");
    } else {
      updateSystemThemeLabel();
    }
  });
}

initThemeSwitch();
bindDiscovery();
bindEvents();
els.retryLoad.addEventListener("click", loadCases);
const copyFeed = document.getElementById("copy-feed");
let feedTimer;
copyFeed.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById("feed-link").href);
    copyFeed.textContent = "已複製 RSS 網址";
  } catch {
    copyFeed.textContent = "請長按或右鍵複製左側連結";
  }
  clearTimeout(feedTimer);
  feedTimer = setTimeout(() => { copyFeed.textContent = "複製 RSS 網址"; }, 3200);
});
loadCases();
