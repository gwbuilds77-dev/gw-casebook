/* ==========================================================================
   GW Casebook (No Hype) — Warm-White Editorial Magazine Theme
   Tri-color system: Paper (warm white), Ink (high-contrast black), Alert Red
   Warm brown reserved for bold story pivots. Zero external UI frameworks.
   ========================================================================== */

:root {
  color-scheme: light;

  /* Core tri-color editorial tokens */
  --color-paper: #f7f4ee;
  --color-paper-deep: #efebe2;
  --color-surface: #fcfbf8;
  --color-glass: rgba(247, 244, 238, 0.86);
  --color-ink: #161513;
  --color-ink-secondary: #3f3b36;
  --color-ink-muted: #5c564e;
  --color-rule: #d8d1c4;
  --color-rule-strong: #161513;
  --color-control-border: #847c70;
  --color-alert: #b4231d;
  --color-alert-deep: #8f1a16;
  --color-alert-soft: #f9ecea;
  --color-alert-border: #e4b6b2;
  --color-strong: #6f4520;

  /* Typography */
  --font-serif: "Noto Serif TC", "Songti TC", "PMingLiU", "Times New Roman", Georgia, serif;
  --font-sans: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;

  /* Layout & Motion */
  --container-max: 70rem;
  --container-pad: clamp(1rem, 3vw, 2rem);
  --sticky-offset: 5.5rem;
  --radius-sm: 4px;
  --radius-md: 10px;
  --shadow-card-hover: 0 12px 28px rgba(22, 21, 19, 0.08);
  --shadow-sticky: 0 8px 24px rgba(22, 21, 19, 0.06);
  --shadow-dialog: 0 28px 72px rgba(22, 21, 19, 0.24);
  --ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
  --transition-fast: 160ms var(--ease-editorial);
  --transition-med: 260ms var(--ease-editorial);
}

/* Reserved for post-MVP dark mode toggle:
[data-theme="dark"] {
  color-scheme: dark;
  --color-paper: #151412;
  --color-paper-deep: #1e1c19;
  --color-surface: #22201d;
  --color-glass: rgba(21, 20, 18, 0.86);
  --color-ink: #f3efe7;
  --color-ink-secondary: #d7d0c4;
  --color-ink-muted: #aaa295;
  --color-rule: #3a3630;
  --color-rule-strong: #f3efe7;
  --color-control-border: #7d7569;
  --color-alert: #e05a54;
  --color-alert-deep: #f07b76;
  --color-alert-soft: #311c1b;
  --color-alert-border: #63312e;
  --color-strong: #e0aa6e;
}
*/

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  font-size: 16px;
  background-color: var(--color-paper);
  color: var(--color-ink);
  scroll-padding-top: var(--sticky-offset);
  scroll-behavior: smooth;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Unified visible keyboard focus indicator across all controls */
:where(a, button, input, [role="button"]):focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
}

body {
  margin: 0;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  font-family: var(--font-sans);
  line-height: 1.65;
  background-color: var(--color-paper);
  color: var(--color-ink);
  overflow-x: clip;
}

/* Prevent background scroll while modal dialog is open */
html:has(dialog[open]) {
  overflow: hidden;
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* ==========================================================================
   Inline Lucide Icon Primitives
   ========================================================================== */

.lucide {
  display: inline-block;
  flex-shrink: 0;
  width: 1.05rem;
  height: 1.05rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.85;
  stroke-linecap: round;
  stroke-linejoin: round;
  vertical-align: middle;
}

.lucide--xs {
  width: 0.88rem;
  height: 0.88rem;
}

.lucide--sm {
  width: 0.98rem;
  height: 0.98rem;
}

.lucide--lg {
  width: 1.65rem;
  height: 1.65rem;
  stroke-width: 1.65;
}

.icon-ext {
  transition: transform var(--transition-fast);
}

.btn-link:hover .icon-ext,
.btn-primary:hover .icon-ext,
.video-pill:hover .icon-ext {
  transform: translate(2px, -2px);
}

.icon-arrow {
  transition: transform var(--transition-fast);
}

.case-card:hover .icon-arrow {
  transform: translateX(4px);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 0.75rem;
  z-index: 100;
  padding: 0.55rem 1rem;
  background: var(--color-ink);
  color: var(--color-surface);
  text-decoration: none;
  font-size: 0.9rem;
  border-radius: var(--radius-sm);
}

.skip-link:focus {
  left: 1rem;
}

.container {
  width: min(100%, var(--container-max));
  margin-inline: auto;
  padding-inline: var(--container-pad);
}

/* ==========================================================================
   Masthead
   ========================================================================== */

.masthead {
  border-bottom: 1px solid var(--color-rule-strong);
  background-color: var(--color-paper);
  padding-block: clamp(1.75rem, 4vw, 2.85rem) clamp(1.2rem, 2.4vw, 1.7rem);
}

.masthead__inner {
  display: grid;
  gap: 1.15rem;
}

.masthead__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.55rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--color-rule);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  color: var(--color-ink-muted);
}

.masthead__meta-label {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-weight: 700;
  color: var(--color-ink-secondary);
}

.masthead__dot {
  opacity: 0.45;
}

.masthead__brand-row {
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  align-items: end;
  gap: 1.1rem 2.25rem;
}

.masthead__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(2.55rem, 5.8vw, 4.15rem);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.025em;
}

.masthead__home-link {
  position: relative;
  display: inline-block;
  color: var(--color-ink);
  text-decoration: none;
  padding-bottom: 0.35rem;
}

.hand-underline {
  position: absolute;
  left: -2%;
  bottom: -0.06em;
  width: 104%;
  height: 0.24em;
  color: var(--color-alert);
  pointer-events: none;
}

/* Draw-in editorial brush stroke once on initial load */
.hand-underline path {
  stroke-dasharray: 220;
  stroke-dashoffset: 0;
  animation: draw-stroke 700ms var(--ease-editorial) both;
}

@keyframes draw-stroke {
  from {
    stroke-dashoffset: 220;
  }
  to {
    stroke-dashoffset: 0;
  }
}

/* Clean CSS-separated tagline — avoids orphaned "｜" on wrap */
.masthead__tagline {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem 0.7rem;
  font-size: clamp(0.98rem, 1.5vw, 1.08rem);
  line-height: 1.6;
  color: var(--color-ink-secondary);
}

.tagline-part--lead {
  font-family: var(--font-serif);
  font-weight: 700;
  color: var(--color-ink);
}

.tagline-part--accent {
  font-weight: 700;
  color: var(--color-alert-deep);
  white-space: nowrap;
}

.tagline-sep {
  display: inline-block;
  width: 1px;
  height: 0.92em;
  background-color: var(--color-control-border);
  opacity: 0.65;
  flex-shrink: 0;
}

.masthead__principles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1.6rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--color-rule);
  font-size: 0.84rem;
  color: var(--color-ink-muted);
}

.principle-item {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
}

.principle-icon {
  color: var(--color-ink-secondary);
}

.principle-mark {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--color-ink);
  border: 1px solid var(--color-rule);
  padding: 0.05rem 0.34rem;
  border-radius: 3px;
  background: var(--color-surface);
}

.controls-sentinel {
  height: 1px;
  margin-bottom: -1px;
  pointer-events: none;
}

/* ==========================================================================
   Sticky Controls Bar (frosted warm-glass, high contrast)
   ========================================================================== */

.main {
  flex: 1 0 auto;
}

.controls-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background-color: var(--color-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-rule);
  transition: box-shadow var(--transition-med), border-color var(--transition-med);
}

.controls-bar.is-stuck {
  border-bottom-color: var(--color-ink);
  box-shadow: var(--shadow-sticky);
}

.controls-bar__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding-block: 0.7rem;
}

.category-tabs {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  overflow-x: auto;
  scrollbar-width: none;
  max-width: 100%;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.category-tab {
  position: relative;
  appearance: none;
  border: 0;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: transparent;
  color: var(--color-ink-muted);
  font-family: var(--font-sans);
  font-size: 0.91rem;
  font-weight: 500;
  padding: 0.48rem 0.7rem 0.56rem;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 0.36rem;
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast),
    transform var(--transition-fast);
}

.category-tab::after {
  content: "";
  position: absolute;
  left: 0.35rem;
  right: 0.35rem;
  bottom: 0;
  height: 2px;
  background-color: var(--color-ink);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform var(--transition-med);
}

.category-tab:hover {
  color: var(--color-ink);
  background-color: rgba(22, 21, 19, 0.04);
}

.category-tab:active {
  transform: scale(0.97);
}

.category-tab:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
  border-radius: 3px;
}

.category-tab.is-active {
  color: var(--color-ink);
  font-weight: 700;
}

.category-tab.is-active::after {
  transform: scaleX(1);
}

.tab-count {
  font-size: 0.73rem;
  color: var(--color-ink-muted);
  transition: color var(--transition-fast);
}

.category-tab.is-active .tab-count {
  color: var(--color-alert);
  font-weight: 700;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 15rem;
  max-width: 22rem;
}

.search-box__icon {
  position: absolute;
  left: 0.78rem;
  color: var(--color-ink-muted);
  pointer-events: none;
  transition: color var(--transition-fast);
}

.search-box:focus-within .search-box__icon {
  color: var(--color-ink);
}

.search-box__input {
  width: 100%;
  height: 2.5rem;
  padding: 0.45rem 2.35rem 0.45rem 2.3rem;
  border: 1px solid var(--color-control-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: 0.92rem;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast),
    background-color var(--transition-fast);
}

.search-box__input::placeholder {
  color: var(--color-ink-muted);
}

.search-box__input:focus {
  outline: none;
  border-color: var(--color-ink);
  box-shadow: 0 0 0 3px rgba(22, 21, 19, 0.08);
  background: #fffefa;
}

/* Remove native WebKit search cancel icon in favor of custom Lucide button */
.search-box__input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.search-box__kbd {
  position: absolute;
  right: 0.6rem;
  padding: 0.08rem 0.42rem;
  border: 1px solid var(--color-rule);
  border-bottom-width: 2px;
  border-radius: 3px;
  background: var(--color-paper);
  color: var(--color-ink-muted);
  font-size: 0.72rem;
  line-height: 1.35;
  pointer-events: none;
  transition: opacity var(--transition-fast);
}

.search-box:focus-within .search-box__kbd,
.search-box.has-value .search-box__kbd {
  opacity: 0;
}

.search-box__clear {
  position: absolute;
  right: 0.35rem;
  width: 1.85rem;
  height: 1.85rem;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--color-ink-muted);
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: background-color var(--transition-fast), color var(--transition-fast), transform var(--transition-fast);
}

.search-box__clear:hover {
  background: var(--color-paper-deep);
  color: var(--color-ink);
}

.search-box__clear:active {
  transform: scale(0.92);
}

/* ==========================================================================
   Notices
   ========================================================================== */

.notice-region {
  padding-top: 1rem;
}

.notice-region:empty {
  display: none;
}

.notice-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 0.85rem 1rem;
  margin-bottom: 0.75rem;
  background: var(--color-surface);
  border: 1px solid var(--color-rule-strong);
  border-left: 4px solid var(--color-ink);
  border-radius: var(--radius-sm);
}

.notice-banner--alert {
  background: var(--color-alert-soft);
  border-color: var(--color-alert-border);
  border-left-color: var(--color-alert);
  color: var(--color-alert-deep);
}

.notice-banner__text {
  margin: 0;
  font-size: 0.92rem;
}

.notice-banner__dismiss {
  appearance: none;
  border: 1px solid var(--color-rule-strong);
  background: transparent;
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 700;
  padding: 0.34rem 0.78rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast), transform var(--transition-fast);
}

.notice-banner__dismiss:hover {
  background: var(--color-ink);
  color: var(--color-surface);
}

.notice-banner__dismiss:active {
  transform: scale(0.96);
}

/* ==========================================================================
   Cases Grid & Cards
   ========================================================================== */

.cases-section {
  padding-block: 1.5rem 2.75rem;
  scroll-margin-top: var(--sticky-offset);
}

.results-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 1.25rem;
}

.results-summary {
  margin: 0;
  font-size: 0.82rem;
  color: var(--color-ink-muted);
}

.results-hint {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--color-ink-muted);
}

.cases-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.4rem;
}

@keyframes card-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.case-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.4rem 1.45rem 1.22rem;
  background: var(--color-surface);
  border: 1px solid var(--color-rule);
  border-top: 2px solid var(--color-ink);
  border-radius: var(--radius-sm);
  scroll-margin-top: var(--sticky-offset);
  cursor: pointer;
  overflow: hidden;
  animation: card-enter 340ms var(--ease-editorial) both;
  animation-delay: calc(var(--enter-index, 0) * 35ms);
  transition:
    transform var(--transition-med),
    box-shadow var(--transition-med),
    border-color var(--transition-fast);
}

/* Crisp editorial red accent rule wipes across top edge on hover */
.case-card::before {
  content: "";
  position: absolute;
  top: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--color-alert);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 280ms var(--ease-editorial);
}

.case-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card-hover);
  border-color: var(--color-ink);
}

.case-card:hover::before {
  transform: scaleX(1);
}

.case-card:active {
  transform: translateY(-1px) scale(0.994);
}

.case-card:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
}

.case-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
}

.case-card__dates {
  margin-left: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.08rem;
  text-align: right;
}

.meta-date-line {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--color-ink-muted);
  white-space: nowrap;
}

.category-label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--color-ink);
  padding: 0.16rem 0.52rem;
  background: var(--color-paper-deep);
  border: 1px solid var(--color-rule);
  border-radius: 3px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.example-badge {
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--color-alert);
  background: var(--color-alert-soft);
  border: 1px solid var(--color-alert-border);
  padding: 0.12rem 0.48rem;
  border-radius: 3px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-date {
  margin-left: auto;
  font-size: 0.78rem;
  color: var(--color-ink-muted);
}

.case-card__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.16rem, 1.8vw, 1.35rem);
  font-weight: 700;
  line-height: 1.44;
  color: var(--color-ink);
  text-wrap: balance;
  word-break: auto-phrase;
}

.case-card__summary {
  margin: 0;
  font-size: 0.94rem;
  line-height: 1.66;
  color: var(--color-ink-secondary);
  text-wrap: pretty;
}

.case-card__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.45rem;
}

.meta-chip {
  font-size: 0.72rem;
  color: var(--color-ink-muted);
  border: none;
  border-radius: 3px;
  padding: 0.08rem 0.12rem;
  background: transparent;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-chip--tool {
  font-size: 0.77rem;
  font-weight: 700;
  color: var(--color-ink);
  border: 1px solid var(--color-control-border);
  padding: 0.1rem 0.5rem;
  background: var(--color-surface);
}

.story__strong {
  font-weight: 700;
  color: var(--color-strong);
}

.case-card__footer {
  margin-top: auto;
  padding-top: 0.85rem;
  border-top: 1px dashed var(--color-rule);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.case-card__read-trigger {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--color-ink);
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.case-card:hover .case-card__read-trigger {
  color: var(--color-alert-deep);
}

.video-pill {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.34rem 0.72rem;
  border: 1px solid var(--color-ink);
  border-radius: var(--radius-sm);
  background: var(--color-ink);
  color: var(--color-surface);
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    transform var(--transition-fast);
}

.video-pill:hover {
  background: var(--color-alert);
  border-color: var(--color-alert);
  transform: translateY(-1px);
}

.video-pill:active {
  transform: scale(0.97);
}

/* ==========================================================================
   Empty State
   ========================================================================== */

.empty-state {
  text-align: center;
  padding: 3.5rem 1.5rem;
  background: var(--color-surface);
  border: 1px dashed var(--color-control-border);
  border-radius: var(--radius-sm);
}

.empty-state__icon-wrap {
  width: 3.25rem;
  height: 3.25rem;
  margin: 0 auto 0.85rem;
  border-radius: 50%;
  border: 1px solid var(--color-rule);
  background: var(--color-paper);
  color: var(--color-ink-muted);
  display: grid;
  place-items: center;
}

.empty-state__kicker {
  margin: 0 0 0.45rem;
  font-size: 0.76rem;
  letter-spacing: 0.14em;
  color: var(--color-ink-muted);
}

.empty-state__title {
  margin: 0 0 0.5rem;
  font-family: var(--font-serif);
  font-size: 1.4rem;
  text-wrap: balance;
}

.empty-state__desc {
  margin: 0 auto 1.35rem;
  max-width: 28rem;
  font-size: 0.94rem;
  color: var(--color-ink-muted);
}

/* ==========================================================================
   Buttons
   ========================================================================== */

.btn-outline,
.btn-primary,
.btn-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.38rem;
  font-family: var(--font-sans);
  font-size: 0.87rem;
  font-weight: 700;
  line-height: 1.2;
  padding: 0.58rem 0.95rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    border-color var(--transition-fast),
    transform var(--transition-fast),
    box-shadow var(--transition-fast);
}

.btn-outline:hover,
.btn-primary:hover,
.btn-link:hover {
  transform: translateY(-1px);
}

.btn-outline:active,
.btn-primary:active,
.btn-link:active {
  transform: translateY(0) scale(0.97);
}

.btn-outline {
  background: transparent;
  color: var(--color-ink);
  border: 1px solid var(--color-ink);
}

.btn-outline:hover {
  background: var(--color-paper-deep);
}

.btn-primary {
  background: var(--color-ink);
  color: var(--color-surface);
  border: 1px solid var(--color-ink);
}

.btn-primary:hover {
  background: var(--color-alert);
  border-color: var(--color-alert);
  box-shadow: 0 4px 12px rgba(180, 35, 29, 0.2);
}

.btn-link {
  background: var(--color-paper);
  color: var(--color-ink);
  border: 1px solid var(--color-rule-strong);
}

.btn-link:hover {
  background: var(--color-paper-deep);
}

/* Copy confirmation icon swap */
.btn-copy .icon-copy-done {
  display: none;
}

.btn-copy.is-copied {
  background: var(--color-ink);
  color: var(--color-surface);
  border-color: var(--color-ink);
}

.btn-copy.is-copied .icon-copy-default {
  display: none;
}

.btn-copy.is-copied .icon-copy-done {
  display: inline-block;
}

/* ==========================================================================
   Newsletter Placeholder
   ========================================================================== */

.newsletter-section {
  padding-block: 1rem 3.5rem;
}

.newsletter-card {
  border-top: 3px double var(--color-rule-strong);
  border-bottom: 1px solid var(--color-rule);
  padding: 1.85rem 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 1.5rem 2.5rem;
}

.newsletter-card__kicker {
  margin: 0 0 0.4rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  color: var(--color-ink-muted);
}

.newsletter-card__title {
  margin: 0 0 0.5rem;
  font-family: var(--font-serif);
  font-size: clamp(1.25rem, 2.2vw, 1.55rem);
  font-weight: 700;
  text-wrap: balance;
}

.newsletter-card__desc {
  margin: 0;
  max-width: 44rem;
  font-size: 0.92rem;
  color: var(--color-ink-secondary);
  text-wrap: pretty;
}

.newsletter-card__placeholder {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  padding: 0.95rem 1.2rem;
  border: 1px dashed var(--color-control-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  min-width: 14.5rem;
}

.newsletter-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-ink);
}

.newsletter-note {
  font-size: 0.72rem;
  color: var(--color-ink-muted);
}

/* ==========================================================================
   Footer & Back-to-top
   ========================================================================== */

.site-footer {
  border-top: 1px solid var(--color-rule-strong);
  background: var(--color-paper-deep);
  padding-block: 1.5rem 2rem;
}

.site-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 2rem;
}

.site-footer__wordmark {
  display: inline-block;
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 900;
  margin-bottom: 0.25rem;
}

.site-footer__note {
  margin: 0;
  font-size: 0.84rem;
  color: var(--color-ink-muted);
  max-width: 36rem;
}

.site-footer__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.2rem;
  font-size: 0.76rem;
  color: var(--color-ink-muted);
}

.back-to-top {
  position: fixed;
  right: clamp(1rem, 2.5vw, 1.75rem);
  bottom: clamp(1rem, 2.5vw, 1.75rem);
  z-index: 15;
  width: 2.6rem;
  height: 2.6rem;
  border: 1px solid var(--color-ink);
  border-radius: 50%;
  background: var(--color-glass);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--color-ink);
  box-shadow: 0 6px 18px rgba(22, 21, 19, 0.12);
  cursor: pointer;
  display: grid;
  place-items: center;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-fast);
}

.back-to-top:hover {
  background: var(--color-ink);
  color: var(--color-surface);
  transform: translateY(-2px);
}

.back-to-top:active {
  transform: scale(0.94);
}

/* ==========================================================================
   Native <dialog> Case Reader
   ========================================================================== */

@keyframes dialog-enter {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes backdrop-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.case-dialog {
  width: min(calc(100% - 1.5rem), 52rem);
  max-height: min(90dvh, 56rem);
  padding: 0;
  border: 1px solid var(--color-ink);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-ink);
  box-shadow: var(--shadow-dialog);
  overflow: hidden;
}

.case-dialog::backdrop {
  background: rgba(22, 21, 19, 0.56);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.case-dialog[open] {
  display: flex;
  flex-direction: column;
  animation: dialog-enter 260ms var(--ease-editorial) both;
}

.case-dialog[open]::backdrop {
  animation: backdrop-fade 220ms ease both;
}

.case-dialog__panel {
  display: flex;
  flex-direction: column;
  max-height: min(90dvh, 56rem);
  min-height: 0;
}

.case-dialog__topbar {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  padding: 0.85rem 1.35rem;
  background: var(--color-paper);
  border-bottom: 1px solid var(--color-rule);
}

/* Crisp reading progress hairline along modal header bottom edge */
.reading-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--color-alert);
  transform-origin: left;
  transform: scaleX(var(--scroll-progress, 0));
  pointer-events: none;
}

.case-dialog__meta-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
}

.case-dialog__dates {
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
}

.case-dialog__meta-line .meta-date {
  margin-left: 0;
  font-size: 0.76rem;
  line-height: 1.45;
  white-space: nowrap;
}

.meta-verified {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  font-size: 0.76rem;
  line-height: 1.45;
  color: var(--color-ink-muted);
  white-space: nowrap;
}

.dialog-close-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  border: 1px solid var(--color-ink);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 700;
  padding: 0.34rem 0.72rem;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-fast);
}

.dialog-close-btn:hover {
  background: var(--color-ink);
  color: var(--color-surface);
}

.dialog-close-btn:active {
  transform: scale(0.95);
}

.case-dialog__body {
  padding: 1.45rem 1.45rem 1.35rem;
  overflow-y: auto;
  display: grid;
  gap: 1.3rem;
}

.case-dialog__title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: clamp(1.36rem, 2.8vw, 1.85rem);
  font-weight: 900;
  line-height: 1.38;
  color: var(--color-ink);
  text-wrap: balance;
  word-break: auto-phrase;
}

.taxonomy-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.5rem;
}

.detail-block {
  display: grid;
  gap: 0.5rem;
}

.detail-label {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.36rem;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--color-ink-muted);
  text-transform: uppercase;
}

.detail-label--alert {
  color: var(--color-alert);
}

.detail-text {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.75;
  color: var(--color-ink-secondary);
  white-space: pre-line;
}

.detail-text--lead {
  font-size: 1.02rem;
  color: var(--color-ink);
}

.evidence-quote {
  margin: 0;
  padding: 0.95rem 1.15rem;
  border-left: 3px solid var(--color-ink);
  background: var(--color-paper);
  font-size: 0.95rem;
  line-height: 1.78;
  color: var(--color-ink);
  white-space: pre-line;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.compare-panel {
  padding: 1.05rem 1.1rem;
  border-radius: var(--radius-sm);
  display: grid;
  gap: 0.55rem;
  align-content: start;
}

.compare-panel--dumb {
  background: var(--color-alert-soft);
  border: 1px solid var(--color-alert-border);
  border-top: 3px solid var(--color-alert);
}

.compare-panel--smart {
  background: var(--color-paper);
  border: 1px solid var(--color-rule-strong);
  border-top: 3px solid var(--color-ink);
}

.compare-panel__header {
  display: flex;
  align-items: center;
  gap: 0.42rem;
}

.compare-panel--dumb .compare-icon,
.compare-panel--dumb .compare-panel__title {
  color: var(--color-alert);
}

.compare-panel--smart .compare-icon,
.compare-panel--smart .compare-panel__title {
  color: var(--color-ink);
}

.compare-panel__title {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
}

.detail-block--risk {
  padding-top: 0.95rem;
  border-top: 1px solid var(--color-rule);
}

.case-dialog__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  padding: 0.9rem 1.35rem;
  background: var(--color-paper);
  border-top: 1px solid var(--color-rule);
}

.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.dialog-source-placeholder {
  font-size: 0.84rem;
  color: var(--color-ink-muted);
}

.dialog-demo-note {
  margin: 0;
  padding: 0.55rem 1.35rem 0.75rem;
  background: var(--color-paper);
  border-top: 1px dashed var(--color-rule);
  font-size: 0.78rem;
  color: var(--color-ink-muted);
}

/* ==========================================================================
   Magazine Story (story_blocks) + Check Card divider
   ========================================================================== */

.story {
  display: grid;
  gap: 1.08rem;
  width: 100%;
  max-width: 44rem;
  justify-self: center;
}

.story__heading {
  margin: 0.75rem 0 0;
  font-family: var(--font-serif);
  font-size: 1.24rem;
  font-weight: 900;
  line-height: 1.45;
  color: var(--color-ink);
  text-wrap: balance;
}

.story__heading:first-child {
  margin-top: 0;
}

.story__paragraph {
  margin: 0;
  font-size: 1.02rem;
  line-height: 1.84;
  color: var(--color-ink-secondary);
  white-space: pre-line;
}

.story__quote {
  margin: 0.1rem 0;
  padding: 0.9rem 1.15rem;
  border-left: 3px solid var(--color-alert);
  background: var(--color-alert-soft);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  font-family: var(--font-serif);
  font-size: 1.02rem;
  line-height: 1.82;
  color: var(--color-ink);
  white-space: pre-line;
}

.story__figure {
  margin: 0.4rem 0;
  display: grid;
  gap: 0.5rem;
  justify-items: center;
}

.story__figure img {
  display: block;
  max-width: 100%;
  height: auto;
  margin-inline: auto;
  border: 1px solid var(--color-rule);
  border-radius: var(--radius-sm);
  background: var(--color-paper);
}

.story__caption {
  width: 100%;
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--color-ink-muted);
  text-align: left;
}

.rich-link {
  color: var(--color-alert-deep);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.28em;
  text-decoration-skip-ink: auto;
  overflow-wrap: anywhere;
  border-radius: 2px;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.rich-link:hover {
  background-color: var(--color-alert-soft);
  color: var(--color-alert);
}

.checkcard-head {
  border-top: 2px solid var(--color-rule-strong);
  padding-top: 1.05rem;
}

.checkcard-head__title {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-family: var(--font-mono);
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--color-ink);
}

.checkcard-head__icon {
  color: var(--color-alert);
}

/* Ensure [hidden] always overrides flex/grid rules */
[hidden] {
  display: none !important;
}

/* ==========================================================================
   Responsive Breakpoints
   ========================================================================== */

@media (max-width: 820px) {
  .masthead__brand-row {
    grid-template-columns: 1fr;
    gap: 0.85rem;
  }

  .cases-grid {
    grid-template-columns: 1fr;
  }

  .compare-grid {
    grid-template-columns: 1fr;
  }

  .newsletter-card {
    grid-template-columns: 1fr;
  }

  .newsletter-card__placeholder {
    width: 100%;
  }

  .site-footer__meta {
    align-items: flex-start;
  }
}

@media (max-width: 560px) {
  :root {
    --sticky-offset: 9.75rem;
  }

  .masthead__tagline {
    gap: 0.15rem 0.55rem;
  }

  /* Hide the second separator when tagline wraps cleanly onto two lines */
  .tagline-sep--second {
    display: none;
  }

  .controls-bar__inner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.65rem;
  }

  .category-tabs {
    flex-wrap: wrap;
    overflow-x: visible;
    gap: 0.15rem 0.25rem;
  }

  .category-tab {
    padding: 0.38rem 0.55rem 0.46rem;
    font-size: 0.87rem;
  }

  .search-box {
    max-width: none;
    flex-basis: auto;
  }

  .search-box__kbd {
    display: none;
  }

  .case-card {
    padding: 1.15rem 1.1rem 1.05rem;
  }

  .case-card__title {
    font-size: 1.14rem;
  }

  .meta-date {
    margin-left: 0;
  }

  .case-dialog {
    width: calc(100% - 0.75rem);
    max-height: 92dvh;
  }

  .case-dialog__panel {
    max-height: 92dvh;
  }

  .case-dialog__topbar {
    flex-wrap: nowrap;
    align-items: flex-start;
  }

  .dialog-close-btn {
    flex-shrink: 0;
  }

  .case-dialog__topbar,
  .case-dialog__body,
  .case-dialog__footer,
  .dialog-demo-note {
    padding-inline: 1rem;
  }

  /* Compact side-by-side footer on mobile to maximize story reading area */
  .case-dialog__footer {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
    gap: 0.5rem;
    padding-block: 0.65rem;
  }

  .dialog-source-area {
    display: flex;
    min-width: 0;
  }

  .dialog-source-area .btn-link {
    width: 100%;
    padding: 0.52rem 0.65rem;
    font-size: 0.84rem;
  }

  .source-label-detail {
    display: none;
  }

  .dialog-actions {
    display: contents;
  }

  .dialog-actions .btn-copy {
    width: 100%;
    padding: 0.52rem 0.6rem;
    font-size: 0.8rem;
  }

  .dialog-actions .btn-primary {
    grid-column: 1 / -1;
    width: 100%;
    padding: 0.56rem 0.75rem;
    font-size: 0.84rem;
  }

  .story {
    max-width: 100%;
  }

  .story__paragraph,
  .story__quote {
    font-size: 0.99rem;
    line-height: 1.78;
  }
}

@media (pointer: coarse) {
  .category-tab,
  .dialog-close-btn,
  .notice-banner__dismiss,
  .btn-outline,
  .btn-primary,
  .btn-link,
  .video-pill {
    min-height: 2.5rem;
  }

  .search-box__clear {
    width: 2.25rem;
    height: 2.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
