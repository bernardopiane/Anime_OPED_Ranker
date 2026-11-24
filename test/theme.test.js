import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const tokens = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

function themeBlock(start) {
  const from = tokens.indexOf(start);
  if (from < 0) return '';
  const open = tokens.indexOf('{', from);
  const close = tokens.indexOf('}', open);
  return tokens.slice(open + 1, close);
}

const dark = themeBlock(':root[data-theme="dark"]');
const light = themeBlock(':root[data-theme="light"]');

test('dark theme is the obsidian esports palette', () => {
  const expected = {
    '--color-paper': '#0a0e16',
    '--color-paper-2': '#0f131c',
    '--color-paper-3': '#181c24',
    '--color-ink': '#f7f9fc',
    '--color-muted': '#94a3b8',
    '--color-team-a': '#ff4655',
    '--color-team-b': '#00f2fe',
    '--color-team-a-fill': '#ff4655',
    '--color-team-b-fill': '#00f2fe',
    '--color-media': '#05070b',
  };
  for (const [name, value] of Object.entries(expected)) {
    assert.match(dark, new RegExp(`${name}:\\s*${value}`), `${name} must be ${value}`);
  }
});

test('light theme is a daylight arena that keeps the team hues', () => {
  assert.match(light, /--color-paper:\s*#f7f9fc/);
  assert.match(light, /--color-paper-2:\s*#fbfcfe/);
  assert.match(light, /--color-team-a:\s*#c81e2e/);
  assert.match(light, /--color-team-b:\s*#00707c/);
  assert.match(light, /--color-team-a-fill:\s*#ff4655/);
  assert.match(light, /--color-team-b-fill:\s*#00f2fe/);
});

test('team solids use near-black ink in both themes', () => {
  assert.match(dark, /--color-team-a-ink:\s*#0a0e16/);
  assert.match(dark, /--color-team-b-ink:\s*#0a0e16/);
  assert.match(light, /--color-team-a-ink:\s*#0a0e16/);
  assert.match(light, /--color-team-b-ink:\s*#0a0e16/);
});

test('the page backdrop glows in both team colours', () => {
  const body = [...css.matchAll(/body \{([^}]*)\}/g)].map((m) => m[1]).join('\n');
  assert.match(body, /var\(--color-accent\) 12%/);
  assert.match(body, /var\(--color-team-b\) 10%/);
});

test('the duel cards and vote CTA use the team fills', () => {
  assert.match(css, /\.panel--b \{[\s\S]*?--team-fill: var\(--color-team-b-fill\)/);
  assert.match(css, /\.pick-btn \{[\s\S]*?background: var\(--team-fill\)/);
  assert.match(css, /\.entry-chip \{[\s\S]*?background: var\(--team-fill\)/);
});
