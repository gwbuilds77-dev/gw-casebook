/**
 * NoHype — Zero-dependency ES Module frontend
 * Reads ./data/cases.json (built by scripts/validate_cases.py --build)
 */

const CATEGORIES = ["全部", "教育", "程式與開發", "AI 新聞", "其他"];

const state = {
  cases: [],
  activeCategory: "全部",
  query: "",
  activeCaseId: null,
};

const els = {
  totalCountMeta: document.getElementById("total-count-meta"),
  indexUpdatedAt: document.getElementById("index-updated-at"),
  categoryTabs: Array.from(document.querySelectorAll(".category-tab")),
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
  dialog: document.getElementById("case-dialog"),
  dialogCloseBtn: document.getElementById("dialog-close-btn"),
  dialogCategory: document.getElementById("dialog-category"),
  dialogExampleBadge: document.getElementById("dialog-example-badge"),
  dialogDate: document.getElementById("dialog-date"),
  dialogVerified: document.getElementById("dialog-verified"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogTaxonomy: document.getElementById("dialog-taxonomy"),
  dialogStory: document.getElementById("dialog-story"),
  dialogClaimSection: document.getElementById("dialog-claim-section"),
  dialogCheckcardHead: document.getElementById("dialog-checkcard-head"),
  dialogClaim: document.getElementById("dialog-claim"),
  dialogEvidence: document.getElementById("dialog-evidence"),
  dialogDumb: document.getElementById("dialog-dumb"),
  dialogSmart: document.getElementById("dialog-smart"),
  dialogRisk: document.getElementById("dialog-risk"),
  dialogSourceLink: document.getElementById("dialog-source-link"),
  dialogSourcePlaceholder: document.getElementById("dialog-source-placeholder"),
  dialogCopyLink: document.getElementById("dialog-copy-link"),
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

function setQueryCaseParam(caseId) {
  const url = new URL(window.location.href);
  if (caseId) {
    url.searchParams.set("case", caseId);
  } else {
    url.searchParams.delete("case");
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, "", next);
}

function normalizeForSearch(record) {
  const parts = [
    record.id,
    record.category,
    record.title,
    record.claim_summary,
    record.evidence_quote_and_data,
    record.dumb_approach,
    record.smart_takeaway,
    record.limitations_and_risks,
    record.source_label,
    ...(Array.isArray(record.story_blocks)
      ? record.story_blocks.map((block) =>
          stripInlineMarks(block.text || block.caption || ""),
        )
      : []),
    ...(Array.isArray(record.tools) ? record.tools : []),
    ...(Array.isArray(record.tags) ? record.tags : []),
  ];
  return parts.join(" ").toLowerCase();
}

function getFilteredCases() {
  const keyword = state.query.trim().toLowerCase();
  return state.cases.filter((item) => {
    if (state.activeCategory !== "全部" && item.category !== state.activeCategory) {
      return false;
    }
    if (!keyword) return true;
    return item._searchText.includes(keyword);
  });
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
  el.textContent = `${label}：${value}`;
  return el;
}

function createChip(text, isTool = false) {
  const chip = document.createElement("span");
  chip.className = isTool ? "meta-chip meta-chip--tool" : "meta-chip";
  chip.textContent = isTool ? text : `#${text}`;
  return chip;
}

function createCaseCard(record) {
  const card = document.createElement("article");
  card.className = "case-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `開啟案例詳情：${record.title}`);
  card.dataset.caseId = record.id;

  const meta = document.createElement("div");
  meta.className = "case-card__meta";

  const catLabel = document.createElement("span");
  catLabel.className = "category-label";
  catLabel.textContent = record.category;
  meta.appendChild(catLabel);

  if (record.is_example) {
    const badge = document.createElement("span");
    badge.className = "example-badge";
    badge.textContent = "範例格式";
    meta.appendChild(badge);
  }

  const dates = document.createElement("div");
  dates.className = "case-card__dates";
  dates.appendChild(createMetaDate("原文日期", record.date));
  if (record.verified_date) {
    dates.appendChild(createMetaDate("查核日期", record.verified_date));
  }
  meta.appendChild(dates);

  const title = document.createElement("h2");
  title.className = "case-card__title";
  title.textContent = record.title;

  const summary = document.createElement("p");
  summary.className = "case-card__summary";
  summary.textContent = record.claim_summary;

  card.append(meta, title, summary);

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

  const footer = document.createElement("div");
  footer.className = "case-card__footer";

  const readTrigger = document.createElement("span");
  readTrigger.className = "case-card__read-trigger";
  readTrigger.textContent = "查看完整拆解 →";
  footer.appendChild(readTrigger);

  const videoUrl = safeHttpUrl(record.video_url);
  if (videoUrl) {
    const videoLink = document.createElement("a");
    videoLink.className = "video-pill";
    videoLink.href = videoUrl;
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    videoLink.textContent = "觀看拆解 ↗";
    videoLink.addEventListener("click", (event) => {
      event.stopPropagation();
    });
    footer.appendChild(videoLink);
  }

  card.appendChild(footer);

  card.addEventListener("click", () => openCaseModal(record.id));
  card.addEventListener("keydown", (event) => {
    if (event.target !== card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCaseModal(record.id);
    }
  });

  return card;
}

function renderCases() {
  const filtered = getFilteredCases();
  els.casesGrid.replaceChildren();

  if (filtered.length === 0) {
    els.casesGrid.hidden = true;
    els.emptyState.hidden = false;
  } else {
    els.casesGrid.hidden = false;
    els.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    for (const record of filtered) {
      fragment.appendChild(createCaseCard(record));
    }
    els.casesGrid.appendChild(fragment);
  }

  const keyword = state.query.trim();
  const scope = state.activeCategory === "全部" ? "全部分類" : state.activeCategory;
  els.resultsSummary.textContent = keyword
    ? `顯示 ${filtered.length} / ${state.cases.length} 筆（${scope} · 關鍵字「${keyword}」）`
    : `顯示 ${filtered.length} / ${state.cases.length} 筆（${scope}）`;
}

function setActiveCategory(category) {
  state.activeCategory = CATEGORIES.includes(category) ? category : "全部";
  for (const tab of els.categoryTabs) {
    const isActive = tab.dataset.category === state.activeCategory;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  }
  renderCases();
}

const URL_PATTERN = /(https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&()*+,;=%]+)/g;
const TRAILING_PUNCTUATION = /[\u3002\u3001\uff0c\uff09\u3011\u300d\u300f.,;:!?]+$/;

/** Append text to an element, turning http(s) URLs into safe clickable links. */
function appendRichText(element, text) {
  const value = typeof text === "string" ? text : "";
  let lastIndex = 0;
  for (const match of value.matchAll(URL_PATTERN)) {
    let url = match[0];
    const trailing = url.match(TRAILING_PUNCTUATION);
    if (trailing) url = url.slice(0, -trailing[0].length);
    if (!url) continue;
    if (match.index > lastIndex) {
      element.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
    }
    const link = document.createElement("a");
    link.href = url;
    link.textContent = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "rich-link";
    element.appendChild(link);
    lastIndex = match.index + url.length;
  }
  if (lastIndex < value.length) {
    element.appendChild(document.createTextNode(value.slice(lastIndex)));
  }
}


/** Strip story paragraph inline marks (**bold**, ==mark==) for search text. */
function stripInlineMarks(text) {
  return typeof text === "string"
    ? text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/==([^=]+)==/g, "$1")
    : "";
}

const INLINE_MARK_PATTERN = /(\*\*|==)(.+?)\1/g;

/**
 * Append a story paragraph, supporting **bold** and ==mark==.
 * No nesting: marked content is plain text (URLs still linkify).
 * Unclosed/empty marks fall back to literal text.
 */
function appendStoryParagraph(element, text) {
  const value = typeof text === "string" ? text : "";
  let lastIndex = 0;
  for (const match of value.matchAll(INLINE_MARK_PATTERN)) {
    const inner = match[2];
    if (!inner.trim() || inner.includes("**") || inner.includes("==")) continue;
    if (match.index > lastIndex) {
      appendRichText(element, value.slice(lastIndex, match.index));
    }
    const marked = document.createElement(match[1] === "**" ? "strong" : "mark");
    marked.className = match[1] === "**" ? "story__strong" : "story__mark";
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
      img.src = block.src;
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
  return els.dialogStory.childElementCount > 0;
}


function populateDialog(record) {
  els.dialogCategory.textContent = record.category;
  els.dialogExampleBadge.hidden = !record.is_example;
  els.dialogDate.dateTime = record.date;
  els.dialogDate.textContent = `原文日期：${record.date}`;

  if (record.verified_date) {
    els.dialogVerified.textContent = `查核日期：${record.verified_date}`;
    els.dialogVerified.hidden = false;
  } else {
    els.dialogVerified.textContent = "";
    els.dialogVerified.hidden = true;
  }

  els.dialogTitle.textContent = record.title;
  const hasStory = renderStory(record);
  els.dialogStory.hidden = !hasStory;
  els.dialogClaimSection.hidden = hasStory;
  els.dialogCheckcardHead.hidden = !hasStory;
  els.dialogClaim.textContent = record.claim_summary;
  setRichText(els.dialogEvidence, record.evidence_quote_and_data);
  setRichText(els.dialogDumb, record.dumb_approach);
  setRichText(els.dialogSmart, record.smart_takeaway);
  setRichText(els.dialogRisk, record.limitations_and_risks);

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
  if (sourceUrl) {
    els.dialogSourceLink.href = sourceUrl;
    els.dialogSourceLink.textContent = record.source_label
      ? `原始來源：${record.source_label} ↗`
      : "前往原始來源 ↗";
    els.dialogSourceLink.hidden = false;
    els.dialogSourcePlaceholder.hidden = true;
  } else {
    els.dialogSourceLink.hidden = true;
    els.dialogSourcePlaceholder.textContent = record.source_label
      ? `${record.source_label}`
      : "範例格式（尚未填入真實來源網址）";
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
  els.dialogCopyLink.textContent = "複製分享連結";
}

function showMissingCaseBanner(requestedId) {
  els.missingCaseText.textContent = `找不到識別碼為「${requestedId}」的案例，可能尚未上架或已調整連結。你可以繼續瀏覽下方已收錄案例。`;
  els.missingCaseBanner.hidden = false;
}

function hideMissingCaseBanner() {
  els.missingCaseBanner.hidden = true;
}

function openCaseModal(caseId, { syncUrl = true } = {}) {
  const record = state.cases.find((item) => item.id === caseId);
  if (!record) {
    showMissingCaseBanner(caseId);
    return;
  }

  hideMissingCaseBanner();
  state.activeCaseId = record.id;
  populateDialog(record);

  if (syncUrl) {
    setQueryCaseParam(record.id);
  }

  if (!els.dialog.open) {
    els.dialog.showModal();
  }
}

function closeCaseModal() {
  if (els.dialog.open) {
    els.dialog.close();
  }
}

function handleDialogClose() {
  state.activeCaseId = null;
  setQueryCaseParam(null);
}

function bindEvents() {
  for (const tab of els.categoryTabs) {
    tab.addEventListener("click", () => {
      setActiveCategory(tab.dataset.category || "全部");
    });
  }

  els.searchInput.addEventListener("input", () => {
    state.query = els.searchInput.value;
    els.searchClear.hidden = state.query.length === 0;
    renderCases();
  });

  els.searchClear.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    els.searchInput.focus();
    renderCases();
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    setActiveCategory("全部");
  });

  els.missingCaseDismiss.addEventListener("click", () => {
    hideMissingCaseBanner();
    setQueryCaseParam(null);
  });

  els.dialogCloseBtn.addEventListener("click", closeCaseModal);

  // Light-dismiss when clicking directly on the dialog backdrop area outside the panel.
  els.dialog.addEventListener("click", (event) => {
    if (event.target === els.dialog) {
      closeCaseModal();
    }
  });

  els.dialog.addEventListener("close", handleDialogClose);

  els.dialogCopyLink.addEventListener("click", async () => {
    const shareUrl = new URL(window.location.href);
    if (state.activeCaseId) {
      shareUrl.searchParams.set("case", state.activeCaseId);
    }
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      els.dialogCopyLink.textContent = "已複製連結";
    } catch {
      els.dialogCopyLink.textContent = "請直接複製網址列";
    }
  });

  // Convenience shortcut: press "/" outside inputs to jump to search.
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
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

async function init() {
  bindEvents();

  try {
    const response = await fetch("./data/cases.json", { cache: "no-store" });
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

    updateCategoryCounts();
    renderCases();

    // Open requested case via ?case=<id> if present.
    const initialCaseId = new URLSearchParams(window.location.search).get("case");
    if (initialCaseId) {
      const matched = state.cases.find((item) => item.id === initialCaseId);
      if (matched) {
        openCaseModal(matched.id, { syncUrl: false });
      } else {
        showMissingCaseBanner(initialCaseId);
      }
    }
  } catch (error) {
    els.casesGrid.hidden = true;
    els.emptyState.hidden = true;
    els.totalCountMeta.textContent = "索引載入失敗";
    els.resultsSummary.textContent = "無法讀取 data/cases.json";
    els.loadErrorText.textContent =
      `無法載入案例索引（${error instanceof Error ? error.message : String(error)}）。若正在本機預覽，請先執行：python3 scripts/validate_cases.py --build`;
    els.loadErrorBanner.hidden = false;
  } finally {
    els.casesGrid.setAttribute("aria-busy", "false");
  }
}

init();
