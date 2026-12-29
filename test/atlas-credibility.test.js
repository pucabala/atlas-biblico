import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, CHAR_MAP, ENCOUNTERS, TOURS } from '../data/characters.js';
import { CAMERAS, SUBPLACES } from '../data/geography.js';
import { ALL_EVENTS, CO_PRESENCE } from '../js/atlas-selectors.js';
import { MAX_MAP_ZOOM } from '../js/map.js';

const TWELVE_APOSTLES = [
  'pedro',
  'andre',
  'tiago_zebedeu',
  'joao_apostolo',
  'filipe_apostolo',
  'bartolomeu',
  'mateus',
  'tome',
  'tiago_alfeu',
  'tadeu',
  'simao_zelote',
  'judas_iscariotes'
];

function haversineKm(a, b) {
  const R = 6371;
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

test('all 12 apostles and Jesus are complete and present at the Last Supper (cenaculo, 30 AD)', () => {
  const participants = ['jesus', ...TWELVE_APOSTLES];
  const lastSupper = ENCOUNTERS.find(enc => enc.id === 'enc_santa_ceia_30');
  assert.ok(lastSupper, 'enc_santa_ceia_30 must exist');
  assert.equal(lastSupper.chars.length, 13);

  for (const id of participants) {
    const ch = CHAR_MAP[id];
    assert.ok(ch, `missing character ${id}`);
    assert.ok(lastSupper.chars.includes(id), `${id} must be listed in enc_santa_ceia_30`);
    assert.ok(
      ch.events.some(ev => ev.year === 30 && ev.subplace === 'cenaculo'),
      `${id} must have a 30 AD event in cenaculo`
    );
  }
});

test('every encounter participant has a matching event at the exact subplace and year window', () => {
  for (const enc of ENCOUNTERS) {
    for (const charId of enc.chars) {
      const ch = CHAR_MAP[charId];
      assert.ok(ch, `${enc.id}: unknown char ${charId}`);
      const match = ch.events.some(ev =>
        ev.subplace === enc.subplace && Math.abs(ev.year - enc.year) <= 1
      );
      assert.ok(
        match,
        `${enc.id} (${enc.year}, ${enc.subplace}): ${charId} lacks a matching event`
      );
    }
  }
});

test('CO_PRESENCE avoids distant regional false positives', () => {
  const forbiddenPairs = [
    ['barnabe', 'lucas'],
    ['barnabe', 'lidia'],
    ['lidia', 'priscila_aquila'],
    ['lucas', 'apolo']
  ];
  for (const [a, b] of forbiddenPairs) {
    assert.equal(
      CO_PRESENCE.get(a)?.has(b) ?? false,
      false,
      `${a} and ${b} must not be falsely linked by CO_PRESENCE`
    );
  }

  for (const [charA, neighbors] of CO_PRESENCE.entries()) {
    for (const charB of neighbors) {
      if (charA >= charB) continue;
      const shareEncounter = ENCOUNTERS.some(enc =>
        enc.chars.includes(charA) && enc.chars.includes(charB)
      );
      if (shareEncounter) continue;
      const closeEvents = ALL_EVENTS.some(evA =>
        evA.charId === charA &&
        ALL_EVENTS.some(evB =>
          evB.charId === charB &&
          evA.subplace === evB.subplace &&
          Math.abs(evA.year - evB.year) <= 2 &&
          haversineKm(SUBPLACES[evA.subplace], SUBPLACES[evB.subplace]) <= 35
        )
      );
      assert.ok(closeEvents, `${charA} and ${charB} linked without encounter or close subplace`);
    }
  }
});

test('every tour step resolves coherently without anachronisms or mismatched events', () => {
  for (const tour of TOURS) {
    for (let i = 0; i < tour.steps.length; i++) {
      const step = tour.steps[i];
      assert.ok(
        tour.chars.includes(step.char),
        `${tour.id} step ${i + 1}: ${step.char} must be in tour.chars`
      );
      const sp = SUBPLACES[step.subplace];
      const cam = CAMERAS[step.camera];
      assert.ok(sp && cam, `${tour.id} step ${i + 1}: valid subplace and camera`);
      assert.ok(
        sp.lng >= cam.minLng && sp.lng <= cam.maxLng && sp.lat >= cam.minLat && sp.lat <= cam.maxLat,
        `${tour.id} step ${i + 1}: ${step.subplace} must be inside camera ${step.camera}`
      );
      if (!step.narrativeOnly) {
        const resolved = (step.eventTitle && ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.title === step.eventTitle))
          || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.subplace === step.subplace)
          || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year);
        assert.ok(resolved, `${tour.id} step ${i + 1}: must resolve to a valid event`);
      }
    }
  }

  const viaSacra = TOURS.find(t => t.id === 'tour_via_sacra');
  assert.equal(viaSacra.steps[0].eventTitle, 'Agonia no Getsêmani e Prisão');
  assert.equal(viaSacra.steps[5].eventTitle, 'Crucificação no Gólgota');
  assert.equal(viaSacra.steps[7].eventTitle, 'Ressurreição e Túmulo Vazio');
  assert.equal(viaSacra.steps[3].narrativeOnly, true);

  const sevenChurches = TOURS.find(t => t.id === 'tour_seven_churches');
  assert.equal(sevenChurches.steps[4].char, 'joao_apostolo');
});

test('all cameras fit within MAX_MAP_ZOOM on a standard 600x400 viewport', () => {
  const WORLD_W = 1000;
  const WORLD_H = Math.round(WORLD_W * ((45.5 - 25) / ((52 - 8) * Math.cos((35 * Math.PI) / 180))));
  for (const [id, cam] of Object.entries(CAMERAS)) {
    const boxW = Math.max(1.5, ((cam.maxLng - cam.minLng) / 44) * WORLD_W);
    const boxH = Math.max(1.5, ((cam.maxLat - cam.minLat) / 20.5) * WORLD_H);
    const neededK = Math.min((600 * 0.88) / boxW, (400 * 0.88) / boxH);
    assert.ok(
      neededK <= MAX_MAP_ZOOM,
      `camera ${id} requires k=${neededK.toFixed(1)} > MAX_MAP_ZOOM=${MAX_MAP_ZOOM}`
    );
  }
});

test('character events are chronologically sorted and short labels and initials are unique', () => {
  for (const ch of CHARACTERS) {
    for (let i = 1; i < ch.events.length; i++) {
      assert.ok(
        ch.events[i].year >= ch.events[i - 1].year,
        `${ch.id} events must be sorted chronologically`
      );
    }
  }
  assert.equal(new Set(CHARACTERS.map(c => c.initials)).size, CHARACTERS.length);
  assert.equal(new Set(CHARACTERS.map(c => c.short)).size, CHARACTERS.length);
});
