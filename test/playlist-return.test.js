import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const restore = js.match(/function restorePlaylistImport\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';
const init = js.match(/async function init\(\)\s*\{[\s\S]*?\n\}/)?.[0] ?? '';

test('a returning bookmarklet import lands directly on the lists page', () => {
  assert.ok(restore.length > 0, 'restorePlaylistImport exists');
  assert.match(restore, /importPlaylistItems\(restored\)/, 'the hash payload is imported');
  assert.match(restore, /pendingPlaylistItems\s*\?|if\s*\(pendingPlaylistItems\)/,
    'only a successful import routes anywhere');
  assert.match(restore, /showScreen\('lists'\)/, 'success lands on the lists screen');
  assert.match(restore, /history\.replaceState\(null, '', `\$\{location\.pathname\}\$\{location\.search\}`\)/,
    'the import hash is still cleaned up');
});

test('opening the playlist repeats the scroll demand at the moment of departure', () => {
  assert.match(js, /Playlist opened\.[^']*[^']*scroll down until the playlist is fully loaded/i,
    'the go-to-YouTube status demands the full scroll');
  assert.match(js, /YouTube only loads videos while you scroll/i,
    'the departure status explains why the scroll is mandatory');
});

test('an empty playlist result explains itself', () => {
  assert.match(js, /normalizePlaylistItems\(items\)/);
  assert.match(
    js.match(/function importPlaylistItems\(\w+\) \{[\s\S]*?\n\}/)?.[0] ?? '',
    /normalized\.length === 0\b[\s\S]*playlistStatus\(/,
    'the zero-item branch posts a status message',
  );
  assert.match(js, /No videos were found in the returned playlist/i);
});
test('init lands on start before the playlist tool restores, so the return route wins', () => {
  assert.ok(init.length > 0, 'init exists');
  const startIdx = init.indexOf("showScreen('start');");
  const toolIdx = init.indexOf('initPlaylistTool();');
  assert.ok(startIdx !== -1, 'init lands on start by default');
  assert.ok(toolIdx !== -1, 'init wires the playlist tool');
  assert.ok(startIdx < toolIdx, 'the default landing happens before restorePlaylistImport runs');
});
