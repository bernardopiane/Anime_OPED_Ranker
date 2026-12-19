import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const design = readFileSync(new URL('../design.md', import.meta.url), 'utf8');

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
}

function matchBlock(source, opener) {
  const start = source.indexOf(opener);
  if (start < 0) return '';
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  return '';
}

test('duel opens with a real arena status bar', () => {
  assert.match(html, /<header class="arena-head">/);
  assert.match(html, /<div class="arena-bar hidden">/);
  assert.ok(!html.includes('<header class="hud">'), 'the bare HUD was replaced by the arena head');
  assert.match(html, /<h1 class="hud-kicker">Duel<\/h1>/);
  assert.match(html, /class="arena-wordmark">OP\/ED Ranker</);
  assert.match(html, /class="arena-mode">Tournament mode</);
  assert.match(html, /id="arena-lists-btn"/);
  assert.match(html, /id="progress-label"/);
  assert.match(html, /id="round-ladder"/);
  assert.match(html, /id="chat-status"/);
  assert.match(html, /class="chat-legend hidden"/);
  assert.match(html, /id="sentiment-percent-a"/);
  assert.match(html, /id="sentiment-percent-b"/);
  assert.match(html, /class="sentiment-track"[\s\S]{0,120}?role="meter"/);
  assert.match(html, /id="sentiment-fill-a"/);
  assert.match(html, /id="sentiment-fill-b"/);
});

test('the arena header opens the real library screen', () => {
  assert.match(js, /el\('arena-lists-btn'\)\.addEventListener\('click', openLibrary\)/);
});

test('the vote total lives in the sentiment block, not the VS medallion', () => {
  assert.match(html, /class="arena-sentiment hidden"[\s\S]*?id="vs-votes"/);
  assert.match(html, /<span class="vs-medallion" aria-hidden="true">[\s\S]*?class="vs-a">V<[\s\S]*?class="vs-b">S</);
  assert.ok(!/class="vs-badge"[\s\S]{0,120}?vs-votes/.test(html), 'the total is readable outside the decorative medallion');
});

test('the duel shows no invented mock chrome', () => {
  const source = `${html}\n${js}`;
  const forbidden = [
    'ROUND OF 32',
    'BO1',
    'DUEL 07',
    '1080p',
    '60FPS',
    'Sync A/B',
    'Bracket View',
    'Exit Tournament',
    'match-label',
  ];
  for (const text of forbidden) {
    assert.ok(!source.includes(text), `the screen must not invent "${text}"`);
  }
  assert.ok(!/Match \d+ of \d+/.test(source), 'there is no real match count to show');
  assert.ok(!html.includes('4,892'), 'the vote total comes from the real chat tally');
});

test('round label and ladder come from real tournament progress', () => {
  assert.match(js, /el\('progress-label'\)\.textContent = `Round \$\{progress\.round\} of \$\{progress\.totalRounds\}`/);
  assert.match(js, /renderLadder\(progress\.totalRounds, progress\.round\)/);
  assert.match(js, /seg\.classList\.add\('is-now'\)/);
});

test('lane cards carry entry chips, chat hints, and large real titles', () => {
  assert.match(js, /entry\.className = 'entry-chip'/);
  assert.match(js, /entry\.textContent = `Entry \$\{side\.toUpperCase\(\)\}`/);
  assert.match(js, /chatHint\.className = 'panel-chat hidden'/);
  assert.match(js, /chatCmd\.textContent = side === 'a' \? '!1' : '!2'/);
  assert.match(js, /title\.textContent = item\.title/);
  assert.match(rule('.panel .title'), /font-size:\s*clamp\(/);
});

test('each lane renders a live playback state badge and real controls', () => {
  assert.match(js, /stage\.className = 'panel-stage'/);
  assert.match(js, /stateBadge\.className = 'stage-state hidden'/);
  assert.match(js, /badgeText\.textContent = label;/);
  assert.match(js, /!state\.ready\s*\? 'Loading'/);
  assert.match(js, /state\.paused\s*\? 'Paused'/);
  assert.match(js, /state\.muted\s*\? 'Muted'/);
  assert.match(js, /'Playing'/);
  assert.match(js, /actionButton\('Pause',[\s\S]{0,80}?'pause'\)/);
  assert.match(js, /actionButton\('Unmute',[\s\S]{0,80}?'mute'\)/);
  assert.match(js, /actionButton\(\s*'Restart'[\s\S]{0,200}?'restart',\s*\)/);
  assert.match(js, /setControlIcon\(playBtn, state\.paused \? 'play' : 'pause'\)/);
  assert.match(js, /isPaused\(\)/);
  assert.match(js, /isMuted\(\)/);
  assert.match(js, /restart\(\)/);
});

test('the vote CTA carries its command and keyboard hint', () => {
  assert.match(js, /pickLabel\.textContent = `Pick entry \$\{side\.toUpperCase\(\)\}`/);
  assert.match(js, /pickCmd\.textContent = side === 'a' \? '!1' : '!2'/);
  assert.match(js, /pressLabel\.textContent = 'or press'/);
  assert.match(js, /arrow\.textContent = side === 'a' \? '←' : '→'/);
  assert.match(js, /pickBtn\.setAttribute\('aria-label', `Pick \$\{item\.title\}`\)/);
  assert.match(rule('.pick-btn'), /min-height:\s*60px/);
  assert.match(rule('.pick-btn'), /background:\s*var\(--team-fill\)/);
  assert.match(rule('.pick-btn'), /color:\s*var\(--team-ink\)/);
});

test('chat chrome stays hidden until the chat is active', () => {
  assert.match(js, /function chatActive\(\)\s*\{[\s\S]*?'connecting'[\s\S]*?'connected'[\s\S]*?'reconnecting'/);
  assert.match(js, /function updateVoteVisibility\(\)\s*\{[\s\S]*?const visible = chatActive\(\)/);
  assert.match(js, /querySelectorAll\('\.chat-legend'\)/);
  assert.match(js, /querySelectorAll\('\.arena-sentiment'\)/);
  assert.match(js, /querySelectorAll\('\.arena-bar'\)[\s\S]{0,120}classList\.toggle\('hidden', !visible\)/);
  assert.match(js, /querySelector\('\.panel-chat'\)/);
  assert.doesNotMatch(js, /vote-meter/);
  assert.doesNotMatch(css, /\.vote-meter/);
  assert.match(js, /el\('clear-votes-btn'\)[\s\S]{0,80}?classList\.toggle\('hidden', !visible\)/);
});

test('the sentiment bar renders the real tally and percentages', () => {
  assert.match(js, /percentA\.textContent = `\$\{counts\.percentA\}%`/);
  assert.match(js, /percentB\.textContent = `\$\{counts\.percentB\}%`/);
  assert.match(js, /fillA\.style\.setProperty\('--fill', String\(counts\.percentA \/ 100\)\)/);
  assert.match(js, /fillB\.style\.setProperty\('--fill', String\(counts\.percentB \/ 100\)\)/);
  assert.match(js, /track\.setAttribute\(\s*'aria-label',\s*`Chat sentiment: A \$\{counts\.percentA\}%, B \$\{counts\.percentB\}%`/);
  assert.match(js, /vs\.textContent = counts\.total === 1 \? '1 vote' : `\$\{counts\.total\} votes`/);
  assert.match(rule('.sentiment-track'), /display:\s*flex/);
  assert.match(rule('.sentiment-fill--a'), /var\(--color-team-a-fill\)/);
  assert.match(rule('.sentiment-fill--b'), /var\(--color-team-b-fill\)/);
  assert.match(rule('.sentiment-fill'), /transform:\s*scaleX\(var\(--fill/, 'the fill animates transform, not width');
  assert.ok(!/transition:\s*width/.test(rule('.sentiment-fill')), 'no layout-property transition');
});

test('the cockpit footer exposes undo, preview, pause, and master volume', () => {
  assert.match(html, /id="undo-btn"[\s\S]{0,400}?Undo pick[\s\S]{0,160}?class="cockpit-key" aria-hidden="true">Z</);
  assert.match(html, /id="clear-votes-btn" class="hidden"[\s\S]{0,400}?Clear votes/);
  assert.match(html, /id="preview-btn"[\s\S]{0,400}?Preview ranking/);
  assert.match(html, /id="pause-btn"[\s\S]{0,400}?Pause &amp; exit/);
  assert.match(html, /class="volume"[\s\S]{0,400}?Master volume[\s\S]{0,160}?id="volume" type="range"/);
  assert.match(html, /class="hint-touch">Tap a lane or press ← \/ → to pick\. Z undoes\./);
  assert.match(html, /class="hint-hover">Click a lane or press ← \/ → to pick\. Hover a side to hear it\. U mutes\. Z undoes\./);
});

test('undo, clear votes, pause, and volume stay wired to real state', () => {
  assert.match(js, /el\('undo-btn'\)\.addEventListener\('click',[\s\S]{0,200}?state\.tournament\.winners\.slice\(0, -1\)/);
  assert.match(js, /el\('clear-votes-btn'\)\.addEventListener\('click',[\s\S]{0,160}?clearPoll\(chatPoll\)/);
  assert.match(js, /el\('pause-btn'\)\.addEventListener\('click',[\s\S]{0,300}?cleanupMedia\('a'\)[\s\S]{0,160}?showScreen\('start'\)/);
  assert.match(js, /volumeInput\.addEventListener\('input',[\s\S]{0,120}?masterVolume = Number\(volumeInput\.value\)/);
});

test('keyboard shortcuts cover arrows, mute, and undo', () => {
  assert.match(js, /e\.key === 'ArrowLeft' && !e\.shiftKey\) pick\('a'\)/);
  assert.match(js, /e\.key === 'ArrowRight' && !e\.shiftKey\) pick\('b'\)/);
  assert.match(js, /e\.key\.toLowerCase\(\) === 'u'[\s\S]{0,120}?querySelector\('\.unmute'\)\?\.click\(\)/);
  assert.match(js, /e\.key\.toLowerCase\(\) === 'z'[\s\S]{0,80}?el\('undo-btn'\)\.click\(\)/);
});

test('the fallback source link opens without picking the entry', () => {
  const fallback = js.match(/function fallback\(item, side\) \{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(fallback, 'fallback panel exists');
  assert.match(fallback, /link\.addEventListener\('click',[\s\S]*?e\.stopPropagation\(\)/);
});

test('a panel still under the pointer stays unmuted after the next duel renders', () => {
  const block = js.match(/function renderMatch\(\) \{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.ok(block, 'renderMatch exists');
  assert.match(block, /\.matches\(':hover'\)/);
  assert.match(block, /if \(hovered\) setActive\(hovered\)/);
});

test('the YouTube embed hides its own onscreen controls', () => {
  assert.match(js, /playerVars:\s*\{[\s\S]*?controls:\s*0/);
});

test('the YouTube iframe stays veiled until its intro overlay fades', () => {
  assert.match(js, /className = 'yt-veil'/);
  assert.match(js, /setTimeout\(reveal,\s*4200\)/);
  assert.match(js, /holder\.classList\.add\('is-ready'\)/);
});

test('arena and lane styling use the shared token system', () => {
  const bar = rule('.arena-bar');
  assert.match(bar, /background:\s*var\(--color-paper-2\)/);
  assert.match(bar, /border:\s*1px solid var\(--color-rule\)/);
  assert.match(bar, /border-radius:\s*var\(--radius-md\)/);
  assert.match(bar, /box-shadow:\s*var\(--shadow-card\)/);
  assert.match(rule('.entry-chip'), /background:\s*var\(--team-fill\)/);
  assert.match(rule('.entry-chip'), /color:\s*var\(--team-ink\)/);
  assert.match(rule('.stage-state'), /position:\s*absolute/);
  assert.match(rule('.stage-state'), /pointer-events:\s*none/);
  assert.match(rule('.cockpit-key'), /font-family:\s*var\(--font-mono\)/);
});

test('the duel adapts to phones and short viewports', () => {
  const phone = css.slice(css.indexOf('@media (max-width: 45em)'));
  assert.match(phone, /#panels \{ flex-direction: column; flex: 0 0 auto; \}/);
  assert.match(phone, /\.arena-sentiment \{ flex: 1 1 100%; min-width: 0; \}/);
  const narrow = css.slice(css.indexOf('@media (max-width: 30rem)'));
  assert.match(narrow, /\.pick-btn \{\s*min-height: 56px;/);
  assert.match(narrow, /\.pick-press \{ display: none; \}/);
  const short = css.slice(css.indexOf('@media (max-height: 32em)'));
  assert.match(short, /\.ladder \{ display: none; \}/);
  assert.match(short, /\.arena-bar \{ padding-block: var\(--space-2xs\); \}/);
});

test('the duel fits a short laptop without hiding the dock', () => {
  assert.match(
    css,
    /@media \(min-width: 45\.001em\) and \(min-height: 40em\)[\s\S]{0,160}height:\s*calc\(100dvh/,
  );
  const compact = css.slice(css.indexOf('@media (min-width: 45.001em) and (max-height: 47em)'));
  assert.match(compact, /-webkit-line-clamp:\s*3/);
  assert.match(compact, /\.hint \{ display: none; \}/);
});

test('stacked phones give each contender room instead of squashing', () => {
  const stack = css.slice(css.indexOf('@media (max-width: 45em)'));
  assert.match(stack, /\.panel \{ flex: 0 0 auto; min-height: min\(70vh, 30rem\); \}/);
});

test('new motion is disabled under reduced motion', () => {
  const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduce, /\.sentiment-fill/);
  assert.match(reduce, /\.rung/);
});

test('design.md documents the duel system', () => {
  assert.match(design, /\*\*arena head\*\*/i);
  assert.match(design, /Pick entry A \/ Pick entry B/);
  assert.match(design, /Undo pick `Z`/);
  assert.match(design, /Sentiment bar/);
  assert.match(design, /Chat voting `!1` for A \/ `!2` for B/);
  assert.match(design, /Z` undoes the last pick/);
  assert.match(design, /no\s+"Match 7 of 16"/);
  assert.match(design, /never an estimated\s+percentage or a match count/);
});

test('design.md records the obsidian palette and omits invented chrome', () => {
  assert.match(design, /#0a0e16/);
  assert.match(design, /#ff4655/);
  assert.match(design, /#00f2fe/);
  assert.match(design, /Obsidian Arena/);
  assert.match(design, /There is no[\s\S]{0,240}"Exit Tournament" chrome/);
});
