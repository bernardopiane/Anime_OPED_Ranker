# Obsidian Arena (app-wide) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move every screen onto the dark esports design system (obsidian surfaces, coral side A, cyan side B) and rebuild the duel's frame as header → sentiment strip → contender cards → dock, without touching the player engine.

**Architecture:** Remap the existing token values in `tokens.css` so all components inherit the new palette, restyle the few hardcoded rules, then restructure the duel's container markup and CSS. `app.js` player, chat, storage, and library functions stay as they are; only a header lists shortcut is added.

**Tech Stack:** Static HTML, CSS custom properties, vanilla ES modules, `node --test` source-text assertions.

**Spec:** `docs/superpowers/specs/2026-10-31-obsidian-arena-app-wide-design.md`

## Global Constraints

- Canvas `#0a0e16`, containers `#0f131c`, cards `#181c24`, rules `rgba(255,255,255,.10)`.
- Side A coral `#ff4655`, side B cyan `#00f2fe`; solid fills use near-black ink `#0a0e16`.
- Titles `#f8fafc`, meta `#94a3b8`.
- Radii 12–16px with 1px white/10 borders and a team-coloured glow on hover/focus.
- Light theme stays as a daylight arena: `#f8fafc` page, `#ffffff` cards, team text `#c81e2e` / `#00707c`.
- No new screens, tabs, fake stats, or per-side gain; master volume only.
- Chat chrome hidden until the chat is active.
- `#match-screen` keeps its 100dvh floor; no horizontal overflow at 320–1440.

## Review Focus

- A short laptop (≈700px tall) must still show both stages, controls, and the vote CTA without the dock being cut off.
- Long CJK / unbroken titles must wrap inside the card, never push the vote button off-screen.
- The coral and cyan solids must stay readable (near-black ink), including disabled and hover states.
- A disconnected chat must not show percentages, legend, or the total; reconnecting may show stale counts.
- The light theme must keep 4.5:1 on chips, meta, and buttons rather than inheriting dark-only values.

---

### Task 1: Obsidian token remap

**Files:**
- Modify: `tokens.css`
- Modify: `styles.css` (only hardcoded surface rules)
- Test: `test/styles.test.js`, `test/audit-fixes.test.js`

**Interfaces:**
- Produces: same token names (`--color-paper`, `--color-paper-2`, `--color-paper-3`, `--color-rule`, `--color-rule-strong`, `--color-muted`, `--color-ink-soft`, `--color-ink`, `--color-accent*`, `--color-team-a*`, `--color-team-b*`, `--color-media*`, `--color-champion*`, `--shadow-*`) with obsidian/coral/cyan values in both themes.

- [ ] **Step 1: Write the failing test** — assert dark `--color-paper: #0a0e16`, `--color-paper-2: #0f131c`, `--color-paper-3: #181c24`, `--color-team-a: #ff4655`, `--color-team-b: #00f2fe`, `--color-ink: #f8fafc`, `--color-muted: #94a3b8`; light `--color-paper: #f8fafc` with team text `#c81e2e` / `#00707c`.
- [ ] **Step 2: Run `node --test`** — expect the new test to fail on the old oklch values.
- [ ] **Step 3: Rewrite both theme blocks in `tokens.css`** with the spec values; retune `--shadow-*` to black and `--color-champion` to sit on obsidian; keep every token name.
- [ ] **Step 4: Run `node --test`** — expect the token test to pass and no others to break.
- [ ] **Step 5: Commit.**

### Task 2: Shell, Start, tools, Results, Lists surfaces

**Files:**
- Modify: `styles.css`
- Test: `test/start-screen.test.js`, `test/styles.test.js`

**Interfaces:**
- Consumes: Task 1 tokens.
- Produces: no new selectors; only values inside `.body` backdrop, `.start-card::before`, `.twitch-card::before`, buttons, `.site-footer`, `.stage`, `.podium`, `.board`, `#lists-screen`, `.modal`.

- [ ] **Step 1: Write the failing test** — the Start card gradient uses `--color-accent` → `--color-team-b` (coral → cyan), and `body` backdrop is a transparent-on-obsidian wash, not an ink wash.
- [ ] **Step 2: Run `node --test`** — expect failure if the backdrop rule changed.
- [ ] **Step 3: Update hardcoded surfaces** — body backdrop to a subtle coral/cyan glow at 6–8% over `--color-paper`; keep all gradients token-based; set primary/CTA ink to `--color-accent-ink`.
- [ ] **Step 4: Run `node --test`** — expect pass.
- [ ] **Step 5: Browser-check Start, Lists, Results in both themes for contrast and no overflow.**
- [ ] **Step 6: Commit.**

### Task 3: Duel frame restructure

**Files:**
- Modify: `index.html` (`#match-screen` markup)
- Modify: `styles.css` (duel block)
- Modify: `app.js` (arena header Lists shortcut only)
- Test: `test/duel-screen.test.js`, `test/audit-fixes.test.js`

**Interfaces:**
- Consumes: existing ids `progress-label`, `round-ladder`, `chat-status`, `arena-sentiment`, `sentiment-*`, `vs-votes`, `undo-btn`, `clear-votes-btn`, `preview-btn`, `pause-btn`, `volume`.
- Produces: `header.arena-head`, `div.arena-bar` (sentiment only), `button#arena-lists-btn` wired to `showScreen('lists')` + `renderLibrary()`.

- [ ] **Step 1: Write the failing tests** — `<header class="arena-head">`, real round inside it, sentiment bar as `div.arena-bar`, `#arena-lists-btn`, and the dock keeps `Undo pick`, `Clear votes`, `Preview ranking`, `Pause &amp; exit`, `Master volume`.
- [ ] **Step 2: Run `node --test`** — expect the new structure assertions to fail.
- [ ] **Step 3: Rewrite the match header markup** — brand block (`OP/ED Ranker` + `Tournament mode`), `h1.hud-kicker` Duel, real `#progress-label` + ladder, chat chip, Lists button; move sentiment/legend into its own `.arena-bar`.
- [ ] **Step 4: Wire `#arena-lists-btn`** in `init()` with `showScreen('lists')` + `renderLibrary()`; do not alter player or pick handlers.
- [ ] **Step 5: Restyle the duel block** — obsidian header and bar with 12–16px radii, coral/cyan card borders and 1px glow, VS medallion, dock; keep `.panel`, `.pick-btn` token contracts.
- [ ] **Step 6: Run `node --test`** — expect pass.
- [ ] **Step 7: Commit.**

### Task 4: Design record, docs, verification

**Files:**
- Modify: `design.md`
- Modify: `test/duel-screen.test.js`

**Interfaces:**
- Consumes: Tasks 1–3.

- [ ] **Step 1: Rewrite the design doc's palette, macrostructure, and duel sections** for obsidian/coral/cyan and the new frame; record the daylight light theme and the omitted mock chrome.
- [ ] **Step 2: Add a regression test** that `design.md` names the palette values and no invented chrome (`Match X of Y`, `Bracket view`, `Exit tournament`, `1080p`).
- [ ] **Step 3: Run `node --check app.js` and `node --test`** — expect all pass.
- [ ] **Step 4: Browser pass** — Start → Arena → click / `←` / `→`, `Z`, mute, restart, scrub, Pause & exit → Preview → Results → Lists → share; forced chat-active chrome; light and dark; widths 320 / 375 / 768 / 1440; contrast spot checks.
- [ ] **Step 5: Commit.**
