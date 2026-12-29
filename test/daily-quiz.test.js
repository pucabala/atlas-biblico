import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createQuizStore,
  formatQuizShareText,
  generateDailyQuiz,
  getChallengeNumber
} from '../js/daily-quiz.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v))
  };
}

test('generateDailyQuiz is deterministic per date and produces 5 valid questions', () => {
  const q1 = generateDailyQuiz('2026-12-28');
  const q2 = generateDailyQuiz('2026-12-28');
  const qOther = generateDailyQuiz('2026-12-29');

  assert.equal(q1.length, 5);
  assert.deepEqual(q1, q2);
  assert.notDeepEqual(q1.map(q => q.id), qOther.map(q => q.id));

  for (const d of ['2026-01-15', '2026-04-05', '2026-07-20', '2026-12-25', '2026-12-28']) {
    const quiz = generateDailyQuiz(d);
    assert.equal(quiz.length, 5);
    for (const q of quiz) {
      assert.ok(q.prompt.length > 8);
      assert.ok(q.options.length >= 2);
      assert.equal(new Set(q.options).size, q.options.length, `duplicate options in ${d} ${q.type}`);
      assert.ok(q.answerIdx >= 0 && q.answerIdx < q.options.length);
      if (q.type === 'Geografia') {
        const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        assert.ok(
          !norm(q.prompt).includes(norm(q.options[q.answerIdx])),
          `geography prompt leaks answer in ${d}: ${q.prompt}`
        );
        assert.equal(q.mapChoices?.length, 4, `geography missing 4 mapChoices in ${d}`);
        assert.deepEqual(q.mapChoices.map(c => c.letter), ['A', 'B', 'C', 'D']);
        for (const c of q.mapChoices) {
          assert.ok(Number.isFinite(c.lat) && Number.isFinite(c.lng), `invalid coords for ${c.label}`);
        }
      }
      if (q.eventKey) {
        assert.ok(q.charId && q.eventTitle, `missing illustration lookup fields in ${d} ${q.type}`);
      }
    }
  }
});

test('formatQuizShareText emits emoji grid and challenge number without spoilers', () => {
  const num = getChallengeNumber('2026-12-28');
  assert.ok(num >= 1);
  const text = formatQuizShareText({
    number: num,
    results: [true, true, false, true, true],
    elapsedSec: 42,
    streak: 3,
    siteUrl: 'https://atlasbiblico.example/#foo'
  });
  assert.match(text, /4\/5/);
  assert.match(text, /🟩🟩🟥🟩🟩/);
  assert.match(text, /3 dias/);
  assert.ok(!text.includes('✦'), 'share text should not contain legacy star glyph');
  assert.ok(!text.includes('#foo'));
});

test('createQuizStore persists entries and computes consecutive day streak', () => {
  const store = createQuizStore(memoryStorage());
  store.saveEntry('2026-12-26', { score: 4, total: 5, results: [true, true, true, true, false], elapsedSec: 30 });
  store.saveEntry('2026-12-27', { score: 5, total: 5, results: [true, true, true, true, true], elapsedSec: 25 });
  assert.equal(store.getStreak('2026-12-28'), 2);
  store.saveEntry('2026-12-28', { score: 3, total: 5, results: [true, false, true, false, true], elapsedSec: 40 });
  assert.equal(store.getStreak('2026-12-28'), 3);
  assert.equal(store.getStats().played, 3);
  assert.equal(store.getStats().perfect, 1);
});
