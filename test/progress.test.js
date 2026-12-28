import test from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, createProgressStore } from '../js/progress.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v))
  };
}

test('progress store deduplicates visits and unlocks badges exactly once', () => {
  const store = createProgressStore(memoryStorage());
  assert.equal(BADGES.length, 6);

  for (const id of ['abraao', 'moises', 'davi', 'daniel']) {
    assert.deepEqual(store.recordCharacterVisit(id, 'judea'), []);
  }
  // Revisita não duplica
  store.recordCharacterVisit('davi', 'judea');
  assert.equal(store.getSummary().charsVisited, 4);

  const unlocked1 = store.recordCharacterVisit('jesus', 'israel_north');
  assert.equal(unlocked1.length, 1);
  assert.equal(unlocked1[0].id, 'first_step');

  // Nova visita não desbloqueia o mesmo selo de novo
  assert.deepEqual(store.recordCharacterVisit('paulo', 'europe'), []);

  const tourBadge = store.recordTourComplete('tour_exodus');
  assert.ok(tourBadge.some(b => b.id === 'exodus_walker'));

  const quizBadge = store.recordQuizResult(4, 5);
  assert.ok(quizBadge.some(b => b.id === 'quiz_champion'));
  assert.equal(store.getSummary().quizzesCompleted, 1);
});
