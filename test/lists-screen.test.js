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
