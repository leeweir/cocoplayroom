import test from 'node:test';
import assert from 'node:assert/strict';
import { createFavorites, createPicker, favoritesKey, filterItems } from '../library.js';

const items = [
  { id: 'lake', category: 'experience' },
  { id: 'train', category: 'puzzle' },
  { id: 'sky', category: 'experience' },
];
function store(initial) {
  const data = new Map([[favoritesKey, initial]]);
  return { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
}

test('favorites persist as catalog IDs and retain launch order', () => {
  const data = store('["removed","sky","sky",7]');
  const first = createFavorites(items, () => data);
  assert.equal(first.size, 1);
  first.toggle('lake');
  const second = createFavorites(items, () => data);
  assert.deepEqual(filterItems(items, 'favorites', second), [items[0], items[2]]);
  second.toggle('lake');
  second.toggle('removed');
  first.refresh();
  assert.deepEqual(JSON.parse(data.getItem(favoritesKey)), ['sky']);
  assert.equal(first.has('lake'), false);
});

test('malformed favorites and disabled or full storage cannot stop browsing', () => {
  const damaged = store('broken');
  for (const storage of [
    () => damaged,
    () => { throw Error('blocked'); },
    () => ({ getItem: () => null, setItem: () => { throw Error('quota'); } }),
  ]) {
    const saved = createFavorites(items, storage);
    assert.equal(saved.size, 0);
    saved.toggle('train');
    saved.refresh();
    assert.equal(saved.has('train'), true);
    assert.deepEqual(filterItems(items, 'all', saved), items);
  }
});

test('recommendations follow the displayed category and updated favorites', () => {
  const pick = createPicker();
  const saved = createFavorites(items, () => { throw Error('blocked'); });
  pick(items);
  const selected = filterItems(items, 'experience', saved);
  const round = [pick(selected), pick(selected)];
  assert.deepEqual(new Set(round), new Set(selected));
  assert.notEqual(pick(selected), round[1]);
  saved.toggle('train');
  assert.equal(pick(filterItems(items, 'favorites', saved)), items[1]);
  saved.toggle('train');
  assert.equal(pick(filterItems(items, 'favorites', saved)), null);
  saved.toggle('sky');
  assert.equal(pick(filterItems(items, 'favorites', saved)), items[2]);
});

test('one round draws each entry exactly once and successive rounds do not repeat at the boundary', () => {
  const pick = createPicker();
  let last;
  for (let round = 0; round < 5; round++) {
    const drawn = items.map(() => pick(items));
    assert.notEqual(drawn[0], last);
    assert.deepEqual(new Set(drawn), new Set(items));
    last = drawn.at(-1);
  }
});
