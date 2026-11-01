# Lists Page Redesign (Collection Manager) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `#lists-screen` as the "Collection Manager": real `updatedAt` timestamps, name search, sort selector, live hero stats, and the playlist tool card relocated from the Start screen — styled in the Obsidian Arena language.

**Architecture:** Extend the list record in `src/lists.js` with a normalised `updatedAt` and add pure helpers (`orderLibrary`, `formatEditedAgo`). Stamp edits at the two choke points in `app.js` (`applyListEdit` and the `createList` creation sites). Rebuild `renderLibrary`/`libraryCard` for the new card anatomy, restructure `#lists-screen` markup, add the filter toolbar, move `details#playlist-tool` (ids untouched), and restyle with token-driven CSS.

**Tech Stack:** Vanilla ES modules, CSS custom properties (`tokens.css`), `node --test` source-assertion tests (no jsdom).

**Spec:** `docs/superpowers/specs/2026-11-01-lists-page-redesign-design.md` (read it first; this plan inherits every "no invented metadata" rule there).

## Global Constraints

- No fake chrome: no "Local Storage"/"YouTube Sync" labels, no cache size, no "Backup All", no "Ready to Import" chip, no per-list type icons, no tag search.
- Starter list never shows a timestamp and never counts in hero stats.
- All ids on the playlist tool stay exactly as today (`#playlist-tool`, `#playlist-url`, `#playlist-open-btn`, `#playlist-bookmarklet`, `#playlist-copy-bookmarklet`, `#playlist-status`, `#playlist-download-btn`, `#playlist-use-btn`) — `app.js` must need zero rewiring for the move.
- Design tokens only (`--color-*`, `--radius-*`, `--space-*`, `--text-*`); light theme stays a daylight variant of the same hues; no new dependencies, no backend.
- No horizontal overflow at 320–1440 px; keyboard/aria contracts preserved (labels, `role="status"`, aria-labels on every icon-only button).
- Repo workflow: commit checkpoints per task; never `git push`.

## Review Focus

- Stored lists from old saves have no `updatedAt` — meta must render track count only, with no "Edited …" text and no `undefined/NaN`. Pinned by `formatEditedAgo` unit tests + a `normalizeRecord` junk-value test (Task 1).
- Search input: case-insensitive, whitespace-trimmed, receives lone punctuation/symbols without throwing. Pinned by `orderLibrary` unit tests (Task 1).
- Sort ties must be deterministic (same secondary ordering every render — no re-shuffle per keystroke). Pinned by `orderLibrary` tie tests (Task 1).
- A junk `updatedAt` in a stored record must be dropped at load, not break `JSON.persist` or sort math. Pinned by `normalizeRecord` test (Task 1).
- Filter/sort state must not leak between page visits: every `openLibrary()` resets it, so a stale empty search can never silently hide lists after returning from the editor. Pinned by source test (Task 4).

---

### Task 1: `updatedAt` + library helpers in `src/lists.js`

**Files:**
- Modify: `src/lists.js`
- Test: `test/lists.test.js`

**Interfaces:**
- Consumes: existing `createList`, `normalizeV3`, `sanitizeName` in `src/lists.js`.
- Produces (used by later tasks):
  - `createList({ id?, name?, items?, updatedAt? })` — record gains `updatedAt` only when it is a finite number > 0; otherwise the property is absent.
  - `normalizeRecord` (v3 path) preserves a valid `updatedAt`, drops junk (non-number, `NaN`, `Infinity`, ≤ 0).
  - `orderLibrary(lists, query, sort) -> Array` — pure; trimmed/case-insensitive substring filter on `name`; `sort` is `'recent' | 'name' | 'tracks'`; `'recent'` orders `updatedAt` desc with untimestampted lists last; `'name'` A–Z; `'tracks'` by `items.length` desc; every ordering breaks ties by name (`localeCompare` asc) for determinism. Returns new arrays, never mutates.
  - `formatEditedAgo(updatedAt, now) -> string` — `''` when no valid stamp; `'just now'` (< 45 s); `'Nm ago'` (< 1 h, min 1); `'Nh ago'` (< 24 h); `'Nd ago'` otherwise.

- [ ] **Step 1: Write the failing tests** — append to `test/lists.test.js` (import the new exports):

```js
test('createList keeps a valid updatedAt and drops junk', () => {
  const good = createList({ id: 'u1', name: 'A', items: [], updatedAt: 1700000000000 });
  assert.equal(good.updatedAt, 1700000000000);
  assert.ok(!('updatedAt' in createList({ id: 'u2', name: 'B', items: [] })));
  for (const bad of [NaN, Infinity, -5, 0, '1700000000000', null, () => {}]) {
    assert.ok(!('updatedAt' in createList({ id: `x${Math.random()}`, name: 'C', items: [], updatedAt: bad })));
  }
});

test('normalizeRecord preserves updatedAt and drops junk stamps', () => {
  const a = normalizeRecord({
    version: 3,
    activeListId: 'list-a',
    lists: [{ id: 'list-a', name: 'A', items: [], updatedAt: 1700000000000 }],
  });
  assert.equal(a.lists[0].updatedAt, 1700000000000);
  const b = normalizeRecord({
    version: 3,
    activeListId: 'list-a',
    lists: [{ id: 'list-a', name: 'A', items: [], updatedAt: 'nope' }],
  });
  assert.ok(!('updatedAt' in b.lists[0]));
});

test('orderLibrary filters by name, case-insensitively and trimmed', () => {
  const a = { id: '1', name: 'Noragami OPs', items: [], updatedAt: 5 };
  const b = { id: '2', name: 'Home Video', items: [], updatedAt: 9 };
  assert.deepEqual(orderLibrary([a, b], '  noragami ', 'recent').map((entry) => entry.id), ['1']);
  assert.deepEqual(orderLibrary([a, b], '', 'recent').length, 2);
  assert.deepEqual(orderLibrary([a, b], '(((', 'recent' ).length, 0);
});

test('orderLibrary sorts recent, name, and tracks deterministically', () => {
  const a = { id: 'a', name: 'Zeta', items: [1], updatedAt: 1 };
  const b = { id: 'b', name: 'alpha', items: [1, 2, 3], updatedAt: 9 };
  const c = { id: 'c', name: 'Mika', items: [1, 2], updatedAt: undefined };
  assert.deepEqual(orderLibrary([a, b, c], '', 'recent').map((entry) => entry.id), ['b', 'a', 'c']);
  assert.deepEqual(orderLibrary([a, b, c], '', 'name').map((entry) => entry.id), ['b', 'c', 'a']);
  assert.deepEqual(orderLibrary([a, b, c], '', 'tracks').map((entry) => entry.id), ['b', 'c', 'a']);
  // ties: identical items + same updatedAt resolve by name
  const d1 = { id: 'd1', name: 'Same B', items: [1], updatedAt: 4 };
  const d2 = { id: 'd2', name: 'Same A', items: [1], updatedAt: 4 };
  assert.deepEqual(orderLibrary([d1, d2], '', 'recent').map((entry) => entry.id), ['d2', 'd1']);
});

test('formatEditedAgo buckets relative time and is empty without a stamp', () => {
  const now = 1000000000000;
  assert.equal(formatEditedAgo(undefined, now), '');
  assert.equal(formatEditedAgo('nope', now), '');
  assert.equal(formatEditedAgo(now - 10_000, now), 'just now');
  assert.equal(formatEditedAgo(now - 120_000, now), '2m ago');
  assert.equal(formatEditedAgo(now - 3 * 3_600_000, now), '3h ago');
  assert.equal(formatEditedAgo(now - 2 * 86_400_000, now), '2d ago');
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/lists.test.js`
Expected: FAIL — `orderLibrary` / `formatEditedAgo` not exported, `updatedAt` not kept.

- [ ] **Step 3: Implement in `src/lists.js`**

- Private `normalizeUpdatedAt(value)`: finite number > 0 → value, else `undefined`.
- `createList` gains `updatedAt` in its destructure; include it on the returned record only when normalised.
- `normalizeV3`: include `updatedAt` per list when normalised (both new lists and the existing deep-equal test records stay byte-identical when the field is absent).
- New exports `orderLibrary` / `formatEditedAgo` exactly per the Interfaces signatures; use `toSorted` (Node 20+) for the non-mutating sort.
- Keep `starterList` free of `updatedAt` entirely.
- No `updatedAt` stamping here — `app.js` owns mutation stamps (Task 2).

- [ ] **Step 4: Run the full suite to confirm nothing else broke**

Run: `node --test`
Expected: all new tests PASS; no existing test regresses (`lists.test.js` deep-equal records must stay unchanged because absent fields are not added).

- [ ] **Step 5: Commit**

```bash
git add src/lists.js test/lists.test.js
git commit -m "Add updatedAt stamps and library order helpers to lists"
```

### Task 2: Stamp every edit and creation in `app.js`

**Files:**
- Modify: `app.js` (lines ≈ 253–270 `applyListEdit`, ≈ 527 `duplicateList`, ≈ 684 `importShareCode`, ≈ 789 `new-list-btn`)
- Test: `test/lists-screen.test.js` (create)

**Interfaces:**
- Consumes: Task 1's `updatedAt` normalisation (records store valid stamps only).
- Produces: every `state.lists` record created or edited while the app runs carries `updatedAt: <epoch ms>`; `applyListEdit(before, after)` stamps only when `after !== before` (a no-op rename still returns the identical object from `renameList`, so it does not bump the time).

- [ ] **Step 1: Write the failing test** — create `test/lists-screen.test.js` in the style of `test/start-screen.test.js`:

```js
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('list edits stamp updatedAt at the choke point', () => {
  const apply = js.match(/function applyListEdit\(before, after\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(apply, /after !== before/, 'identity check keeps no-op edits from re-stamping');
  assert.match(apply, /updatedAt:\s*Date\.now\(\)/);
  // the three creation paths stamp fresh records
  assert.match(js, /duplicateList\(id\)\s*\{[\s\S]{0,400}?updatedAt:\s*Date\.now\(\)/);
  assert.match(js, /importShareCode\(\)\s*\{[\s\S]{0,900}?updatedAt:\s*Date\.now\(\)/);
  assert.match(js, /el\('new-list-btn'\)\.addEventListener\('click'[\s\S]{0,300}?updatedAt:\s*Date\.now\(\)/);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node --test test/lists-screen.test.js`
Expected: FAIL (no stamps yet).

- [ ] **Step 3: Implement**

- `applyListEdit`: keep `structural`/`active` logic identical; store
  `state.lists[index] = after !== before ? { ...after, updatedAt: Date.now() } : after;`
  so every rename / add / remove / move / retitle / URL edit bumps the time, while the same-object no-op path stays untouched.
- In `duplicateList`, `importShareCode`, and the `new-list-btn` handler: pass `updatedAt: Date.now()` into the existing `createList({...})` call.
- Do not stamp in `activateList` (switching lists changes nothing) and do not stamp `state.starter`.

- [ ] **Step 4: Run the suite**

Run: `node --test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app.js test/lists-screen.test.js
git commit -m "Stamp updatedAt on every list edit and creation"
```

### Task 3: Lists-screen markup + Start-screen removal

**Files:**
- Modify: `index.html` (`#lists-screen` block at 380–441 and the Start `details#playlist-tool` block at 158–192)
- Modify: `test/start-screen.test.js:24-27` and `test/start-screen.test.js:164`
- Test: `test/lists-screen.test.js`

**Interfaces:**
- Consumes: Task 2's test file (append markup tests to it).
- Produces — exact markup the next tasks code against (element ids matter):

```html
<section id="lists-screen" class="screen hidden">
  <header class="lists-head">
    <div class="lists-head-row">
      <div class="lists-crumb">
        <button id="lists-back-btn" type="button"><span aria-hidden="true">&larr;</span> Back to Arena</button>
        <span class="lists-crumb-label">/ Collection Manager</span>
      </div>
      <div class="lists-toolbar-actions">
        <button id="import-list-btn" type="button">Import code</button>
        <button id="new-list-btn" type="button" class="primary">New list</button>
      </div>
    </div>
    <section class="lists-hero">
      <h1>Lists &amp; video pools</h1>
      <p class="lists-hero-sub">Build a YouTube ranking list, reuse it, or share it as one code.</p>
      <p id="library-stats" class="lists-hero-stats" role="status" aria-live="polite"></p>
    </section>
  </header>

  <div id="library-view" class="lists-panel">
    <!-- the whole <details id="playlist-tool" class="playlist-tool"> block moves here verbatim -->
    <div class="lists-filter">
      <label class="field lists-filter-search">
        <span class="sr-only">Search lists</span>
        <input id="library-search" type="search" placeholder="Search lists…" autocomplete="off" />
      </label>
      <label class="field lists-filter-sort">
        <span class="sr-only">Sort lists</span>
        <select id="library-sort">
          <option value="recent">Recently edited</option>
          <option value="name">Name (A–Z)</option>
          <option value="tracks">Track count</option>
        </select>
      </label>
    </div>
    <ul id="library-list" class="library-list" aria-label="Your lists"></ul>
    <p id="library-empty" class="lists-empty hidden" role="status">
      <span>No lists match your search.</span>
    </p>
  </div>

  <!-- existing #editor-view stays exactly as it is -->
</section>
```

Also: the Start screen's `details#playlist-tool` block (lines 158–192) is deleted in its entirety, and `#lists-back-btn` keeps its id (its label becomes "Back to Arena"; the click handler still `showScreen('start')`).

- [ ] **Step 1: Update the two Start-screen tests first (they will fail against the old HTML)**

In `test/start-screen.test.js`:
- Replace the grid assertion at lines 24–27 with:

```js
  assert.ok(
    !grid.includes('playlist-tool'),
    'the playlist tool moved to the Lists screen',
  );
```

- Change the animation test's slice end at line 164 from `html.indexOf('<details id="playlist-tool"')` to `html.indexOf('class="start-side"')`.

- [ ] **Step 2: Add failing markup tests to `test/lists-screen.test.js`**

```js
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('the lists screen is the collection manager', () => {
  const screen = html.slice(html.indexOf('<section id="lists-screen"'), html.indexOf('</section>'));
  assert.match(html, /<div class="lists-head-row">/);
  assert.match(html, /id="lists-back-btn"[\s\S]{0,120}Back to Arena/);
  assert.match(html, /<span class="lists-crumb-label">\/ Collection Manager<\/span>/);
  assert.match(html, /<section class="lists-hero"/);
  assert.match(html, /id="library-stats"/);
  assert.match(html, /id="library-search" type="search"/);
  assert.match(html, /<option value="recent">Recently edited<\/option>/);
  assert.match(html, /<option value="name">Name \(A–Z\)<\/option>/);
  assert.match(html, /<option value="tracks">Track count<\/option>/);
  assert.match(html, /id="library-empty"/);
});

test('the playlist tool lives on the lists screen with untouched ids', () => {
  const lists = html.slice(html.indexOf('<section id="lists-screen"'));
  for (const id of ['playlist-tool', 'playlist-url', 'playlist-open-btn', 'playlist-bookmarklet', 'playlist-copy-bookmarklet', 'playlist-status', 'playlist-download-btn', 'playlist-use-btn']) {
    assert.ok(lists.includes(`id="${id}"`), `${id} is on the lists screen`);
  }
  const start = html.slice(html.indexOf('class="start-grid"'), html.indexOf('class="start-steps"'));
  assert.ok(!start.includes('playlist-tool'), 'the start grid no longer hosts the tool');
});
```

- [ ] **Step 3: Run both test files to verify failures**

Run: `node --test test/start-screen.test.js test/lists-screen.test.js`
Expected: markup tests FAIL, start-screen tests now PASS against unchanged HTML except line 25's updated assertion (`!grid.includes('playlist-tool')` passes trivially, the slice change is inert).

- [ ] **Step 4: Apply the HTML restructure** exactly per the block above — move the `details#playlist-tool` element wholesale (all child ids and classes unchanged) into `#library-view` before `.lists-filter`, delete it from the Start grid, replace the `#lists-screen` header/toolbar per the block, and change the back button label.

- [ ] **Step 5: Run the suite**

Run: `node --test`
Expected: PASS (markup assertions green; start-screen suite unaffected).

- [ ] **Step 6: Commit**

```bash
git add index.html test/start-screen.test.js test/lists-screen.test.js
git commit -m "Move the playlist tool onto the lists screen and build the collection manager shell"
```

### Task 4: `renderLibrary` rewrite, filter wiring, hero stats

**Files:**
- Modify: `app.js` (`renderLibrary` / `libraryCard` at 282–336, `openLibrary` at 338–343, listener setup near 783–797)
- Test: `test/lists-screen.test.js`

**Interfaces:**
- Consumes: `orderLibrary`, `formatEditedAgo` (Task 1 exports); markup ids `#library-search`, `#library-sort`, `#library-stats`, `#library-empty`, `#lists-back-btn` (Task 3).
- Produces: `libraryCard(entry)` DOM anatomy (Task 5 styles these classes & hooks):

```js
li.list-card(is-active? | is-starter?)
  └ div.list-card-rail            // ::before accent rail is CSS; this div is the content
     ├ head: p.badge(.badge--active 'Active in tournament' | .badge--starter 'Starter' | .badge--idle 'Not active')
     ├ h2.list-card-title  = entry.name
     ├ p.list-card-meta    = `<count> track(s)` + (formatEditedAgo(entry.updatedAt, Date.now()) && ` · Edited <that>`)
     ├ div.list-card-primary
     │    active ? [runInProgress() ? 'Resume' : 'Duel'] (showScreen('match'); renderMatch())
     │            : [Use] (activateList(entry.id))
     │    [Edit] (openEditor(entry.id))
     └ div.list-card-icons  (icon-only <button class="icon-btn"> with aria-labels)
          Share → openShare(entry.id)      // keep for both starter & customs
          (starter) Duplicate to edit / (custom) Duplicate → duplicateList(entry.id)
          (custom) Delete → deleteList(entry.id), class "icon-btn--danger"
```

- Module state: `let libraryQuery = ''; let librarySort = 'recent';`
- `renderLibrary()` order: read fields → `orderLibrary([state.starter, ...state.lists], libraryQuery, librarySort)` (append pristine starter first ONLY when it matches sort/filter rules — i.e. it is simply an entry like any other) → rebuild `#library-list` → render `#library-stats` → toggle `#library-empty`.
- Hero stats text exactly: `${state.lists.length} Custom Lists · ${state.lists.reduce((n, l) => n + l.items.length, 0)} Tracks · Active: ${activeList().name}` (mark the three numbers `<strong>`; the starter is excluded from both counts by construction).

- [ ] **Step 1: Write the failing tests in `test/lists-screen.test.js`**

```js
test('renderLibrary filters, sorts, and fills the hero', () => {
  assert.match(js, /^let libraryQuery = '';/m);
  assert.match(js, /^let librarySort = 'recent';/m);
  const render = js.match(/function renderLibrary\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(render, /orderLibrary\(/);
  assert.match(render, /el\('library-stats'\)/);
  assert.match(render, /el\('library-empty'\)/);
  assert.match(render, /formatEditedAgo\(.*?updatedAt/, 'the meta row uses the real relative time');
  const card = js.match(/function libraryCard\(entry\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  for (const text of ['Active in tournament', 'Not active', 'Starter', 'aria-label']) {
    assert.ok(card.includes(text), `the card owns the "${text}" field`);
  }
  assert.ok(!/textContent = item\.type|YouTube Sync|Local Storage/.test(js), 'no invented origin labels');
});

test('the filter bar is wired and resets on open', () => {
  assert.match(js, /el\('library-search'\)\.addEventListener\('input'/);
  assert.match(js, /el\('library-sort'\)\.addEventListener\('change'/);
  const open = js.match(/function openLibrary\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(open, /libraryQuery = '';/);
  assert.match(open, /librarySort = 'recent';/);
});
```

Implementer note: fold the stats text into `renderLibrary()` directly; the counts are `state.lists.length` and the track sum, and the active name comes from `activeList().name` — nothing else is rendered there.

- [ ] **Step 2: Run to verify failure**

Run: `node --test test/lists-screen.test.js`
Expected: FAIL — `orderLibrary` absent from render, no `#library-search` wiring.

- [ ] **Step 3: Implement in `app.js`**

- Add a small `renderLibraryStats()` (or fold into `renderLibrary()` — your call, but the stats text and counts come from live `state`).
- Rewrite `renderLibrary` `libraryCard` per the anatomy. Icon buttons use inline `<svg viewBox="0 0 24 24">` favourites: share (`M14 5h7v7h-2V8.4l-7.3 7.3-1.4-1.4L17.6 7H14z` path family is fine as drawn or your own), duplicate (`M8 8h11v11H8z` + back layer), delete (bin). Draw simple stroke paths mirroring the existing `<svg style="stroke:currentColor;fill:none;stroke-width:1.8">` convention used in `index.html`.
- Keep the confirm-delete flow and starter/delete/every guard exactly as in `deleteList` (no starter deletion).
- Wire `#library-search` input → `libraryQuery = e.target.value; renderLibrary();`, `#library-sort` change → `librarySort = e.target.value; renderLibrary();`.
- `openLibrary()` resets `libraryQuery = ''; librarySort = 'recent';`, clears the input/select values, then renders.
- `#lists-back-btn` label change needs no JS change (still `showScreen('start')`).
- Remove the old `.lists-toolbar` block inside `#library-view` from `renderLibrary`-adjacent code expectations; the editor toolbar (`#editor-back-btn`, `#duplicate-list-btn`, `#editor-count`) is untouched.

- [ ] **Step 4: Run the suite**

Run: `node --test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app.js test/lists-screen.test.js
git commit -m "Rebuild the library render with search, sort, stamps, and hero stats"
```

### Task 5: Restyle the Lists screen (CSS)

**Files:**
- Modify: `styles.css` (Lists section ≈ 1873–1963; playlist-tool block ≈ 773–875 tweaks are allowed; keep `.playlist-tool > summary:hover` rule intact for `test/audit-fixes.test.js:122`)
- Test: `test/lists-screen.test.js`

**Interfaces:**
- Consumes: every class/hook from Tasks 3–4 (`lists-head-row`, `lists-crumb`, `lists-crumb-label`, `lists-toolbar-actions`, `lists-hero`, `lists-hero-sub`, `lists-hero-stats` (+ `strong`), `lists-filter`, `lists-filter-search/sort`, `lists-empty`, `list-card`, `is-active`, `is-starter`, `badge`, `badge--active/starter/idle`, `list-card-title`, `list-card-meta`, `list-card-primary`, `list-card-icons`, `icon-btn`, `icon-btn--danger`).
- Produces: N/A (final styling task).

- [ ] **Step 1: Write failing CSS tests**

```js
test('the collection manager styles carry the obsidian system', () => {
  assert.match(css, /\.lists-hero\s*\{[^}]*background:\s*var\(--color-paper-2\)/);
  assert.match(css, /\.lists-hero-stats\s*strong\s*\{/, 'stat numbers get their own emphasis');
  assert.match(css, /\.badge--active\s*\{[^}]*var\(--color-accent\)/, 'the active chip is coral');
  assert.match(css, /\.library-list\s*\{[^}]*grid/, 'the cards render as a grid');
  assert.match(css, /\.list-card\.is-active\s*\{[^}]*var\(--color-accent\)/, 'the active card carries the coral rail');
  assert.match(css, /\.icon-btn\s*\{\s*[^}]*(width|height):\s*2\.\d/, 'icon buttons are square tap targets');
  assert.match(css, /\.icon-btn--danger[^}]*var\(--color-danger\)/, 'the delete button owns the danger colour');
});
```

- [ ] **Step 2: Verify failures, then implement**

Run: `node --test test/lists-screen.test.js` → FAIL, then implement against the spec's tokens:

- Hero: `--color-paper-2` surface, `--radius-lg`, thin gradient rail accent→`--color-team-b`, title in `--text-2xl`/display tracking, sub in `--color-muted`, stats in `--font-mono` `--text-sm` with `<strong>` numbers in `--color-team-b` and the active name in `--color-accent`.
- Head row: crumb left with "Back to Arena" as a quiet chip (`--color-paper-3`, `--radius-pill`), actions right — "Import code" quiet, "New list" `--color-accent` solid with `--color-accent-ink` text.
- Filter bar: one row above the grid; search flexes, sort is the real `<select>`; both styled off `.field` tokens (`--color-paper-3`, `--color-rule`).
- Grid: `#library-list` becomes `grid-template-columns: repeat(auto-fill, minmax(min(100%, 26rem), 1fr)); gap: var(--space-md);` (keeps the outer `ul` semantics — reset its padding/margins).
- Card: `--color-paper-3`, `--radius-lg`, `--color-rule` border; active card gets the coral rail + `--color-team-a-glow` hover; starter card gets a neutral rail; hover lift ≤ 2px translate, `--ease-out`, reduced-motion respect already global (verify).
- Badges: `--radius-pill`, mono `--text-xs`, uppercase tracking. `--active` coral-tinted (`--color-accent-soft` bg, `--color-accent` text), `--starter` muted, `--idle` `--color-rule`/muted.
- Icon buttons: ≥ 2.25rem square, `--color-paper-3` bg, `--color-rule` border, `--color-ink-soft` stroke, hover `--color-rule-strong`; danger variant `--color-danger`.
- Focus: every new control matches the global `:focus-visible` contract (2px `--color-focus` offsets already exist — verify no override breaks it).
- Responsive: single-column grid below 48rem; the head row wraps with the crumb first; filter bar stacks at ≤ 30rem; no horizontal overflow at 320 px.
- The moved `.playlist-tool` summary/body styles keep working; adjust only container-fit issues (e.g. width 100%, summary hover colour keep).
- Editor view: restyle only where the removed `.lists-toolbar` pattern affects it — `#editor-back-btn` in the same head-row position it had, the count chip and duplicate button matching the new quiet-chip styles. The form and item rows keep their existing look unless a token hook changed underneath.

- [ ] **Step 3: Run the full suite**

Run: `node --test`
Expected: PASS (includes `test/audit-fixes.test.js`, `test/styles.test.js`, `test/theme.test.js` untouched contracts).

- [ ] **Step 4: Commit**

```bash
git add styles.css test/lists-screen.test.js
git commit -m "Style the lists screen as the obsidian collection manager"
```

### Task 6: Design record, full suite, browser verification

**Files:**
- Modify: `design.md` (Lists/library paragraph — amend deliberately, matching the existing record's voice)
- No code changes expected.

- [ ] **Step 1: Update `design.md`** — append/adjust the "Library" section to describe: the Collection Manager header row, the stats hero, search/sort, the stamped `N tracks · Edited 3h ago` meta, icon-actions cards, the relocated playlist tool, and the "no fake chrome" call that dropped origin labels, cache size, and Backup All.

- [ ] **Step 2: Full suite**

Run: `node --test`
Expected: all PASS.

- [ ] **Step 3: Serve over HTTP and verify in the browser**

Run: `node "C:\Users\berna\AppData\Local\Temp\opencode\nocache-server.mjs"` (background; port 8012)

Check in a tab at `http://localhost:8012/`:
- Start screen: playlist tool gone; roster and metrics unchanged; Lists entry works.
- Lists screen: hero counts a seeded roster correctly; search filters live and the empty state appears for garbage input; sort behaves in all three modes (with two lists sharing no stamp, the newest-first order holds); timestamped meta appears after an edit and is absent before one.
- Playlist tool: open playlist, bookmarklet copy, CSV download, Use this list — the full import path still works after the move.
- Use/Edit/Resume/Delete/Duplicate/Share all operate; Resume returns to the duel.
- Light theme switch reads correctly; no horizontal overflow at 320 / 375 / 721 / 768 / 1024 / 1440 px; keyboard tab order sane (search → sort → cards).

- [ ] **Step 4: Final commit**

```bash
git add design.md
git commit -m "Record the collection manager lists page in the design doc"
```
