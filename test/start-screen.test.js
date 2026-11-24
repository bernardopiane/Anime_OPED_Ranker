import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
}

test('start screen groups hero, setup card, and streamer tools', () => {
  assert.match(html, /<header class="start-hero">/, 'the wordmark sits in its own hero block');
  assert.match(html, /<div class="start-hero-copy">/);
  assert.match(html, /<aside class="privacy-card">/, 'the privacy promise is a card');
  assert.match(html, /<div class="start-grid">/, 'the setup grid owns the two columns');
  assert.match(html, /<div class="start-options">/, 'the run options share a config strip');

  const grid = html.slice(html.indexOf('class="start-grid"'), html.indexOf('class="start-steps"'));
  assert.ok(grid.includes('class="start-main"'));
  assert.ok(grid.includes('class="start-side"'));
  assert.ok(
    !grid.includes('playlist-tool'),
    'the playlist tool moved to the Lists screen',
  );
  assert.ok(
    grid.indexOf('twitch-card') < grid.indexOf('roster-card'),
    'the Twitch card sits above the roster in the side column',
  );
  assert.match(html, /<section class="start-steps"/, 'the how-it-works strip follows the grid');
  assert.ok(!html.includes('class="meta"'), 'the privacy card replaces the old meta line');
});

test('the start card is the primary surface', () => {
  const card = rule('.start-card');
  assert.match(card, /background:\s*var\(--color-paper-2\)/);
  assert.match(card, /position:\s*relative/);

  assert.match(
    css,
    /\.start-card::before\s*\{[^}]*linear-gradient\(90deg,\s*var\(--color-accent\),[^;]*var\(--color-team-b\)/,
    'the rail runs accent to team B',
  );
  assert.match(
    css,
    /\.twitch-card::before\s*\{[^}]*linear-gradient\(90deg,\s*var\(--color-accent\),[^;]*var\(--color-team-b\)/,
    'the Twitch card shares the gradient rail',
  );

  const options = rule('.start-options');
  assert.match(options, /flex-wrap:\s*wrap/, 'the config strip wraps on narrow screens');
  assert.match(options, /border:\s*1px solid var\(--color-rule\)/);
});

test('the primary call to action is a hero button with a working Enter hint', () => {
  const block = css.match(/^\.start-main-btn\s*\{([^}]*)\}/m)?.[1] ?? '';
  assert.match(block, /min-height:\s*56px/);
  assert.match(block, /width:\s*100%/);
  assert.match(block, /font-size:\s*var\(--text-md\)/);
  assert.match(
    css,
    /@media \(min-width: 64em\) \{[\s\S]*?\.start-main-btn \{ min-height: 72px; \}/,
    'the primary grows into the mock’s hero scale on desktop',
  );
  assert.match(html, /<kbd class="keycap" aria-hidden="true">Enter<\/kbd>/);

  assert.match(js, /start-screen'\)\.classList\.contains\('hidden'\)/, 'the shortcut is start-only');
  assert.match(js, /e\.key !== 'Enter'/, 'only Enter triggers it');
  assert.match(
    js,
    /closest\('input, textarea, select, button, a, summary, \[contenteditable="true"\]'\)/,
    'typing and other controls are left alone',
  );
  assert.match(js, /el\('start-btn'\)\.click\(\)/, 'the shortcut runs the real Start action');
});

test('the resume primary keeps its shared chrome', () => {
  assert.match(html, /<span id="resume-label" class="start-main-label">Resume<\/span>/);
  assert.match(js, /if \(label\) label\.textContent = `Resume: Round \$\{round\} of \$\{totalRounds\}`/);
  assert.ok(
    !/resumeBtn\.textContent\s*=/.test(js),
    'writing the resume text must not wipe the play tile',
  );
  assert.match(
    css,
    /@media \(max-width: 30rem\)[\s\S]*?\.start-main-icon,\s*\.keycap \{ display: none; \}/,
    'the tile and keycap drop on very narrow screens',
  );
});

test('the wordmark sets on one line once the hero splits', () => {
  assert.match(
    html,
    /<h1 class="wordmark">Anime OP\/ED <span class="wordmark-accent">Ranker<\/span><\/h1>/,
  );
  assert.match(
    css,
    /@media \(min-width: 75em\)[\s\S]*?\.start-hero-copy \{[\s\S]*?container-type: inline-size/,
    'the copy column measures itself',
  );
  assert.match(
    css,
    /@media \(min-width: 75em\)[\s\S]*?\.wordmark \{ font-size: clamp\(3rem, 8\.6cqw, 5\.25rem\); \}/,
    'the wordmark scales with its column instead of wrapping',
  );
});

test('reset is de-emphasised but stays reachable', () => {
  const block = rule('button.subtle');
  assert.match(block, /color:\s*var\(--color-muted\)/);
  assert.match(block, /border-color:\s*var\(--color-rule\)/);

  const secondary = html.slice(html.indexOf('class="start-secondary"'), html.indexOf('class="start-metrics"'));
  assert.ok(secondary.includes('id="lists-btn"'), 'Lists is the first chip');
  assert.ok(secondary.includes('id="reset-btn"'), 'Reset shares the row');
  assert.ok(
    secondary.indexOf('id="lists-btn"') < secondary.indexOf('id="reset-btn"'),
    'Reset sits after Lists so it never reads as the primary',
  );
});

test('the start status pill reflects its state', () => {
  const pill = rule('#status');
  assert.match(pill, /border-radius:\s*var\(--radius-pill\)/);
  assert.match(css, /#status\.is-error::before\s*\{[^}]*background:\s*var\(--color-danger\)/);
  assert.match(html, /<p id="status" role="status" aria-live="polite">/);

  assert.match(js, /function setStartStatus\(/, 'one helper owns both text and state');
  assert.match(js, /classList\.toggle\('is-error',\s*Boolean\(isError\)\)/);
  assert.match(js, /setStartStatus\([^)]*true\)/, 'failures are marked as errors');
  assert.match(js, /if \(starterError\) \{\s*setStartStatus\(/, 'a failed starter load survives init');

  const label = js.match(/function updateSourceLabel\(\)[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(label, /setStartStatus\(/, 'the ready state goes through the helper');
  assert.ok(!/el\('status'\)\.textContent/.test(label), 'the ready state clears the error class');
});

test('metrics and roster are driven by the active list', () => {
  assert.match(html, /id="stat-entries"/);
  assert.match(html, /id="stat-duels"/);
  assert.match(html, /id="active-list-name"/);
  assert.match(html, /id="roster-list"/);
  assert.match(html, /id="roster-empty"/);
  assert.match(html, /id="roster-more"/);

  const label = js.match(/function updateSourceLabel\(\)[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(label, /el\('active-list-name'\)/, 'the badge names the active list');
  assert.match(label, /el\('stat-entries'\)/, 'entries come from the real items');
  assert.match(label, /renderRoster\(\)/);

  assert.match(js, /const ROSTER_LIMIT = 5/);
  assert.match(js, /function renderRoster\(\)/);
  assert.match(js, /title\.textContent = item\.title/, 'titles are inserted as text');
  assert.match(js, /n > ROSTER_LIMIT \? `\+\$\{n - ROSTER_LIMIT\} more in Lists\.`/, 'the overflow is named');
});

test('the hero trades the list badge for the engine chip, and the roster owns the CSV footer', () => {
  assert.match(html, /<p class="start-engine-chip">Merge duels · full ranking<\/p>/);
  assert.match(html, /<h1 class="wordmark">Anime OP\/ED <span class="wordmark-accent">Ranker<\/span><\/h1>/);

  const roster = html.slice(html.indexOf('class="roster-card"'), html.indexOf('</section>', html.indexOf('class="roster-card"')));
  assert.ok(roster.includes('id="active-list-name"'), 'the active list name lives in the roster footer now');
  assert.ok(roster.includes('class="load-csv'), 'the CSV input moved with it');
  assert.ok(roster.includes('id="randomize-btn"'));

  const hero = html.slice(html.indexOf('class="start-hero"'), html.indexOf('class="start-grid"'));
  assert.ok(!hero.includes('active-list-badge'), 'the old hero badge is gone');
  assert.ok(!hero.includes('load-csv'), 'the CSV chip left the hero region');
});

test('the shuffle row wears the mockup shape with an honest ENABLED pill', () => {
  assert.match(html, /<strong>Shuffle Seed Order <span id="shuffle-state" class="shuffle-pill">Disabled<\/span><\/strong>/);
  assert.match(html, /Randomize the starting order each time a tournament begins/);
  assert.match(html, /<span id="shuffle-state" class="shuffle-pill">Disabled<\/span>/);
  const options = html.slice(html.indexOf('class="start-options"'), html.indexOf('class="start-actions"'));
  assert.ok(!options.includes('load-csv'), 'the config strip holds only the shuffle row');

  assert.match(js, /function updateShufflePill\(\)/);
  assert.match(js, /el\('shuffle'\)\.addEventListener\('change', updateShufflePill\)/);
  assert.match(js, /updateShufflePill\(\);/, 'the pill initializes with the checkbox');

  const randomize = js.match(/el\('randomize-btn'\)\.addEventListener\('click'[^;]*\{[\s\S]*?\}\);/)?.[0] ?? '';
  assert.match(randomize, /checked = true/, 'randomize enables the shuffle seed order');
  assert.match(randomize, /setStartStatus\(/, 'the click confirms itself on the aria-live status pill');
  assert.match(randomize, /Randomized/, 'the confirmation says the seed draw was randomized');
  assert.match(randomize, /reshuffles/, 'the copy stays honest about when the draw lands');
  assert.ok(!randomize.includes('createTournament') && !randomize.includes('persist'), 'randomize only flips the checkbox');
});

test('no new start-screen class name trips cosmetic ad filters', () => {
  const region = html.slice(html.indexOf('<main id="app"'), html.indexOf('<section id="match-screen"'));
  for (const banned of ['share-social', 'share-block', 'social-share', 'sponsor-banner']) {
    assert.ok(!region.includes(banned), `avoid filter-bait class "${banned}"`);
  }
});

test('the metric row speaks Contenders / Merge Duels / Est. Duels', () => {
  assert.match(html, /id="stat-duels"/);
  assert.match(html, /id="stat-entries"/);
  assert.ok(!html.includes('id="stat-rounds"'), 'the old rounds id is gone');
  assert.ok(!html.includes('Single Elim'), 'the app ranks the whole list by merging duels, not a single-elim bracket');
  assert.match(html, /Est\. Duels/);
  assert.match(html, /<strong class="start-stat-value start-stat-value--b">Merge Duels<\/strong>/);

  const label = js.match(/function updateSourceLabel\(\)[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(html, /<span class="start-stat-label">Contenders<\/span>/, 'the label carries the noun');
  assert.match(label, /entries\.textContent = String\(n\)/, 'the value carries the number alone');
  assert.match(label, /duelCeiling\(n\)/, 'the count is the merge sweep ceiling, not n minus one');
  assert.match(label, /n > 1 \? `≤ \$\{duelCeiling\(n\)\}` : '0'/, 'the estimate owns its plus side honestly');
  assert.ok(!label.includes("n - 1"), 'the duel count is not single-elim math');
  assert.match(js, /duelCeiling,?\s*\}| duelCeiling,/, 'the ceiling comes from the real tournament module');

  const tournament = readFileSync(new URL('../src/tournament.js', import.meta.url), 'utf8');
  assert.match(tournament, /export function duelCeiling/, 'the ceiling lives next to the merge sweep it caps');

  const tokens = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(tokens, /--color-violet:\s*#/, 'dark theme owns the violet accent');
  assert.equal((tokens.match(/--color-violet:/g) || []).length, 2, 'the violet accent exists in both themes');
  const filtered = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(filtered, /--color-violet/, 'violet is consumed via var(), never a raw hex in styles');
});

test('the Twitch card matches the mockup: no lede, side-colored commands, channel placeholder', () => {
  const card = html.slice(html.indexOf('class="twitch-card"'), html.indexOf('class="roster-card"'));
  assert.ok(!card.includes('twitch-lede'), 'the standalone lede is gone');
  assert.match(card, /<code class="twitch-cmd twitch-cmd--a">!1<\/code>/);
  assert.match(card, /<code class="twitch-cmd twitch-cmd--b">!2<\/code>/);
  assert.match(card, /!1<\/code> for the left video \(coral\), <code[\s\S]*!2<\/code> for the right \(cyan\)\./);
  assert.match(card, /The tally shows on the duel screen; you always make the final pick\./);
  assert.match(card, /placeholder="your_twitch_channel"/);

  const cmdA = css.match(/^\.twitch-help code\.twitch-cmd--a\s*\{([^}]*)\}/m)?.[1] ?? '';
  const cmdB = css.match(/^\.twitch-help code\.twitch-cmd--b\s*\{([^}]*)\}/m)?.[1] ?? '';
  assert.match(cmdA, /var\(--color-team-a\)/, 'the coral chip outranks the .twitch-help code base color');
  assert.match(cmdB, /var\(--color-team-b\)/, 'the cyan chip outranks the .twitch-help code base color');
});

test('roster rows wear the seed-pill chrome and the meta counts the pool, honestly', () => {
  const render = js.match(/function renderRoster\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(render, /roster-seed/, 'each row carries its seed pill');
  assert.match(render, /`Seed #\$\{index \+ 1\}`/);
  assert.match(render, /setAttribute\('aria-hidden', 'true'\)/, 'the pill decorates the rank that screen readers already read');
  assert.match(render, /n === 0 \? 'No videos' : `\$\{n\} \$\{n === 1 \? 'video' : 'videos'\}`/, 'the meta counts videos, singular or plural');

  const block = css.match(/\.roster-seed\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(block, /margin-inline-start:\s*auto/, 'the pill hugs the row edge');
  assert.match(block, /var\(--color-team-b\)/, 'the pill is Team-B cyan like the mockup');
});

test('the steps strip is renamed and tinted per the mockup, and the CTA glows', () => {
  const steps = html.slice(html.indexOf('class="start-steps"'), html.indexOf('class="site-footer"'));
  assert.match(steps, /01\. Load a list/);
  assert.match(steps, /02\. Duel Arena/);
  assert.match(steps, /03\. Ranking &amp; Crown/);
  assert.match(steps, /<svg/, 'each kicker carries its glyph');

  const btn = css.match(/^\.start-main-btn\s*\{([^}]*)\}/m)?.[1] ?? '';
  assert.match(btn, /min-height:\s*56px/, 'the hero CTA keeps its scale');
  const chrome = css.match(/button\.primary\.start-main-btn\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(chrome, /linear-gradient\(/, 'the CTA gradient outranks the generic primary chrome and actually paints');
  assert.match(css, /--color-violet/, 'duel-arena steps stay in the token palette or later tasks tint them');
});

test('the start card animation only staggers real children', () => {
  const delays = [...css.matchAll(/#start-screen \.start-card > \*:nth-child\((\d+)\)/g)].map((m) =>
    Number(m[1]),
  );
  const card = html.slice(html.indexOf('class="start-card"'), html.indexOf('class="start-side"'));
  const children = ['start-card-head', 'start-options', 'start-actions', 'start-metrics'];
  for (const child of children) {
    assert.ok(card.includes(`class="${child}"`), `the card has a ${child} block`);
  }
  assert.ok(
    Math.max(...delays) <= children.length,
    `delays target children ${delays.join(', ')} but the card only has ${children.length}`,
  );
});

test('the smallest phones order the setup before the side column', () => {
  const block = css.match(/@media\s*\(max-width:\s*30rem\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  assert.match(block, /\.start-hero,\s*\.start-grid\s*\{\s*display:\s*contents/, 'the hero and grid hand their children to the screen flow');
  assert.match(block, /\.start-actions\s*\{\s*order:\s*0/, 'the action leads the card');
  assert.match(block, /\.start-main\s*\{\s*order:\s*2/, 'the setup column follows the pitch');
  assert.match(block, /\.privacy-card\s*\{\s*order:\s*3/, 'the privacy note follows the setup');
});

test('the phone start screen brings the action into the first view', () => {
  const block = css.match(/@media\s*\(max-width:\s*35em\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  assert.match(block, /#start-screen\s*\{[^}]*padding-block-start:\s*var\(--space-lg\)/, 'the phone hero starts closer to the top');
  assert.match(block, /\.start-badges\s*\{\s*display:\s*none/, 'decorative badges drop on phones');
  assert.match(block, /\.lede\s*\{\s*font-size:\s*var\(--text-base\)/, 'the pitch sets smaller on phones');
  assert.match(block, /\.start-actions\s*\{\s*order:\s*1/, 'the action comes before the config strip');
  assert.match(block, /\.start-options\s*\{\s*order:\s*2/, 'shuffle and CSV follow the action');
});
