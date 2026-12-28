import test from 'node:test';
import assert from 'node:assert/strict';
import { compareCharacters } from '../js/compare.js';

test('compareCharacters returns null for invalid or identical ids', () => {
  assert.equal(compareCharacters('davi', 'davi'), null);
  assert.equal(compareCharacters('inexistente', 'davi'), null);
  assert.equal(compareCharacters('', 'paulo'), null);
});

test('compareCharacters detects contemporaries and geographic distance (Jeremias x Daniel)', () => {
  const res = compareCharacters('jeremias', 'daniel');
  assert.ok(res);
  assert.equal(res.contemporaries, true);
  assert.ok(res.overlapYears >= 1);
  assert.ok(res.sharedEncounters.length >= 1);
  assert.ok(res.maxDistanceKm > 800, `expected maxDistanceKm > 800km, got ${res.maxDistanceKm}`);
  assert.ok(res.maxDistanceBrazil?.comparison);
  assert.equal(res.recommendedTestament, 'ot');
});

test('compareCharacters detects shared encounters (Pedro x Paulo)', () => {
  const res = compareCharacters('pedro', 'paulo');
  assert.ok(res);
  assert.equal(res.contemporaries, true);
  assert.ok(res.sharedEncounters.length >= 1);
  assert.equal(res.recommendedTestament, 'nt');
});

test('compareCharacters calculates gap between non-contemporaries (Rute x Jesus)', () => {
  const res = compareCharacters('rute', 'jesus');
  assert.ok(res);
  assert.equal(res.contemporaries, false);
  assert.ok(res.gapYears > 1000, `expected > 1000y gap, got ${res.gapYears}`);
  assert.equal(res.earlierChar.id, 'rute');
  assert.equal(res.laterChar.id, 'jesus');
  assert.equal(res.recommendedTestament, 'all');
});
