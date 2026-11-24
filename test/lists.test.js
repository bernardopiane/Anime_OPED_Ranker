import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STARTER_ID,
  STARTER_NAME,
  LIST_NAME_MAX,
  ITEM_TITLE_MAX,
  sanitizeName,
  sanitizeTitle,
  uniqueName,
  makeListId,
  createList,
  starterList,
  addItem,
  removeItem,
  moveItem,
  updateItemTitle,
  updateItemUrl,
  renameList,
  structureKey,
  sameStructure,
  normalizeRecord,
  isResumableRecord,
  orderLibrary,
  formatEditedAgo,
  uniqueItemsByUrl,
} from '../src/lists.js';

const items = [
  { id: 0, title: 'Noragami', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa' },
  { id: 1, title: 'Ousama Ranking', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' },
  { id: 2, title: 'Mob Psycho', url: 'https://www.youtube.com/watch?v=ccccccccccc' },
];

function list() {
  return createList({ id: 'list-test', name: 'Test', items });
}

test('sanitizeName trims, collapses whitespace, and caps length', () => {
  assert.equal(sanitizeName('  My   list \n '), 'My list');
  assert.equal(sanitizeName('x'.repeat(LIST_NAME_MAX + 20)).length, LIST_NAME_MAX);
  assert.equal(sanitizeName(''), '');
  assert.equal(sanitizeName(null), '');
});

test('sanitizeTitle trims and caps without destroying inner spacing', () => {
  assert.equal(sanitizeTitle('  A  B  '), 'A  B');
  assert.equal(sanitizeTitle('x'.repeat(ITEM_TITLE_MAX + 10)).length, ITEM_TITLE_MAX);
  assert.equal(sanitizeTitle(42), '');
});

test('uniqueName is case-insensitive and appends a counter', () => {
  assert.equal(uniqueName('Mine', ['Other']), 'Mine');
  assert.equal(uniqueName('Mine', ['mine']), 'Mine (2)');
  assert.equal(uniqueName('Mine', ['Mine', 'Mine (2)']), 'Mine (3)');
  assert.equal(uniqueName('', []), 'Untitled list');
});

test('makeListId uses the injected random source', () => {
  assert.equal(makeListId(() => 0), 'list-000000000000');
  assert.equal(makeListId(() => 0.5), 'list-800080008000');
  assert.match(makeListId(), /^list-[a-f0-9]{12}$/);
});

test('createList assigns dense ids and falls back for empty titles', () => {
  const created = createList({
    id: '  x  ',
    name: '  Mine  ',
    items: [
      { id: 7, title: ' One ', url: ' https://youtu.be/aaaaaaaaaaa ' },
      { id: 9, title: '', url: 'https://youtu.be/bbbbbbbbbbb' },
      null,
      { title: 'no url' },
    ],
  });
  assert.equal(created.id, 'x');
  assert.equal(created.name, 'Mine');
  assert.deepEqual(created.items, [
    { id: 0, title: 'One', url: 'https://youtu.be/aaaaaaaaaaa' },
    {
      id: 1,
      title: 'https://youtu.be/bbbbbbbbbbb',
      url: 'https://youtu.be/bbbbbbbbbbb',
    },
  ]);
});

test('uniqueItemsByUrl keeps the first of each link in order', () => {
  const items = [
    { id: 0, title: 'A', url: 'https://youtu.be/aaaaaaaaaaa' },
    { id: 1, title: 'B', url: 'https://youtu.be/bbbbbbbbbbb' },
    { id: 2, title: 'A again', url: 'https://youtu.be/aaaaaaaaaaa' },
  ];
  const unique = uniqueItemsByUrl(items);
  assert.deepEqual(unique.map((item) => item.title), ['A', 'B']);
  assert.deepEqual(uniqueItemsByUrl(null), []);
});

test('createList keeps every usable item, however many', () => {
  const many = Array.from({ length: 505 }, (_, i) => ({
    title: `Item ${i}`,
    url: `https://youtu.be/${String(i).padStart(11, '0')}`,
  }));
  assert.equal(createList({ name: 'Many', items: many }).items.length, 505);
});

test('starterList uses the reserved id and name', () => {
  const starter = starterList(items);
  assert.equal(starter.id, STARTER_ID);
  assert.equal(starter.name, STARTER_NAME);
  assert.equal(starter.items.length, 3);
});

test('addItem appends with the next id and refuses overflow or a blank url', () => {
  const next = addItem(list(), { title: 'New', url: ' https://youtu.be/ddddddddddd ' });
  assert.equal(next.items.length, 4);
  assert.deepEqual(next.items[3], {
    id: 3,
    title: 'New',
    url: 'https://youtu.be/ddddddddddd',
  });
  assert.equal(addItem(next, { title: 'x', url: '   ' }), null);
  const big = { ...list(), items: Array.from({ length: 505 }, (_, id) => ({ id, title: 'x', url: 'https://youtu.be/ddddddddddd' })) };
  const grown = addItem(big, { title: 'One more', url: 'https://youtu.be/ddddddddddd' });
  assert.equal(grown.items.length, 506);
});

test('removeItem reindexes the remaining items', () => {
  const next = removeItem(list(), 1);
  assert.deepEqual(next.items.map((item) => item.id), [0, 1]);
  assert.deepEqual(next.items.map((item) => item.title), ['Noragami', 'Mob Psycho']);
  assert.equal(removeItem(list(), 99), null);
});

test('moveItem swaps and reindexes, refusing to leave the list', () => {
  const up = moveItem(list(), 2, -1);
  assert.deepEqual(up.items.map((item) => item.id), [0, 1, 2]);
  assert.deepEqual(up.items.map((item) => item.title), ['Noragami', 'Mob Psycho', 'Ousama Ranking']);
  const down = moveItem(list(), 0, 1);
  assert.deepEqual(down.items.map((item) => item.title), ['Ousama Ranking', 'Noragami', 'Mob Psycho']);
  assert.equal(moveItem(list(), 0, -1), null);
  assert.equal(moveItem(list(), 2, 1), null);
  assert.equal(moveItem(list(), 9, 1), null);
});

test('updateItemTitle keeps ids and falls back to the current title', () => {
  const original = list();
  const next = updateItemTitle(original, 1, '  Ranking of Kings  ');
  assert.equal(next.items[1].title, 'Ranking of Kings');
  assert.equal(next.items[1].id, 1);
  assert.equal(updateItemTitle(original, 1, '   ').items[1].title, 'Ousama Ranking');
  assert.equal(updateItemTitle(original, 9, 'x'), null);
  assert.equal(updateItemTitle(original, 1, original.items[1].title), original);
});

test('updateItemUrl trims, refuses blanks, and keeps ids', () => {
  const original = list();
  const next = updateItemUrl(original, 0, ' https://youtu.be/zzzzzzzzzzz ');
  assert.equal(next.items[0].url, 'https://youtu.be/zzzzzzzzzzz');
  assert.equal(next.items[0].id, 0);
  assert.equal(updateItemUrl(original, 0, '   '), null);
  assert.equal(updateItemUrl(original, 0, original.items[0].url), original);
});

test('renameList trims and refuses a blank name', () => {
  assert.equal(renameList(list(), '  New name ').name, 'New name');
  assert.equal(renameList(list(), '   '), null);
});

test('sameStructure ignores title changes but catches url, order, and id changes', () => {
  const renamed = updateItemTitle(list(), 0, 'Renamed');
  assert.equal(sameStructure(list().items, renamed.items), true);

  const urlChanged = updateItemUrl(list(), 0, 'https://youtu.be/zzzzzzzzzzz');
  assert.equal(sameStructure(list().items, urlChanged.items), false);

  const reordered = moveItem(list(), 0, 1);
  assert.equal(sameStructure(list().items, reordered.items), false);
  assert.equal(structureKey(null), '');
  assert.equal(structureKey(list().items), structureKey(list().items));
});

test('normalizeRecord keeps a valid v3 record', () => {
  const record = {
    version: 3,
    activeListId: 'list-a',
    lists: [{ id: 'list-a', name: 'A', items: [{ title: 'One', url: 'u1' }] }],
    ids: [0],
    winners: [],
    fingerprint: 'fp',
    videos: { u1: { videoUrl: 'v1' } },
    volume: 0.5,
  };
  const normalized = normalizeRecord(record);
  assert.equal(normalized.version, 3);
  assert.equal(normalized.activeListId, 'list-a');
  assert.deepEqual(normalized.lists[0], {
    id: 'list-a',
    name: 'A',
    items: [{ id: 0, title: 'One', url: 'u1' }],
  });
  assert.equal(normalized.fingerprint, 'fp');
  assert.deepEqual(normalized.videos, { u1: { videoUrl: 'v1' } });
});

test('normalizeRecord falls back to the starter for unknown active ids and fixes list ids', () => {
  const normalized = normalizeRecord({
    version: 3,
    activeListId: 'missing',
    lists: [
      { id: 'same', name: 'One', items: [] },
      { id: 'same', name: 'Two', items: [] },
      { name: '', items: 'nope' },
      null,
    ],
  });
  assert.equal(normalized.activeListId, STARTER_ID);
  assert.deepEqual(normalized.lists.map((entry) => entry.id), ['same', 'list-2', 'list-3']);
  assert.deepEqual(normalized.lists.map((entry) => entry.name), ['One', 'Two', 'List 3']);
  assert.deepEqual(normalized.lists[2].items, []);
});

test('normalizeRecord migrates a v2 custom source into one list', () => {
  const normalized = normalizeRecord({
    version: 2,
    custom: true,
    sourceName: 'my file.csv',
    items: [
      { id: 3, title: 'Noragami', url: 'https://youtu.be/aaaaaaaaaaa' },
      { id: 8, title: 'Ousama Ranking', url: 'https://youtu.be/bbbbbbbbbbb' },
    ],
    fingerprint: 'old-fp',
    ids: [3, 8],
    winners: [3],
    videos: { 'https://youtu.be/aaaaaaaaaaa': { youtubeId: 'aaaaaaaaaaa' } },
  });
  assert.equal(normalized.activeListId, 'list-migrated');
  assert.equal(normalized.lists.length, 1);
  assert.equal(normalized.lists[0].name, 'my file.csv');
  assert.deepEqual(normalized.lists[0].items.map((item) => item.id), [0, 1]);
  assert.equal(normalized.fingerprint, 'old-fp');
  assert.deepEqual(normalized.ids, [3, 8]);
  assert.deepEqual(normalized.winners, [3]);
  assert.deepEqual(normalized.videos, {
    'https://youtu.be/aaaaaaaaaaa': { youtubeId: 'aaaaaaaaaaa' },
  });
});

test('normalizeRecord migrates a v2 default source to the starter', () => {
  const normalized = normalizeRecord({
    version: 2,
    custom: false,
    ids: [0],
    winners: [],
  });
  assert.equal(normalized.activeListId, STARTER_ID);
  assert.deepEqual(normalized.lists, []);
  assert.deepEqual(normalized.ids, [0]);
});

test('normalizeRecord ignores a custom v2 source with no usable items', () => {
  const normalized = normalizeRecord({ version: 2, custom: true, items: [] });
  assert.equal(normalized.activeListId, STARTER_ID);
  assert.deepEqual(normalized.lists, []);
});

test('normalizeRecord rejects unknown, corrupt, and non-object records', () => {
  for (const value of [null, undefined, 3, 'x', [], {}, { version: 1 }, { version: '3' }]) {
    assert.equal(normalizeRecord(value), null, String(value));
  }
});

test('isResumableRecord requires a complete, unique id set', () => {
  const base = { ids: [0, 1, 2], winners: [0] };
  assert.equal(isResumableRecord(base, [0, 1, 2]), true);
  assert.equal(isResumableRecord({ ids: [0, 1, 2], winners: [] }, [0, 1, 2]), false);
  assert.equal(isResumableRecord({ ids: [0, 1, 2], winners: [9] }, [0, 1, 2]), false);
  assert.equal(isResumableRecord({ ids: [0, 1], winners: [0] }, [0, 1, 2]), false);
  assert.equal(isResumableRecord({ ids: [0, 1, 1], winners: [0] }, [0, 1, 1]), false);
  assert.equal(isResumableRecord(base, [0, 1, 1]), false);
  assert.equal(isResumableRecord(base, []), false);
  assert.equal(isResumableRecord(null, [0]), false);
});

test('createList keeps a valid updatedAt and drops junk', () => {
  const good = createList({ id: 'u1', name: 'A', items: [], updatedAt: 1700000000000 });
  assert.equal(good.updatedAt, 1700000000000);
  const bare = createList({ id: 'u2', name: 'B', items: [] });
  assert.ok(!('updatedAt' in bare));
  for (const bad of [NaN, Infinity, -5, 0, '1700000000000', null, () => {}]) {
    const made = createList({ id: 'uj', name: 'C', items: [], updatedAt: bad });
    assert.ok(!('updatedAt' in made), String(bad));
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
  assert.deepEqual(orderLibrary([a, b], '(((', 'recent').length, 0);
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
