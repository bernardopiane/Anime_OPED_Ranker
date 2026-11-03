import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('the global top bar exists with real-state slots', () => {
  const start = html.indexOf('<header id="topbar"');
  const end = html.indexOf('</header>', start);
  assert.ok(start !== -1 && end !== -1, 'the bar is present');
  const bar = html.slice(start, end);
  for (const id of ['topbar', 'topbar-mode', 'topbar-chat', 'topbar-mute', 'topbar-keys', 'topbar-shortcuts', 'topbar-wordmark']) {
    assert.ok(bar.includes(`id="${id}"`), `the bar owns ${id}`);
  }
  // gear = the existing theme toggle, relocated; contract preserved
  const tgl = html.indexOf('id="theme-toggle"');
  assert.ok(tgl > start && tgl < end, 'theme toggle lives in the bar');
  assert.match(bar, /class="topbar-theme"/);
});

test('the mode chip reflects tournament state, not a fake live label', () => {
  assert.match(js, /function setTopbarMode\(\)/);
  const setMode = js.match(/function setTopbarMode\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(setMode, /runInProgress\(\)/);
  assert.match(js, /setTopbarMode\(\);/, 'the mode chip is actually called');
});

test('the chat chip mirrors the real connection state', () => {
  const setChat = js.match(/function setChatChip\(status\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(setChat, /topbar-chat/, 'the bar chip gets the same status updates');
});

test('mute toggles master volume with restore and syncs in applyAudio', () => {
  const start = js.indexOf('function setupTopbar() {');
  assert.ok(start !== -1, 'setupTopbar exists');
  const setup = js.slice(start, js.indexOf('\nfunction ', start + 10));
  assert.match(setup, /masterVolume = 0;/, 'mute drops the master volume to true silence');
  assert.match(setup, /lastMasterVolume/, 'unmute restores the last real volume');
  assert.match(js, /function syncTopbarMute\(\)/);
  const apply = js.match(/function applyAudio\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(apply, /syncTopbarMute\(\)/, 'volume-slider changes keep the bar honest');
});

test('the keys popover lists only real bindings', () => {
  const keys = html.slice(html.indexOf('id="topbar-shortcuts"'), html.indexOf('id="topbar-shortcuts"') + 900);
  const shortcuts = keys.slice(0, keys.indexOf('</div>'));
  assert.match(shortcuts, /Enter[\s\S]{0,80}(start|resume)/i);
  assert.match(shortcuts, /[←→]|\bLeft\b|\bRight\b[\s\S]{0,80}vote/i);
  assert.match(shortcuts, /\bU\b[\s\S]{0,80}(mute|unmute)/i);
  assert.match(shortcuts, /\bZ\b[\s\S]{0,80}undo/i);
  assert.match(shortcuts, /Esc(ape)?[\s\S]{0,80}close/i);
});

test('the bar carries the mockup brand mark', () => {
  const bar = html.slice(html.indexOf('<header id="topbar"'), html.indexOf('</header>', html.indexOf('<header id="topbar"')));
  assert.match(bar, /<span class="topbar-logo" aria-hidden="true">\s*<svg/, 'the brand mark leads the wordmark');
});

test('the topbar Twitch chip advertises "Twitch Live" at rest', () => {
  const setChat = js.match(/function setChatChip\(status\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(setChat, /'Twitch Live'/, 'the resting label matches the mockup');
});
