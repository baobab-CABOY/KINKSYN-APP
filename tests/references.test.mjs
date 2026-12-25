import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { REFERENCES } from '../js/data/references-v1.js';
import { BOOKS } from '../js/data/books-v1.js';
import { LIBRARY } from '../js/beta/toolkit/registry.js';

test('100 references, each complete, honest about how much was read, and linked to real articles', () => {
  assert.ok(REFERENCES.length >= 100);
  const ids = new Set(LIBRARY.map(a => a.id));
  for (const r of REFERENCES) {
    for (const f of ['id', 't', 'a', 'p', 'f', 'l']) assert.ok(r[f], `${r.id} ${f}`);
    assert.match(r.u, /^https:\/\//); assert.ok(['page', 'abstract', 'listing'].includes(r.read), r.id);
    assert.ok(['study', 'review', 'report', 'guide', 'expert', 'law', 'book'].includes(r.k), r.id);
    r.lib.forEach(i => assert.ok(ids.has(i), `${r.id} → ${i}`));
    assert.equal(r.m, undefined, 'notes for the owner stay in the docs');
  }
});
test('no reference twice, none already cited by an article or in Books', () => {
  const uniq = f => assert.equal(new Set(REFERENCES.map(f)).size, REFERENCES.length);
  uniq(r => r.id); uniq(r => r.t.toLowerCase());
  const cited = new Set(LIBRARY.flatMap(a => a.sources.map(s => s.u)));
  assert.deepEqual(REFERENCES.filter(r => cited.has(r.u)).map(r => r.t), []);
  const books = BOOKS.flatMap(g => g.books).map(b => b.t.toLowerCase().split(':')[0]);
  assert.deepEqual(REFERENCES.filter(r => r.k === 'book' && books.includes(r.t.toLowerCase().split(':')[0])).map(r => r.t), []);
});
test('the app file matches docs/knowledge/references.json', () => { execFileSync('node', ['tools/gen-references.mjs', '--check']); });
