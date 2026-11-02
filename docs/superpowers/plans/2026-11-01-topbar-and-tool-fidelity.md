# Lists-Fidelity + Top Bar Implementation Plan

**Goal:** Close the visual gap to the approved mockup, hiding nothing behind invented data:
a global top bar with only real state, the playlist tool as a 3-step card, hero copy,
and button icon glyphs.

**Spec baseline:** keeps every rule in `docs/superpowers/specs/2026-11-01-lists-page-redesign-design.md`.
User rulings for this round: **name-only search**, **no per-list type icons**, **no "Ready to
Import" chip**, **build the top bar (real state only)**.

**Tech stack:** unchanged (vanilla ES modules, tokens, `node --test` source assertions).

**Branch:** continue on `deploy-online`. Never `git push`.

## Global Constraints

- Every control/state in the top bar must be backed by actual app state; no invented
  services or statuses. Evaluations:
  - `TOURNAMENT MODE` chip: text constant; lit only while `runInProgress()`; dim otherwise;
    `aria-label` states the real state.
  - Twitch chip: driven by the existing chat state machine — "Twitch" when off, `#channel`
    + live styling when connected, progress words otherwise (same mapping as the start
    card's `#chat-status`).
  - Mute button: toggles `masterVolume` between 0 and the last non-zero value (default 1);
    icon + `aria-label` follow; syncs inside `applyAudio()` so the match-screen volume
    slider keeps it truthful.
  - Gear = the existing `#theme-toggle` relocated into the bar; id and aria contract
    (`id="theme-toggle"`, initial `aria-label="Dark theme"`) unchanged.
  - Keys button opens a popover listing ONLY the real bindings: Enter (start: start/resume
    duel), ← / → (match: vote), U (match: mute left player), Z (match: undo), Escape
    (modals: close).
- Playlist tool restructure keeps ALL ids (`#playlist-tool`, `#playlist-url`,
  `#playlist-open-btn`, `#playlist-bookmarklet`, `#playlist-copy-bookmarklet`,
  `#playlist-status`, `#playlist-download-btn`, `#playlist-use-btn`) and their behaviors;
  zero `app.js` rewiring beyond what new markup requires.
- No horizontal overflow 320–1440; `role="status"` contracts preserved; tokens only;
  no new dependencies.

## Review Focus

- The top bar's chip/mute state must survive a page reload whose stored volume is 0
  (button renders muted, restores on click).
- `setChatChip` must keep working with the start-card chip absent — updating an optional
  bar chip must never throw when one of the two targets is missing.
- The keys popover must not trap focus and must close on outside click and Escape.
- Tool restructure: the bookmarklet link must remain a draggable `href` link (the step-1
  red button), not become a click-action button.
- The 3 columns must collapse to a single column ≤35em with no overflow.

---

## Task 1 — Top bar markup + real-state wiring

**Steps**
1. RED: `test/topbar.test.js` — asserts markup exists (ids `#topbar`, `#topbar-mode`,
   `#topbar-chat`, `#topbar-mute`, `#topbar-keys`, `#topbar-shortcuts`), that `#theme-toggle`
   sits inside `#topbar` (no floating toggle elsewhere), step bindings list content, and
   that `app.js` wires: mode chip from `runInProgress()`, chat chip updated by
   `setChatChip` for BOTH targets, mute toggling `masterVolume` with a `lastMasterVolume`
   restore, sync inside `applyAudio()`.
2. GREEN: index.html bar + app.js wiring + test pass + full suite.
3. Commit `Top bar with real tournament, twitch, mute, and theme state`.

## Task 2 — Playlist tool as the 3-step card

**Steps**
1. RED: extend `test/lists-screen.test.js` — step containers (`playlist-step` ×3),
   footer (`playlist-foot`), the ids unchanged, and `#playlist-bookmarklet` still an
   `<a>` with `href` starting `javascript:`.
2. GREEN: restructure `#playlist-tool` body into 3 columns + footer row; same ids; same
   behaviors (`Open playlist` = step 2's "Go to YouTube"); status text reused for the
   footer count line when populated.
3. Commit `Restructure the playlist tool into the three-step card`.

## Task 3 — Copy + glyphs

**Steps**
1. RED: tests — hero sub copy exactly "Manage, seed, and share your custom and imported
   video playlists for ranked tournament duels."; hero `h1` uppercased via CSS
   (`text-transform: uppercase`); Icon-path constants in app.js used by the card primaries
   (Resume ▶ / Use ⚑) and page actions (Import ⬇ / New list +).
2. GREEN: apply; suite green.
3. Commit `Match hero copy and add action button glyphs`.

## Task 4 — CSS fidelity

**Steps**
1. RED: styles tests — `.topbar` sticky bar tokens; `.playlist-step` grid 3-col collapsing
   to 1 col at ≤35em; `.playlist-foot` split row; `.topbar` responsive (brand + actions
   wrap, subtitle hidden ≤35em); hero uppercase.
2. GREEN: implement in styles.css; suite green.
3. Commit `Style the top bar and fidelity pass`.

## Task 5 — design.md + verification

**Steps**
1. Update design.md (Lists section tool card + a global "Top bar" section describing the
   real-state semantics).
2. Full `node --test`; browser check: bar chips/mute/keys popover/tool 3-step/responsive
   320 + 1440/no console errors; light+dark.
3. Commit `Record the top bar and fidelity pass in the design doc`.
