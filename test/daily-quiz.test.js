import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUIZ_THEMES,
  buildQuizRoomParam,
  createQuizStore,
  formatQuizShareText,
  generateDailyQuiz,
  generateThemedQuiz,
  getChallengeNumber,
  parseQuizRoomFromHash,
  parseQuizRoomParam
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

test('themed quizzes generate 5 valid deterministic questions for every theme', () => {
  const themedIds = QUIZ_THEMES.filter(t => t.id !== 'daily').map(t => t.id);
  assert.equal(themedIds.length, 6);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  for (const themeId of themedIds) {
    for (const d of ['2026-04-05', '2026-08-15', '2026-12-29']) {
      const q1 = generateThemedQuiz(themeId, d);
      const q2 = generateThemedQuiz(themeId, d);
      assert.equal(q1.length, 5, `${themeId} ${d} must have 5 questions`);
      assert.deepEqual(q1, q2, `${themeId} ${d} must be deterministic`);
      for (const q of q1) {
        assert.ok(q.prompt.length > 8);
        assert.equal(new Set(q.options).size, q.options.length, `duplicate options in ${themeId} ${d} ${q.type}`);
        assert.ok(q.answerIdx >= 0 && q.answerIdx < q.options.length);
        if (q.type === 'Geografia') {
          assert.ok(!norm(q.prompt).includes(norm(q.options[q.answerIdx])), `geo leak in ${themeId} ${d}: ${q.prompt}`);
          assert.equal(q.mapChoices?.length, 4);
          assert.deepEqual(q.mapChoices.map(c => c.letter), ['A', 'B', 'C', 'D']);
        }
      }
    }
  }
});

test('quiz room param parser and themed share text handle valid and invalid rooms', () => {
  assert.equal(buildQuizRoomParam('paulo', '2026-12-29'), 'paulo-2026-12-29');
  assert.equal(buildQuizRoomParam('daily', '2026-12-29'), '');
  assert.equal(buildQuizRoomParam('inexistente', '2026-12-29'), '');
  assert.equal(buildQuizRoomParam('paulo', '2026-02-30'), '');

  const parsed = parseQuizRoomFromHash('#quiz=paulo-2026-12-29');
  assert.equal(parsed?.themeId, 'paulo');
  assert.equal(parsed?.dateKey, '2026-12-29');
  assert.equal(parseQuizRoomParam('daily-2026-12-29'), null);
  assert.equal(parseQuizRoomParam('bad-2026-12-29'), null);

  const share = formatQuizShareText({
    number: 1,
    results: [true, true, true, false, true],
    elapsedSec: 38,
    themeId: 'paulo',
    themeLabel: 'Viagens de Paulo & Atos',
    roomUrl: 'https://pucabala.github.io/atlas-biblico/#quiz=paulo-2026-12-29'
  });
  assert.match(share, /Viagens de Paulo & Atos/);
  assert.match(share, /4\/5/);
  assert.match(share, /#quiz=paulo-2026-12-29/);
});
