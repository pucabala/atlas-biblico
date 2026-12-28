import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../data/characters.js';
import {
  EDITORIAL_CATEGORIES,
  classifyEventContent,
  getMethodologyText
} from '../js/content-quality.js';

test('editorial categories have stable labels and descriptions', () => {
  assert.equal(Object.keys(EDITORIAL_CATEGORIES).length, 3);
  for (const category of Object.values(EDITORIAL_CATEGORIES)) {
    assert.ok(category.label);
    assert.ok(category.description);
  }
});

test('event classification distinguishes textual, tradition, and reconstruction', () => {
  assert.equal(classifyEventContent({ source: 'bible' }).id, 'textual');
  assert.equal(classifyEventContent({ source: 'tradition' }).id, 'tradition');
  assert.equal(classifyEventContent({ source: 'bible', approx: true }).id, 'reconstruction');
  assert.equal(classifyEventContent({ source: 'bible', dashed: true }).id, 'reconstruction');
});

test('every event has a source and a non-empty biblical or external reference', () => {
  for (const character of CHARACTERS) {
    for (const event of character.events) {
      assert.ok(['bible', 'tradition'].includes(event.source), `${character.id}: invalid source`);
      assert.ok(typeof event.ref === 'string' && event.ref.trim().length > 0, `${character.id}: missing reference`);
      if (event.approx !== undefined) {
        assert.equal(typeof event.approx, 'boolean', `${character.id}: approx must be boolean`);
      }
      if (event.dashed !== undefined) {
        assert.equal(typeof event.dashed, 'boolean', `${character.id}: dashed must be boolean`);
      }
    }
  }
});

test('methodology text states date and geographic limits', () => {
  const text = getMethodologyText();
  assert.match(text, /datas/i);
  assert.match(text, /aproximações editoriais/i);
  assert.match(text, /sublocais/i);
  assert.match(text, /ilustrativas/i);
});
