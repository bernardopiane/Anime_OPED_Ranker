import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('list edits stamp updatedAt at the choke point', () => {
  const apply = js.match(/function applyListEdit\(before, after\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(apply, /after !== before/, 'identity check keeps no-op edits from re-stamping');
  assert.match(apply, /updatedAt:\s*Date\.now\(\)/);
  // the three creation paths stamp fresh records
  assert.match(js, /duplicateList\(id\)\s*\{[\s\S]{0,400}?updatedAt:\s*Date\.now\(\)/);
  assert.match(js, /importShareCode\(\)\s*\{[\s\S]{0,900}?updatedAt:\s*Date\.now\(\)/);
  assert.match(js, /el\('new-list-btn'\)\.addEventListener\('click'[\s\S]{0,300}?updatedAt:\s*Date\.now\(\)/);
  assert.match(js, /function createAndActivate\(items, name\)\s*\{[\s\S]{0,300}?updatedAt:\s*Date\.now\(\)/, 'file/playlist imports stamp too');
});

test('the lists screen is the collection manager', () => {
  assert.match(html, /<div class="lists-head-row">/);
  assert.match(html, /id="lists-back-btn"[\s\S]{0,120}Back to Arena/);
  assert.match(html, /<span class="lists-crumb-label">\/ Collection Manager<\/span>/);
  assert.match(html, /<section class="lists-hero"/);
  assert.match(html, /id="library-stats"/);
  assert.match(html, /id="library-search" type="search"/);
  assert.match(html, /<option value="recent">Recently edited<\/option>/);
  assert.match(html, /<option value="name">Name \(A to Z\)<\/option>/);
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

test('the playlist tool is a three-step card with a footer', () => {
  const tool = html.slice(html.indexOf('<details id="playlist-tool"'), html.indexOf('</details>'));
  assert.ok(tool.length > 0);
  const steps = ['playlist-step-1', 'playlist-step-2', 'playlist-step-3'];
  for (const step of steps) {
    assert.ok(tool.includes(`class="playlist-step ${step}"`), `${step} exists`);
  }
  assert.match(tool, /Drag to Bookmarks Bar/, 'step 1 leads with the drag affordance');
  assert.match(tool, /Copy Code/, 'copy is its own step-1 action');
  assert.match(tool, /Go to YouTube/, 'step 2 opens the playlist');
  assert.match(tool, /send you back|sends you back|right back/i, 'step 3 describes the real auto-return');
  assert.match(tool, /id="playlist-foot"/, 'the footer row exists');
  assert.match(tool, /<a id="playlist-bookmarklet"/, 'the bookmarklet stays a draggable link');
});

test('step 2 warns the playlist must be fully scrolled before the bookmarklet runs', () => {
  const tool = html.slice(html.indexOf('<details id="playlist-tool"'), html.indexOf('</details>'));
  const step2 = tool.slice(tool.indexOf('class="playlist-step playlist-step-2"'), tool.indexOf('class="playlist-step playlist-step-3"'));
  assert.match(step2, /Scroll down until the playlist is fully loaded/i,
    'step 2 carries the scroll demand before the trip');
  assert.match(step2, /YouTube only loads videos while you scroll/i,
    'the panel explains the YouTube limitation');
});

test('the step cards bottom-align their actions on one rhythm', () => {
  const step = css.match(/\.playlist-step\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(step, /gap:\s*var\(--space-xs\)/, 'steps breathe beyond the hairline gap');
  const steps = css.match(/\.playlist-steps\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(steps, /gap:\s*var\(--space-md\)/, 'the three cards separate by a full unit');
  assert.match(css, /\.playlist-step > \.playlist-drag-btn,\s*\n\.playlist-step > \.playlist-field,\s*\n\.playlist-step > \.playlist-step-info\s*\{[^}]*margin-top:\s*auto/,
    'every step tail rides the bottom edge so the actions align across cards');
});

test('the lists hero carries the mockup voice', () => {
  assert.match(html, /<h1>Lists &amp; video pools<\/h1>/);
  assert.match(html, /Manage, seed, and share your custom and imported video playlists for ranked tournament duels\./);
});

test('the header actions carry glyphs from the mockup', () => {
  const headRow = html.slice(html.indexOf('<div class="lists-head-row">'), html.indexOf('<div class="lists-head-row">') + 1100);
  assert.match(headRow, /<path d="M12 3v14"[\s\S]{0,300}?Import code/, 'Import carries its download glyph');
  assert.match(headRow, /<path d="M12 5v14M5 12h14"[\s\S]{0,300}?New list/, 'New list carries its plus glyph');
});

test('the card primaries carry glyphs from the mockup', () => {
  const card = js.match(/function libraryCard\(entry\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(card.includes('CARD_ICON_RESUME'), 'Resume duels carries a play glyph');
  assert.ok(card.includes('CARD_ICON_USE'), 'Use carries its flag glyph');
});

test('glyph buttons keep their has-glyph class at runtime', () => {
  const fn = js.match(/function uiButton\([\s\S]*?\n\}/)?.[0] ?? '';
  const setClass = fn.indexOf('btn.className = className;');
  const addGlyph = fn.indexOf("btn.classList.add('has-glyph')");
  assert.ok(setClass !== -1 && addGlyph !== -1 && setClass < addGlyph,
    'the static class is assigned before has-glyph joins it');
  const headRow = html.slice(html.indexOf('<div class="lists-head-row">'), html.indexOf('<div class="lists-head-row">') + 1100);
  assert.match(headRow, /id="import-list-btn"[^>]*class="has-glyph"/, 'Import code stays flexed');
  assert.match(headRow, /id="new-list-btn"[^>]*class="primary has-glyph"/, 'New list stays flexed');
});

test('renderLibrary filters, sorts, and fills the hero', () => {
  assert.match(js, /^let libraryQuery = '';/m);
  assert.match(js, /^let librarySort = 'recent';/m);
  const render = js.match(/function renderLibrary\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(render.length > 0);
  assert.match(render, /orderLibrary\(/);
  assert.match(render, /el\('library-stats'\)/);
  assert.match(render, /el\('library-empty'\)/);
  const card = js.match(/function libraryCard\(entry\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(card.length > 0);
  assert.match(card, /state\.items\.length > 0/, 'the duel action is disabled for an empty active list');
  assert.match(card, /formatEditedAgo\(entry\.updatedAt/, 'the meta row uses the real relative time');
  assert.match(js, /btn\.setAttribute\('aria-label', ariaLabel\)/, 'the button helper labels assertively');
  for (const text of ['Active in tournament', 'Not active', 'Starter', 'Share list ', 'icon-btn--danger']) {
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

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const tokens = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');

test('the collection manager styles carry the obsidian system', () => {
  assert.match(css, /\.lists-hero\s*\{[^}]*background:\s*var\(--color-paper-2\)/);
  assert.match(css, /\.lists-hero-stats\s*strong\s*\{/, 'stat numbers get their own emphasis');
  assert.match(css, /\.badge--active\s*\{[^}]*var\(--color-accent\)/, 'the active chip is coral');
  assert.match(css, /\.library-list\s*\{[^}]*display:\s*grid/m, 'the cards render as a grid');
  assert.match(css, /\.list-card\.is-active\s*\{[^}]*var\(--color-accent\)/, 'the active card carries the coral rail');
  assert.match(css, /\.icon-btn\s*\{[^}]*min-height:\s*2\.75rem/, 'icon buttons are 44px tap targets');
  assert.match(css, /\.icon-btn\s*\{[^}]*min-width:\s*2\.75rem/, 'icon buttons are 44px tap targets');
  assert.match(css, /\.icon-btn--danger[^}]*var\(--color-danger\)/, 'the delete button owns the danger colour');
});

test('the editor toolbar keeps its row layout after the toolbar refactor', () => {
  assert.match(css, /\.lists-toolbar\s*\{[^}]*display:\s*flex/, 'the editor wrapper still gets the flex row');
  const mq = css.slice(css.indexOf('max-width: 35em'), css.indexOf('max-width: 35em') + 900);
  assert.match(mq, /\.lists-toolbar\s*\{[^}]*align-items:\s*stretch/, 'narrow screens stretch the editor toolbar');
});

test('the top bar styles carry the obsidian system', () => {
  assert.match(css, /\.topbar\s*\{[^}]*position:\s*sticky/, 'the bar sticks to the top');
  assert.match(css, /\.topbar\s*\{[^}]*background:\s*var\(--color-paper-2\)/);
  assert.match(css, /\.topbar-chip\.is-live/, 'live state has its own dim/lit styling');
  const mq = css.slice(css.indexOf('max-width: 35em'), css.indexOf('max-width: 35em') + 1400);
  assert.match(mq, /\.topbar-sub\s*\{[^}]*display:\s*none/, 'the subtitle drops out on narrow screens');
});

test('the playlist tool renders as the three-step card', () => {
  assert.match(css, /\.playlist-steps\s*\{[^}]*display:\s*grid/, 'the steps form a grid');
  const stepsBlock = css.match(/\.playlist-steps\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(stepsBlock, /grid-template-columns:\s*repeat\(3/, 'three equal columns');
  const mq = css.slice(css.indexOf('max-width: 35em'), css.indexOf('max-width: 35em') + 1400);
  assert.match(mq, /\.playlist-steps\s*\{[^}]*grid-template-columns:\s*1fr/, 'columns collapse on narrow screens');
  assert.match(css, /\.playlist-drag-btn[^}]*var\(--color-accent\)/, 'the drag link is the coral affordance');
  assert.match(css, /\.playlist-foot\s*\{[^}]*display:\s*flex/, 'the footer is a split row');
  assert.match(css, /\.playlist-tool-chip/, 'the tool chip is styled');
});

test('the hero title is uppercase like the mockup', () => {
  assert.match(css, /\.lists-hero h1\s*\{[^}]*text-transform:\s*upper/, 'the h1 sets in caps');
});

test('the app shares one wide-display shell ladder across screens', () => {
  assert.match(tokens, /--shell-md:\s*76rem/, 'tokens.css owns the compact shell');
  assert.match(tokens, /--shell-lg:\s*88rem/, 'tokens.css owns the full shell');
  assert.match(css, /#start-screen\s*\{[^}]*max-width:\s*var\(--shell-lg\)/, 'start rides the full shell');
  assert.match(css, /#results-screen\s*\{[^}]*max-width:\s*var\(--shell-md\)/, 'results ride the compact shell');
  const wideStart = css.indexOf('App-wide shell tiers');
  assert.ok(wideStart !== -1, 'the shared tier section exists');
  const wide = css.slice(wideStart);
  const tier1 = wide.match(/@media \(min-width: 64em\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  const tier2 = wide.match(/@media \(min-width: 90em\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(tier1.length > 0 && tier2.length > 0, 'both tiers are media blocks');
  assert.match(tier1, /#lists-screen\s*\{[^}]*max-width:\s*var\(--shell-md\)/, 'desktop tier matches the results-screen width');
  assert.match(tier2, /#lists-screen\s*\{[^}]*max-width:\s*var\(--shell-lg\)/, 'the widest tier matches the start-screen width');
  assert.match(tier2, /#results-screen\s*\{[^}]*max-width:\s*var\(--shell-lg\)/, 'results scale up on the widest tier too');
  assert.match(tier1, /\.lists-hero\s*\{[^}]*padding-inline:\s*var\(--space-xl\)/, 'the hero earns more air on wide displays');
  assert.match(tier2, /\.lists-hero h1\s*\{[^}]*font-size:\s*calc\(/, 'the hero headline scales up from its token');
});

test('the library sort select wears the authored field chrome with a site-glyph chevron', () => {
  assert.match(css, /^\.field input,\s*\n\.field select,\s*\n\.field textarea\s*\{/m, 'selects share the field chrome');
  assert.match(css, /\.field input:enabled:hover,\s*\n\.field select:enabled:hover/, 'the hover state reaches the select');

  const bespoke = css.match(/\.field select\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(bespoke, /appearance:\s*none/, 'the native UA metal is switched off');
  assert.match(bespoke, /cursor:\s*pointer/, 'the control invites interaction');
  assert.match(bespoke, /padding-right/, 'the chevron reserves its own room');

  const sortStart = html.indexOf('<select id="library-sort"');
  const sortBlock = html.slice(sortStart, html.indexOf('</label>', sortStart));
  assert.match(sortBlock, /<svg[^>]*class="field-chevron"/, 'the chevron ships with the markup');
  assert.match(sortBlock, /aria-hidden="true"/, 'the chevron stays decorative');
  assert.match(sortBlock, /stroke="currentColor"/, 'the glyph takes tone from the theme like every other icon');

  assert.match(css, /\.lists-filter-sort\s*\{[^}]*position:\s*relative/, 'the label anchors the chevron');
  const glyph = css.match(/\.lists-filter-sort \.field-chevron\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(glyph, /pointer-events:\s*none/, 'the glyph never eats clicks');
  assert.match(glyph, /color:\s*var\(--color-muted\)/, 'the chevron tokenizes its tone');
});
