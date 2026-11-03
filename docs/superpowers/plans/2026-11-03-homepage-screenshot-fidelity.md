# Homepage Screenshot Fidelity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the start screen (homepage) so it matches the approved mockup exactly, keeping every behavior live-data-driven and adding no tally bar.

**Architecture:** Pure front-end fidelity pass over the existing start screen: `index.html` copy/markup edits, `styles.css` restyling, small `app.js` render/wiring tweaks (`updateSourceLabel`, `renderRoster`, shuffle-pill updater). Tests pin the new labels, chrome, and honest-data rules.

**Tech Stack:** Vanilla HTML/CSS/JS, `node --test` suite. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-03-homepage-screenshot-fidelity-design.md`

## Global Constraints

- Tokens only: any new color goes into `tokens.css` (dark AND light themes) and styles reference `var(--...)`.
- No new dependencies; no build step.
- The Side A / Side B tally bar is excluded entirely (user decision) — do not add it anywhere on the start screen.
- No fake data: entries count, matches count, roster rows/seeds, active list name are always derived from real state; the mockup's "4 Contenders / 3 Matches" and anime names are illustrative only.
- Class names must stay ad-filter-neutral (avoid `share-*`-style names; 2026-11-01 uBlock incident).
- Tests run with `node --test`; every task ends with the full suite green and `git commit`.

## Review Focus

1. **Empty roster (n = 0):** "Round of 0" and "0 Matches" read as broken. Expect: roster meta shows "No seeds", stats show "0 Contenders" / "0 Matches". → pinned in Task 3/5 tests (`renderRoster` meta text).
2. **Single entry (n = 1):** "1 Contender" (singular), "0 Matches" (a tournament needs 2). → pinned in Task 5 test (`n - 1` and pluralization in `updateSourceLabel`).
3. **Randomize button must not mutate data or start a run:** clicking it only sets `#shuffle.checked = true` and updates the pill; it must not call `createTournament` or `persist`. → pinned in Task 2 test (handler block has no `createTournament`/`persist`).
4. **ENABLED pill tracks the real checkbox everywhere it can change:** change listener + initial call; state also drives the checkbox, not the other way round. → pinned in Task 2 test (`updateShufflePill` wiring).
5. **Light theme legibility of new violet accent:** both themes define `--color-violet` with adequate contrast; nothing hardcodes a hex outside `tokens.css`. → pinned in Task 5 test (tokens read both blocks).
6. **Filter-safety precedent:** no new class name contains `share`, `social`, or `banner`. → pinned in Task 2 test (new classes list).

---

### Task 1: Topbar brand fidelity

**Files:**
- Modify: `index.html` (topbar brand block, lines 28–32)
- Modify: `app.js` (default topbar-chat text, line 1068)
- Modify: `styles.css` (topbar section, after `.topbar-brand`, line ~66)
- Test: `test/topbar.test.js`

**Interfaces:**
- Produces: `.topbar-logo` markup in the topbar (pure presentation, no JS/API surface). Later tasks do not consume it.

- [ ] **Step 1: Write the failing test**

Append two tests to `test/topbar.test.js`:

```js
test('the bar carries the mockup brand mark', () => {
  const bar = html.slice(html.indexOf('<header id="topbar"'), html.indexOf('</header>', html.indexOf('<header id="topbar"')));
  assert.match(bar, /<span class="topbar-logo" aria-hidden="true"><svg/, 'the brand mark leads the wordmark');
});

test('the topbar Twitch chip advertises "Twitch Live" at rest', () => {
  const setChat = js.match(/function setChatChip\(status\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(setChat, /'Twitch Live'/, 'the resting label matches the mockup');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/topbar.test.js`
Expected: FAIL — "the bar carries the mockup brand mark" (no `.topbar-logo`) and "Twitch Live" not found in `setChatChip`.

- [ ] **Step 3: Implement**

1. `index.html`: inside `.topbar-brand`, insert as first child:
```html
<span class="topbar-logo" aria-hidden="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M9.5 8.5 15.5 12l-6 3.5z" />
  </svg>
</span>
```
2. `app.js` line 1068: `let barText = 'Twitch';` → `let barText = 'Twitch Live';`
3. `styles.css`: after `.topbar-brand` add the logo tile (dark-only via tokens only — use existing vars):
```css
.topbar-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1.75rem;
  height: 1.75rem;
  color: var(--color-ink);
  background: var(--color-paper-3);
  border: 1px solid var(--color-rule-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.topbar-logo svg { width: 1.05rem; height: 1.05rem; color: var(--color-accent); }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/topbar.test.js`
Expected: PASS (all tests in file).

- [ ] **Step 5: Commit**

```bash
git add index.html app.js styles.css test/topbar.test.js
git commit -m "Give the topbar the mockup brand mark and Twitch Live chip copy"
```

---

### Task 2: Hero chip, lede, shuffle pill, CSV-to-roster-footer restructure

All structural HTML changes land here so each commit keeps `id="active-list-name"` present (the existing test `start screen groups hero, setup card, and streamer tools` and `metrics and roster are driven by the active list` read it every run).

**Files:**
- Modify: `index.html` (hero badges ~lines 80–90; options strip ~lines 113–134; roster card ~lines 209–219)
- Modify: `styles.css` (`.start-list-badge` block + `.load-csv` block + roster section; new rules after them)
- Modify: `app.js` (event wiring near line 834–858)
- Test: `test/start-screen.test.js`

**Interfaces:**
- Produces: `<p class="start-engine-chip">…` (static text "Bracket Engine v2.4"); `<span id="shuffle-state" class="shuffle-pill">` whose text is set by `updateShufflePill()`; `id="randomize-btn"` button; `<footer class="roster-foot">` containing the relocated `id="active-list-name"` span and the relocated `.load-csv` label wrapping `id="file-input"`.
- Consumes: existing `#shuffle` checkbox handler contract from `updateSourceLabel`; existing `id="file-input"` change listener (keep untouched — only the HTML element moves).

- [ ] **Step 1: Write the failing test**

In `test/start-screen.test.js`, add:

```js
test('the hero trades the list badge for the engine chip, and the roster owns the CSV footer', () => {
  assert.match(html, /<p class="start-engine-chip">Bracket Engine v2\.4<\/p>/);
  assert.match(html, /<h1 class="wordmark">Anime OP\/ED <span class="wordmark-accent">Ranker<\/span><\/h1>/); // unchanged guard

  const roster = html.slice(html.indexOf('class="roster-card"'), html.indexOf('</section>', html.indexOf('class="roster-card"')));
  assert.ok(roster.includes('id="active-list-name"'), 'the active list name lives in the roster footer now');
  assert.ok(roster.includes('class="load-csv'), 'the CSV input moved with it');
  assert.ok(roster.includes('id="randomize-btn"'));

  const hero = html.slice(html.indexOf('class="start-hero"'), html.indexOf('class="start-grid"'));
  assert.ok(!hero.includes('active-list-badge'), 'the old hero badge is gone');
  assert.ok(!hero.includes('load-csv'), 'the CSV chip left the hero region');
});

test('the shuffle row wears the mockup shape with an honest ENABLED pill', () => {
  assert.match(html, /<strong>Shuffle Seed Order<\/strong>/);
  assert.match(html, /Randomize bracket pairings on launch/);
  assert.match(html, /<span id="shuffle-state" class="shuffle-pill">Disabled<\/span>/);
  const options = html.slice(html.indexOf('class="start-options"'), html.indexOf('class="start-actions"'));
  assert.ok(!options.includes('load-csv'), 'the config strip holds only the shuffle row');

  assert.match(js, /function updateShufflePill\(\)/);
  assert.match(js, /el\('shuffle'\)\.addEventListener\('change', updateShufflePill\)/);
  assert.match(js, /updateShufflePill\(\);/, 'the pill initializes with the checkbox');

  const randomize = js.match(/el\('randomize-btn'\)\.addEventListener\('click'[^;]*\{[\s\S]*?\}\);/)?.[0] ?? '';
  assert.match(randomize, /checked = true/, 'randomize enables the shuffle seed order');
  assert.ok(!randomize.includes('createTournament') && !randomize.includes('persist'), 'randomize only flips the checkbox');
});

test('no new start-screen class name trips cosmetic ad filters', () => {
  const region = html.slice(html.indexOf('<main id="app">'), html.indexOf('<section id="match-screen"'));
  for (const banned of ['share-social', 'share-block', 'social-share', 'sponsor-banner']) {
    assert.ok(!region.includes(banned), `avoid filter-bait class "${banned}"`);
  }
});
```

(If `latest start-screen.test.js` already asserts `!<hero includes load-csv>` elsewhere, reconcile after implementing.)

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/start-screen.test.js`
Expected: FAIL on engine chip, roster footer, shuffle pill.

- [ ] **Step 3: Implement**

1. `index.html` hero: replace the `<p id="active-list-badge" …>…</p>` block with:
```html
<p class="start-engine-chip">Bracket Engine v2.4</p>
```
2. `index.html` lede: replace the `<p class="lede">…</p>` text with:
```
Rank your favorite tracks and videos, one duel at a time. Settle debates through head-to-head bracket showdowns powered by stream voting or pure personal taste.
```
3. `index.html` shuffle row: replace `<strong>Shuffle starting order</strong>` with
```html
<strong>Shuffle Seed Order <span id="shuffle-state" class="shuffle-pill">Disabled</span></strong>
```
   and the sub `<span>Randomize matchups on launch</span>` with `<span>Randomize bracket pairings on launch</span>`.
4. `index.html` options strip: delete the whole `<label class="load-csv">…</label>` block (the `id="file-input"` input inside it relocates in step 5).
5. `index.html` roster card: change `<h2 id="roster-title" …>Current roster</h2>` to `Current Seed Roster`, and append after `<p id="roster-empty" …>…</p>` and `<p id="roster-more" …></p>`:
```html
<footer class="roster-foot">
  <label class="load-csv roster-csv">
    <span id="active-list-name">Starter list</span> · drag CSV or load preset to replace pool
    <input id="file-input" type="file" accept=".csv,text/csv" />
  </label>
  <button id="randomize-btn" type="button">Randomize Now</button>
</footer>
```
   (Keep the original `.load-csv` class name for the CSS contract that `test/audit-fixes.test.js` pins; the `.roster-csv` class restyles it.)
6. `app.js`: below the `start-btn` listener wiring add:
```js
function updateShufflePill() {
  const pill = el('shuffle-state');
  const box = el('shuffle');
  if (!pill || !box) return;
  pill.textContent = box.checked ? 'Enabled' : 'Disabled';
  pill.classList.toggle('is-on', box.checked);
}
el('shuffle').addEventListener('change', updateShufflePill);
el('randomize-btn').addEventListener('click', () => {
  const box = el('shuffle');
  if (!box) return;
  box.checked = true;
  updateShufflePill();
});
updateShufflePill();
```
   (`updateShufflePill` stays a named function in module scope next to the other start-screen helpers — the test matches it)
7. `styles.css`:
   - Replace the removed badge usage: delete the `.start-list-badge` rules and re-point its `::before` dot pattern into a new rule next to them:
```css
.start-engine-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2xs);
  margin: 0;
  padding: var(--space-3xs) var(--space-xs);
  color: var(--color-ink-soft);
  background: var(--color-paper-2);
  border: 1px solid var(--color-rule);
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.start-engine-chip::before {
  content: "";
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--color-team-b);
  box-shadow: 0 0 6px var(--color-team-b);
}
```
   - Add the pill (styles.css, after `.shuffle-copy > span`):
```css
.shuffle-pill {
  display: inline-flex;
  align-items: center;
  margin-inline-start: var(--space-2xs);
  padding: 2px var(--space-3xs);
  color: var(--color-muted);
  background: var(--color-paper-3);
  border: 1px solid var(--color-rule);
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.shuffle-pill.is-on {
  color: var(--color-accent);
  background: var(--color-accent-soft);
  border-color: transparent;
}
```
   - Add the roster footer (styles.css, after `.roster-more` rules):
```css
.roster-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-sm);
  padding-block-start: var(--space-xs);
  border-block-start: 1px solid var(--color-rule);
}
.roster-csv {
  display: inline-flex;
  flex: 1 1 auto;
  align-items: baseline;
  gap: var(--space-3xs);
  min-width: 0;
  min-height: 0;                 /* override the chip's min-height */
  padding: 0;
  color: var(--color-muted);     /* restyle: plain footer text, not a chip */
  background: none;
  border: 0;
  border-radius: 0;
  font-size: var(--text-xs);
  font-weight: 500;
  text-align: start;
  white-space: normal;
  cursor: pointer;
}
.roster-csv > span { color: var(--color-ink-soft); font-weight: 600; }
.roster-csv:focus-within { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.roster-csv input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  overflow: hidden;
}
#randomize-btn {
  min-height: 0;
  flex: 0 0 auto;
  padding: 0;
  color: var(--color-accent);
  background: none;
  border: 0;
  border-radius: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
#randomize-btn:hover { color: var(--color-accent-strong); text-decoration: underline; text-underline-offset: 3px; }
```
   (Note: `#randomize-btn` is an inline-text-style button on purpose — matching the mockup's right-aligned coral text link.)

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/start-screen.test.js test/audit-fixes.test.js`
Expected: PASS both files.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app.js test/start-screen.test.js
git commit -m "Restyle the seed row and move CSV loading into the roster footer per the mockup"
```

---

### Task 3: Roster card chrome — seed pills, honest meta, rank tiles

**Files:**
- Modify: `app.js` (`renderRoster`, lines 198–223)
- Modify: `styles.css` (roster section, lines ~830–907)
- Modify: `index.html` — none (title was already changed in Task 2)
- Test: `test/start-screen.test.js`

**Interfaces:**
- Consumes: existing `roster-row` DOM built by `renderRoster` (rank + name).
- Produces: every row gains `<span class="roster-seed" aria-hidden="true">Seed #N</span>` appended last; `el('roster-meta').textContent` becomes `No seeds` when empty, else `Round of ${n}`.

- [ ] **Step 1: Write the failing test**

In `test/start-screen.test.js`, add:

```js
test('roster rows wear the seed-pill chrome and the meta counts the pool, honestly', () => {
  const render = js.match(/function renderRoster\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(render, /roster-seed/, 'each row carries its seed pill');
  assert.match(render, /`Seed #\$\{index \+ 1\}`/);
  assert.match(render, /setAttribute\('aria-hidden', 'true'\)/, 'the pill decorates the rank that screen readers already read');
  assert.match(render, /Round of \$\{n\}/, 'the meta mirrors the mockup copy');
  assert.match(render, /No seeds/, 'an empty pool does not read "Round of 0"');

  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const block = css.match(/\.roster-seed\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(block, /margin-inline-start:\s*auto/, 'the pill hugs the row edge');
  assert.match(block, /var\(--color-team-b\)/, 'the pill is Team-B cyan like the mockup');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/start-screen.test.js`
Expected: FAIL — no `roster-seed`, meta still `N entries`.

- [ ] **Step 3: Implement**

1. `app.js` `renderRoster`: inside the row builder, after `title`, append:
```js
const seed = document.createElement('span');
seed.className = 'roster-seed';
seed.setAttribute('aria-hidden', 'true');
seed.textContent = `Seed #${index + 1}`;
row.append(rank, title, seed);
```
   and replace the meta line `el('roster-meta').textContent = …` with:
```js
el('roster-meta').textContent = n === 0 ? 'No seeds' : `Round of ${n}`;
```
2. `styles.css`: add after `.roster-name`:
```css
.roster-seed {
  flex: 0 0 auto;
  margin-inline-start: auto;
  color: var(--color-team-b);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
```
   and restyle `.roster-rank` (replace its `background`/`color` lines): `color: var(--color-accent-ink); background: var(--color-accent);`

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/start-screen.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app.js styles.css test/start-screen.test.js
git commit -m "Dress the roster rows with seed pills and an honest pool meta"
```

---

### Task 4: Twitch card copy and Side-color command chips

**Files:**
- Modify: `index.html` (twitch card, lines ~190–207)
- Modify: `styles.css` (twitch section, lines ~705–826)
- Test: `test/start-screen.test.js`

**Interfaces:**
- Produces: static `.twitch-cmd--a` / `.twitch-cmd--b` `<code>` classes; placeholder copy `your_twitch_channel`. The `.twitch-lede` block is deleted; its accessibility/status contract (`.twitch-status`, `setChatStatus`) is untouched.

- [ ] **Step 1: Write the failing test**

In `test/start-screen.test.js`, add:

```js
test('the Twitch card matches the mockup: no lede, side-colored commands, channel placeholder', () => {
  const card = html.slice(html.indexOf('class="twitch-card"'), html.indexOf('class="roster-card"'));
  assert.ok(!card.includes('twitch-lede'), 'the standalone lede is gone');
  assert.match(card, /<code class="twitch-cmd twitch-cmd--a">!1<\/code>/);
  assert.match(card, /<code class="twitch-cmd twitch-cmd--b">!2<\/code>/);
  assert.match(card, /Side A \(Coral\) or <code[\s\S]*Side B \(Cyan\)\./);
  assert.match(card, /The tally shows on your streamer HUD/);
  assert.match(card, /placeholder="your_twitch_channel"/);
});
```

Also keep the existing `.twitch-help` assertions valid: **do not** delete the `.twitch-help` CSS block.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/start-screen.test.js`
Expected: FAIL — card still has the lede and old copy.

- [ ] **Step 3: Implement**

1. `index.html`: delete `<p class="twitch-lede">…</p>`. Replace the `.twitch-help` contents with:
```html
<div class="twitch-help">
  <p>Chat votes in real time by typing <code class="twitch-cmd twitch-cmd--a">!1</code> for Side A (Coral) or <code class="twitch-cmd twitch-cmd--b">!2</code> for Side B (Cyan).</p>
  <p>The tally shows on your streamer HUD. You always retain final say to lock in each pick.</p>
</div>
```
2. `index.html`: channel input placeholder becomes `your_twitch_channel`.
3. `styles.css`: delete the `.twitch-lede` rule; add after the `.twitch-help code` rule:
```css
.twitch-cmd--a { color: var(--color-team-a); }
.twitch-cmd--b { color: var(--color-team-b); }
```
   and add `text-transform: uppercase;` + `letter-spacing: 0.1em;` to `.twitch-status` so the resting pill reads "NOT CONNECTED" like the mockup.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/start-screen.test.js test/twitch.test.js`
Expected: PASS both.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css test/start-screen.test.js
git commit -m "Word the Twitch card like the mockup with side-colored vote commands"
```

---

### Task 5: Metrics — Contenders / Single Elim / Est. Duels

**Files:**
- Modify: `index.html` (metrics block, lines ~172–185)
- Modify: `app.js` (`updateSourceLabel`, lines ~179–194)
- Modify: `tokens.css` (add violet pair to both themes)
- Modify: `styles.css` (`.start-stat-value--alt`, lines ~704)
- Test: `test/start-screen.test.js`

**Interfaces:**
- Consumes: none new.
- Produces: stat ids after this task — keep `id="stat-entries"`; **rename** `id="stat-rounds"` → `id="stat-duels"`; the stats markup becomes:
```html
<div class="start-metrics">
  <div class="start-stat">
    <span class="start-stat-label">Entries</span>
    <strong id="stat-entries" class="start-stat-value">0 Contenders</strong>
  </div>
  <div class="start-stat">
    <span class="start-stat-label">Format</span>
    <strong class="start-stat-value start-stat-value--b">Single Elim</strong>
  </div>
  <div class="start-stat">
    <span class="start-stat-label">Est. Duels</span>
    <strong id="stat-duels" class="start-stat-value start-stat-value--alt">0 Matches</strong>
  </div>
</div>
```
  and `updateSourceLabel` writes: entries `${n} ${n === 1 ? 'Contender' : 'Contenders'}`; duels `${n - 1} Matches` when `n > 1`, else `0 Matches` (single-elim total duels = n − 1; replaces the old `Math.ceil(Math.log2(n))` "rounds" figure — the tournament's own round ladder on the duel screen is untouched).

- [ ] **Step 1: Write the failing test**

Update `test/start-screen.test.js`'s existing `'metrics and roster are driven by the active list'` and add:

```js
test('the metric row speaks Contenders / Single Elim / Est. Duels', () => {
  assert.match(html, /id="stat-duels"/);
  assert.match(html, /id="stat-entries"/);
  assert.ok(!html.includes('id="stat-rounds"'), 'the old rounds id is gone');
  assert.match(html, /Est\. Duels/);
  assert.match(html, /<strong class="start-stat-value start-stat-value--b">Single Elim<\/strong>/);

  const label = js.match(/function updateSourceLabel\(\)[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(label, /Contenders/, 'entries speak contender-speak');
  assert.match(label, /n === 1 \? 'Contender' : 'Contenders'/, 'singular is honest');
  assert.match(label, /n - 1/, 'est. duels are n minus one for single elim');
  assert.ok(!label.includes('Math.ceil(Math.log2('), 'the duel count is not the round count');
  assert.match(label, /el\('stat-duels'\)/);

  const tokens = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(tokens, /--color-violet:\s*#/, 'dark theme owns the violet accent');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css.replace(/\/\*[\s\S]*?\*\//g, ''), /--color-violet/, 'violet is consumed via var(), never a raw hex in styles');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/start-screen.test.js`
Expected: FAIL — stat-duels missing, label unchanged, tokens lack violet.

- [ ] **Step 3: Implement**

1. `index.html`: apply the metrics markup from the Interfaces block (labels `Entries` / `Format` / `Est. Duels` — CSS uppercases them).
2. `app.js` `updateSourceLabel`: replace the `rounds` lines with:
```js
const entries = el('stat-entries');
if (entries) entries.textContent = `${n} ${n === 1 ? 'Contender' : 'Contenders'}`;
const duels = el('stat-duels');
if (duels) duels.textContent = n > 1 ? `${n - 1} Matches` : '0 Matches';
```
3. `tokens.css`: inside the dark `:root` block add `--color-violet: #b18cff;`; inside the light `[data-theme='light']` block add `--color-violet: #6d3bd4;`.
4. `styles.css`: `.start-stat-value--alt { color: var(--color-violet); … }` (drop the old `--color-ink` color line).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/start-screen.test.js test/theme.test.js`
Expected: PASS both.

- [ ] **Step 5: Commit**

```bash
git add index.html app.js tokens.css styles.css test/start-screen.test.js
git commit -m "Pitch the stat row as Contenders, Single Elim, Est. Duels per the mockup"
```

---

### Task 6: Steps strip, CTA gradient, sweep

**Files:**
- Modify: `index.html` (steps block, lines ~223–245)
- Modify: `styles.css` (`.start-main-btn`, `.start-step-kicker--alt` and step section ~lines 407–439)
- Test: `test/start-screen.test.js`

**Interfaces:**
- Produces: static step kickers with inline icons; no JS changes.

- [ ] **Step 1: Write the failing test**

In `test/start-screen.test.js`, add:

```js
test('the steps strip is renamed and tinted per the mockup, and the CTA glows', () => {
  const steps = html.slice(html.indexOf('class="start-steps"'), html.indexOf('class="site-footer"'));
  assert.match(steps, /01\. Load Playlist/);
  assert.match(steps, /02\. Duel Arena/);
  assert.match(steps, /03\. Standings &amp; Crown/);
  assert.match(steps, /<svg/, 'each kicker carries its glyph');

  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const btn = css.match(/\.start-main-btn\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(btn, /linear-gradient\(/, 'the CTA carries the mockup gradient');
  assert.match(css, /--color-violet/, 'duel-arena steps stay in the token palette or later tasks tint them');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/start-screen.test.js`
Expected: FAIL — old step titles.

- [ ] **Step 3: Implement**

1. `index.html` steps — copy the mockup verbatim for titles, body copy stays truthful:
```html
<li class="start-step">
  <p class="start-step-kicker">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="13" height="13" rx="2"/><path d="M16 8H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-2"/></svg>
    01. Load Playlist
  </p>
  <p class="start-step-body">
    Upload your favorite tournament CSV or paste any YouTube music playlist with openings, endings, and soundtrack picks.
  </p>
</li>
<li class="start-step">
  <p class="start-step-kicker start-step-kicker--b">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3 3 6l7 7-4 4 6 6 3-3-4-4 7-7a2 2 0 0 1-2-2"/><path d="M18 3 21 6l-9 9"/></svg>
    02. Duel Arena
  </p>
  <p class="start-step-body">
    Synchronized videos play side-by-side. Vote with the left/right keys or tally Twitch chat commands.
  </p>
</li>
<li class="start-step">
  <p class="start-step-kicker start-step-kicker--alt">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a8 8 0 0 0 12 0V4a15 15 0 0 1-12 0z"/><path d="M12 15v3"/><path d="M8 21h8"/><path d="M2 7v2a4 4 0 0 0 4 4"/><path d="M22 7v2a4 4 0 0 1-4 4"/></svg>
    03. Standings &amp; Crown
  </p>
  <p class="start-step-body">
    Copy the final ranking, download a CSV, or share the whole list as one code.
  </p>
</li>
```
2. `styles.css`: `.start-step-kicker svg { width: 0.85rem; height: 0.85rem; … }` inline-flex align; change `.start-step-kicker--alt` color to `var(--color-violet)`; restyle `.start-main-btn` background:
```css
background: linear-gradient(90deg, var(--color-accent), var(--color-accent-strong));
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/start-screen.test.js`
Expected: PASS.

- [ ] **Step 5: Full suite + commit**

Run: `node --test`
Expected: all PASS (step titles, IDs and copy referenced by other tests unchanged elsewhere).
Commit:

```bash
git add index.html styles.css test/start-screen.test.js docs/superpowers/plans/2026-11-03-homepage-screenshot-fidelity.md
git commit -m "Land the mockup steps strip and the glowing start CTA"
```

Finally: launch `python -m http.server 8000`, open `http://localhost:8000`, screenshot against the mockup, fix any eyeball-level spacing drift inline (eyeball values are the builder's call per the spec), commit any fix with `-m "Polish homepage fidelity details against the mockup"`.
