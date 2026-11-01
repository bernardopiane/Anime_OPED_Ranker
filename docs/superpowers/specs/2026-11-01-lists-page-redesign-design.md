# Lists page redesign (Collection Manager) — design

Date: 2026-11-01
Status: awaiting approval

## Why

The Lists page is still the pre-redesign layout: a plain heading, a thin
toolbar, and stacked labeled buttons, styled generically rather than in the
Obsidian Arena language the rest of the app now uses. The target is a
"Collection Manager" screen in that language, with the playlist (bookmarklet)
tool relocated there from the Start screen.

## Goals

- Rebuild `#lists-screen` (library view) to the approved mockup's layout and
  styling, using only real data.
- Make the mockup's implied features real where chosen:
  - **Timestamps** — each stored list records `updatedAt` (epoch ms).
  - **Search** — filter library cards by list name, live as you type.
  - **Sort** — dropdown: Recently edited (default), Name (A–Z), Track count.
  - **Track counts and hero stats** — per-card "N tracks" and a hero line:
    `N Custom Lists · M Tracks · Active: <name>`.
- Move the playlist tool (bookmarklet / open playlist / CSV / use-this-list)
  from the Start screen into the Lists page as a collapsible card and remove
  it from the Start screen.

## Non-goals / anti-goals

- No invented metadata: no "Local Storage" vs "YouTube Sync" origin labels, no
  cache size, no "Backup All", no "Ready to Import" chip, no "Search tags"
  (lists have no tag data).
- No new functionality beyond what is listed above; sharing still flows through
  the existing share modal, import through the existing import modal opened
  from the header "Import" button.
- No backend, no new dependencies, no changes to the tournament engine.
- The editor view keeps its current structure; only restyle it to match (no
  search/sort there).

## Design

### Data

- `src/lists.js`: `createList({ updatedAt })` accepts and normalises
  `updatedAt` (finite number or `undefined`); records keep
  `{ id, name, items, updatedAt }`. Old saves (no field) load unchanged and
  show no timestamp until first edit.
- Every content edit stamps `updatedAt = Date.now()`:
  `applyListEdit` (rename / add / remove / move / retitle), import, and
  duplicate (new copy = fresh stamp). Activation alone does not touch the list.
- Derived helpers live in `src/lists.js` (e.g. `relativeTime(updatedAt,
  now)`) so they are unit-testable without DOM.

### Lists screen (library view)

- **Header row:** "← Back to Arena" (goes to Start) + "Collection Manager"
  label on the left; **New list** and **Import code** buttons on the right.
- **Hero panel:** kickers "LISTS & VIDEO POOLS" plus one-line description and
  the live stats line (`N Custom Lists · M Tracks · Active: <name>`). Custom
  counts exclude the starter; "Active" shows the active list's name (dash if
  none — e.g. starter active). Stat numbers use token colours (cyan count,
  coral active name).
- **Playlist tool card:** the existing `details.playlist-tool` moves to the top
  of the lists screen, restyled as the mockup's collapsible tool card (icon,
  title, "how it works" summary line, expand chevron). Its body keeps the
  current playlist URL input, "Open playlist", bookmarklet link/copy,
  status line, and CSV / "Use this list" actions. All ids and behaviour stay
  identical; markers (`#playlist-…`) untouched so `app.js` needs no rewiring.
- **Search / sort bar:** text input (placeholder "Search lists…", labelled)
  + `select` (Recently edited / Name (A–Z) / Track count). Both live in a
  module-level filter state defaulting on every `openLibrary` reset? No —
  state persists within the session between visits only for unintended
  confusion; `openLibrary()` resets search and sort to defaults.
- **Library grid:** two-column card grid (single column at narrow widths).
  Each card: status chip ("Active in tournament" coral / "Not active" neutral;
  starter card chip "Starter"), title, meta row `N tracks · Edited 3h ago`
  (timestamp omitted when unknown), type-specific icon in the top-right corner
  is dropped (no real per-list type data), and one actions row: for the active
  list `Resume⁠/Edit` resumes or opens the editor — implemented as: active
  card shows "Resume" (goes to arena) + "Edit"; inactive shows "Use" (primary)
  + "Edit"; share/duplicate/delete as icon buttons with aria-labels; starter
  keeps "Duplicate to edit" instead of Delete.
- Empty search result shows a real empty state ("No lists match '<q>'").

### Mark up / CSS

- `index.html`: restructure `#lists-screen` per above; delete the playlist
  `details` block from the Start screen.
- `styles.css`: hero, search bar, tool card, grid cards, icon buttons,
  responsive breakpoints (320–1440, no horizontal overflow), light-theme
  parity via existing tokens; dark tokens carry the look.
- Start screen sidebar keeps the rest of its cards; remove the "Turn a YouTube
  playlist…" disclosure.

## Constraints

- Existing tests: start-screen tests that assume the playlist tool lives in
  the start grid are updated to assert it lives in `#lists-screen`; audit
  hover test keeps matching (class `playlist-tool` retained); playlists module
  tests unaffected (src-level).
- Tests are source-text assertions (no jsdom): add unit tests for
  `updatedAt` normalisation + stamping helpers and relative time; add
  source tests for search input, sort select, stats line, tool card location,
  and removed start-screen disclosure.
- Manual browser check: all widths 320/375/721/768/1024/1440 no overflow;
  search/sort against a few seeded lists; tool card import flow still
  end-to-end works.

## Approaches considered

Only one sensible route existed and it is the one described: reuse
`renderLibrary`/`libraryCard` and add real data underneath, rather than a
parallel "collection" data model (duplicate sources of truth) or a pure
restyle that lies (mockup features without backing). The decision within that
route — which features to make real — was made in conversation:
timestamps, search, sort, track counts, hero stats; the rest dropped.
