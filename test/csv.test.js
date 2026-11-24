import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, parseCsvReport } from '../src/csv.js';

test('parses a simple line into title and url', () => {
  const items = parseCsv('Noragami,https://animethemes.moe/anime/noragami/OP1-NCBD1080');
  assert.deepEqual(items, [
    { id: 0, title: 'Noragami', url: 'https://animethemes.moe/anime/noragami/OP1-NCBD1080' },
  ]);
});

test('preserves commas inside titles', () => {
  const items = parseCsv('Chi.: Chikyuu no Undou ni Tsuite,https://x/y');
  assert.equal(items[0].title, 'Chi.: Chikyuu no Undou ni Tsuite');
  assert.equal(items[0].url, 'https://x/y');
});

test('parses quoted CSV fields and escaped quotes', () => {
  const items = parseCsv('"Title, with a comma and ""quotes""","https://www.youtube.com/watch?v=tL1CcZ05_5s"');
  assert.deepEqual(items, [
    { id: 0, title: 'Title, with a comma and "quotes"', url: 'https://www.youtube.com/watch?v=tL1CcZ05_5s' },
  ]);
});

test('ignores the playlist CSV header', () => {
  const items = parseCsv('video title,url\r\n"Title, with a comma","https://www.youtube.com/watch?v=tL1CcZ05_5s"');
  assert.deepEqual(items, [
    { id: 0, title: 'Title, with a comma', url: 'https://www.youtube.com/watch?v=tL1CcZ05_5s' },
  ]);
});

test('skips blank lines', () => {
  const items = parseCsv('\n\nA,http://a\n\n');
  assert.equal(items.length, 1);
});

test('parses the real CSV file into items', () => {
  const text = readFileSync(new URL('../opening list.csv', import.meta.url), 'utf8');
  const items = parseCsv(text);
  assert.ok(items.length > 1);
  assert.ok(items.every((i, index) => i.id === index));
  assert.ok(items.every((i) => i.title.length > 0));
  assert.ok(items.every((i) => /^https?:\/\//.test(i.url)));
});

test('an exported ranking imports back: the rank header is skipped and ranks stripped', () => {
  const exported = [
    'rank,title,url',
    '1,"Noragami OP",https://youtu.be/aaaaaaaaaaa',
    '2,"Title, with a comma",https://youtu.be/bbbbbbbbbbb',
  ].join('\n');
  const report = parseCsvReport(exported);
  assert.deepEqual(report.items, [
    { id: 0, title: 'Noragami OP', url: 'https://youtu.be/aaaaaaaaaaa' },
    { id: 1, title: 'Title, with a comma', url: 'https://youtu.be/bbbbbbbbbbb' },
  ]);
  assert.equal(report.skipped, 0);
});

test('rows without a web link are skipped and counted', () => {
  const report = parseCsvReport('A,not-a-link\nB,url\nC,https://x/y\nno comma');
  assert.equal(report.items.length, 1);
  assert.equal(report.items[0].title, 'C');
  assert.equal(report.skipped, 3);
});

test('a numeric title stays intact when no rank header declares a rank column', () => {
  const items = parseCsv('86,Eighty-Six OP,https://x/y');
  assert.equal(items[0].title, '86,Eighty-Six OP');
});
