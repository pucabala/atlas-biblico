import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, ENCOUNTERS } from '../data/characters.js';
import {
  BIBLE_VERSIONS,
  DEFAULT_BIBLE_VERSION,
  matchesChapterQuery,
  parseBibleRefs
} from '../js/bible-links.js';

test('bible versions include popular Brazilian translations with NVI as default', () => {
  assert.equal(DEFAULT_BIBLE_VERSION, '129');
  const codes = BIBLE_VERSIONS.map(v => v.code);
  assert.ok(codes.includes('NVI'));
  assert.ok(codes.includes('ARA'));
  assert.ok(codes.includes('NTLH'));
  assert.ok(codes.includes('NAA'));
});

test('parseBibleRefs handles simple, compound, inherited-book, and chapter-range references', () => {
  const single = parseBibleRefs('Gênesis 12:1-5');
  assert.equal(single.length, 1);
  assert.equal(single[0].url, 'https://www.bible.com/pt/bible/129/GEN.12.1-5.NVI');

  const inherited = parseBibleRefs('Gênesis 13:18; 18:1');
  assert.equal(inherited.length, 2);
  assert.equal(inherited[1].url, 'https://www.bible.com/pt/bible/129/GEN.18.1.NVI');

  const range = parseBibleRefs('Êxodo 7–12', '1608');
  assert.equal(range.length, 1);
  assert.equal(range[0].startChapter, 7);
  assert.equal(range[0].endChapter, 12);
  assert.equal(range[0].url, 'https://www.bible.com/pt/bible/1608/EXO.7.ARA');

  const job = parseBibleRefs('Jó 1–2');
  const john = parseBibleRefs('João 3:1-21');
  assert.equal(job[0].usfm, 'JOB');
  assert.equal(john[0].usfm, 'JHN');
});

test('parseBibleRefs omits extra-biblical sources while preserving biblical parts', () => {
  assert.deepEqual(parseBibleRefs('Flávio Josefo (Antig. 20.9)'), []);
  assert.deepEqual(parseBibleRefs('Tradição histórica (Éfeso)'), []);
  assert.deepEqual(parseBibleRefs('Tradição antiga (Atos de Tomé / Eusébio)'), []);

  const mixed1 = parseBibleRefs('2 Timóteo 4:6-8; Tradição');
  assert.equal(mixed1.length, 1);
  assert.equal(mixed1[0].usfm, '2TI');

  const mixed2 = parseBibleRefs('Tradição / Hebreus 11:37');
  assert.equal(mixed2.length, 1);
  assert.equal(mixed2[0].usfm, 'HEB');
});

test('matchesChapterQuery finds chapters inside ranges', () => {
  assert.equal(matchesChapterQuery('Êxodo 7–12', 'Êxodo 10'), true);
  assert.equal(matchesChapterQuery('Êxodo 7–12', 'exodo 10'), true);
  assert.equal(matchesChapterQuery('Êxodo 7–12', 'Êxodo 20'), false);
  assert.equal(matchesChapterQuery('Atos 16:11-40', 'Atos 16'), true);
});

test('100% of biblical character events and encounters generate YouVersion links', () => {
  for (const ch of CHARACTERS) {
    for (const ev of ch.events) {
      if (ev.source !== 'bible') continue;
      const refs = parseBibleRefs(ev.ref);
      assert.ok(refs.length > 0, `${ch.id} "${ev.title}" (${ev.ref}) must yield a YouVersion link`);
      assert.ok(refs.every(r => r.url.startsWith('https://www.bible.com/pt/bible/')));
    }
  }
  for (const enc of ENCOUNTERS) {
    const refs = parseBibleRefs(enc.ref);
    assert.ok(refs.length > 0, `${enc.id} (${enc.ref}) must yield a YouVersion link`);
  }
});
