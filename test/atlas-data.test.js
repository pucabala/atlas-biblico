import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTERS,
  CHAR_MAP,
  CORPUS_LIST,
  DID_YOU_KNOW,
  ENCOUNTERS,
  ROLE_ICONS,
  ROLES,
  TOURS
} from '../data/characters.js';
import {
  CAMERAS,
  ERAS,
  PLACE_MAP,
  PLACES,
  PRESETS,
  REGIONS,
  SUBPLACES,
  WORLD_EVENTS
} from '../data/geography.js';
import {
  matchesCharacterFilter,
  searchCharacters
} from '../js/atlas-selectors.js';
import {
  TERRITORY_LAYERS,
  TERRITORY_LAYER_IDS
} from '../data/territories.js';
import { BIBLICAL_FEASTS } from '../data/feasts.js';
import { parseBibleRefs } from '../js/bible-links.js';

function assertUniqueIds(items, label) {
  const ids = items.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length, `${label} must have unique IDs`);
}

function assertValidCoordinates(item, label) {
  assert.ok(Number.isFinite(item.lat), `${label} latitude must be finite`);
  assert.ok(item.lat >= -90 && item.lat <= 90, `${label} latitude must be in range`);
  assert.ok(Number.isFinite(item.lng), `${label} longitude must be finite`);
  assert.ok(item.lng >= -180 && item.lng <= 180, `${label} longitude must be in range`);
}

test('catalog sizes match the published atlas scope', () => {
  assert.equal(CHARACTERS.length, 90);
  assert.equal(CHARACTERS.filter(({ testament }) => testament === 'ot').length, 51);
  assert.equal(CHARACTERS.filter(({ testament }) => testament === 'nt').length, 39);
  assert.equal(PLACES.length, 24);
  assert.equal(TOURS.length, 20);
});

test('Paul shipwreck events distinguish the three unlocated accounts from Malta', () => {
  const paul = CHAR_MAP.paulo;
  const priorWrecks = paul.events.find(event => event.title === 'Relata três naufrágios anteriores');
  const maltaWreck = paul.events.find(event => event.title === 'Naufrágio em Malta (Melite)');

  assert.ok(priorWrecks);
  assert.equal(priorWrecks.ref, '2 Coríntios 2:13; 7:5; 11:25');
  assert.equal(priorWrecks.locationNote, 'contexto aproximado da carta; naufrágios sem local conhecido');
  assert.equal(priorWrecks.subplace, 'macedonia');
  assert.ok(priorWrecks.approx);

  assert.ok(maltaWreck);
  assert.equal(maltaWreck.ref, 'Atos 27:39-44; 28:1-10');
  assert.equal(maltaWreck.subplace, 'malta');
  assert.equal(maltaWreck.year, 60);
  assert.ok(maltaWreck.approx);
});

test('characters have unique initials and at least two events each', () => {
  const initials = CHARACTERS.map(({ initials }) => initials);
  assert.equal(new Set(initials).size, initials.length, 'character initials must be unique');
  for (const ch of CHARACTERS) {
    assert.ok(ch.events.length >= 2, `${ch.id} should have at least 2 events`);
  }
});

test('world context events have unique IDs, valid coordinates and metadata', () => {
  assert.ok(WORLD_EVENTS.length >= 10);
  assertUniqueIds(WORLD_EVENTS, 'world events');
  for (const item of WORLD_EVENTS) {
    assert.ok(Number.isFinite(item.year), `${item.id} year must be finite`);
    assertValidCoordinates(item, `WorldEvent ${item.id}`);
    assert.ok(item.lng >= 8 && item.lng <= 52 && item.lat >= 25 && item.lat <= 45.5, `${item.id} coords out of map bounds`);
    assert.ok(item.title && item.short && item.region && item.desc, `${item.id} metadata must be complete`);
  }
});

test('DID_YOU_KNOW cards resolve to a real event inside their target camera', () => {
  for (const item of DID_YOU_KNOW) {
    const yearMatches = (CHAR_MAP[item.selectChar]?.events || []).filter(e => e.year === item.selectYear);
    if (yearMatches.length > 1) {
      assert.ok(item.selectTitle, `${item.id} has multiple events in ${item.selectYear} and must specify selectTitle`);
    }
    const ev = yearMatches.find(e => !item.selectTitle || e.title === item.selectTitle);
    assert.ok(ev, `${item.id} must resolve to an exact event`);
    const sp = SUBPLACES[ev.subplace];
    const cam = CAMERAS[item.camera];
    assert.ok(sp && cam, `${item.id} must reference valid subplace and camera`);
    assert.ok(
      cam.maxLng - cam.minLng >= 0.5,
      `${item.id}: camera ${item.camera} is too narrow for a standalone Nota Histórica`
    );
    assert.ok(
      sp.lng >= cam.minLng && sp.lng <= cam.maxLng && sp.lat >= cam.minLat && sp.lat <= cam.maxLat,
      `${item.id}: ${ev.subplace} outside camera ${item.camera}`
    );
  }
});

test('primary catalogs have unique IDs and matching lookup maps', () => {
  assertUniqueIds(CHARACTERS, 'characters');
  assertUniqueIds(PLACES, 'places');
  assertUniqueIds(REGIONS, 'regions');
  assertUniqueIds(ENCOUNTERS, 'encounters');
  assertUniqueIds(TOURS, 'tours');

  assert.deepEqual(Object.keys(CHAR_MAP).sort(), CHARACTERS.map(({ id }) => id).sort());
  assert.deepEqual(Object.keys(PLACE_MAP).sort(), PLACES.map(({ id }) => id).sort());
});

test('geography has valid regions, coordinates, and canonical parent places', () => {
  const regionIds = new Set(REGIONS.map(({ id }) => id));

  for (const place of PLACES) {
    assert.ok(regionIds.has(place.region), `${place.id} must refer to a known region`);
    assertValidCoordinates(place, `Place ${place.id}`);
  }

  for (const [id, subplace] of Object.entries(SUBPLACES)) {
    assert.ok(PLACE_MAP[subplace.place], `Subplace ${id} must refer to a known place`);
    assertValidCoordinates(subplace, `Subplace ${id}`);
  }
});

test('characters and events have valid metadata and geography references', () => {
  const sources = new Set(['bible', 'tradition']);

  for (const character of CHARACTERS) {
    assert.ok(['ot', 'nt'].includes(character.testament), `${character.id} must have a valid testament`);
    assert.ok(ROLES[character.testament].some(({ id }) => id === character.role), `${character.id} must have a role in its testament`);
    assert.ok(ROLE_ICONS[character.icon], `${character.id} must use a known icon`);
    assert.ok(Array.isArray(character.corpus) && character.corpus.length > 0, `${character.id} must have a corpus`);
    for (const corpusId of character.corpus) {
      assert.ok(CORPUS_LIST[character.testament].some(({ id }) => id === corpusId), `${character.id} must refer to a known corpus`);
    }

    assert.ok(character.events.length > 0, `${character.id} must have at least one event`);
    for (const event of character.events) {
      assert.ok(Number.isFinite(event.year), `${character.id} event year must be finite`);
      assert.ok(event.title && event.desc && event.ref, `${character.id} events must have title, description, and reference`);
      assert.ok(sources.has(event.source), `${character.id} event source must be recognized`);
      assert.ok(PLACE_MAP[event.place], `${character.id} event must refer to a known place`);
      assert.ok(SUBPLACES[event.subplace], `${character.id} event must refer to a known subplace`);
      assert.equal(
        SUBPLACES[event.subplace].place,
        event.place,
        `${character.id} event "${event.title}" subplace must belong to its place`
      );
      assert.ok(
        PLACE_MAP[event.place].testaments.includes(character.testament),
        `${character.id} event "${event.title}" place ${event.place} must include testament ${character.testament}`
      );
    }
  }
});

test('encounters refer to existing characters and consistent places', () => {
  for (const encounter of ENCOUNTERS) {
    assert.ok(Number.isFinite(encounter.year), `${encounter.id} year must be finite`);
    assert.ok(PLACE_MAP[encounter.place], `${encounter.id} must refer to a known place`);
    assert.ok(SUBPLACES[encounter.subplace], `${encounter.id} must refer to a known subplace`);
    assert.equal(SUBPLACES[encounter.subplace].place, encounter.place, `${encounter.id} subplace must belong to its place`);
    if (encounter.testament) {
      assert.ok(
        PLACE_MAP[encounter.place].testaments.includes(encounter.testament),
        `${encounter.id} place ${encounter.place} must include testament ${encounter.testament}`
      );
    }
    assert.ok(encounter.chars.length >= 2, `${encounter.id} must include at least two characters`);
    assert.equal(new Set(encounter.chars).size, encounter.chars.length, `${encounter.id} must not repeat characters`);
    for (const characterId of encounter.chars) {
      assert.ok(CHAR_MAP[characterId], `${encounter.id} must refer to known character ${characterId}`);
    }
  }
});

test('presets, tours, curiosities, eras, and camera references resolve', () => {
  for (const [testament, presets] of Object.entries(PRESETS)) {
    assert.ok(['ot', 'nt', 'all'].includes(testament), `${testament} must be a supported preset group`);
    for (const preset of presets) {
      assert.ok(CAMERAS[preset.camera], `${preset.id} must refer to a known camera`);
      for (const characterId of preset.chars) {
        assert.ok(CHAR_MAP[characterId], `${preset.id} must refer to known character ${characterId}`);
      }
      if (preset.place) assert.ok(PLACE_MAP[preset.place], `${preset.id} must refer to a known place`);
    }
  }

  for (const tour of TOURS) {
    for (const characterId of tour.chars) {
      assert.ok(CHAR_MAP[characterId], `${tour.id} must refer to known character ${characterId}`);
    }
    assert.ok(tour.steps.length > 0, `${tour.id} must have steps`);
    for (const step of tour.steps) {
      assert.ok(Number.isFinite(step.year), `${tour.id} step year must be finite`);
      assert.ok(CHAR_MAP[step.char], `${tour.id} step must refer to known character ${step.char}`);
      assert.ok(PLACE_MAP[step.place], `${tour.id} step must refer to a known place`);
      assert.ok(SUBPLACES[step.subplace], `${tour.id} step must refer to a known subplace`);
      assert.equal(SUBPLACES[step.subplace].place, step.place, `${tour.id} step subplace must belong to its place`);
      assert.ok(CAMERAS[step.camera], `${tour.id} step must refer to a known camera`);
    }
  }

  assert.ok(DID_YOU_KNOW.length >= 20, 'DID_YOU_KNOW must have at least 20 daily items');
  for (const item of DID_YOU_KNOW) {
    assert.ok(CAMERAS[item.camera], `${item.id} must refer to a known camera`);
    assert.ok(CHAR_MAP[item.selectChar], `${item.id} must select a known character`);
    assert.ok(
      CHAR_MAP[item.selectChar].events.some(ev => ev.year === item.selectYear),
      `${item.id} selectChar/selectYear must match an existing event`
    );
    for (const characterId of item.chars) {
      assert.ok(CHAR_MAP[characterId], `${item.id} must refer to known character ${characterId}`);
    }
  }

  for (const [testament, eras] of Object.entries(ERAS)) {
    assert.ok(['ot', 'nt', 'all'].includes(testament), `${testament} must be a supported era group`);
    assertUniqueIds(eras, `${testament} eras`);
    for (const era of eras) {
      assert.ok(Number.isFinite(era.start) && Number.isFinite(era.end), `${era.id} must have finite bounds`);
      assert.ok(era.start <= era.end, `${era.id} start must not be after its end`);
    }
  }
});

test('character aliases and prioritized search cover biblical name changes', () => {
  for (const ch of CHARACTERS) {
    if (ch.aliases !== undefined) {
      assert.ok(Array.isArray(ch.aliases) && ch.aliases.length > 0, `${ch.id} aliases must be non-empty array`);
      for (const alias of ch.aliases) {
        assert.ok(typeof alias === 'string' && alias.trim().length > 0, `${ch.id} alias must be non-empty string`);
      }
    }
    if (ch.nameNote !== undefined) {
      assert.ok(typeof ch.nameNote === 'string' && ch.nameNote.trim().length > 0, `${ch.id} nameNote must be non-empty string`);
    }
  }

  const filterCases = [
    ['abraao', 'Abrão'],
    ['sara', 'Sarai'],
    ['pedro', 'Cefas'],
    ['ester', 'Hadassa'],
    ['daniel', 'Beltessazar'],
    ['sadraque_mesaque_abedenego', 'Hananias'],
    ['gideao', 'Jerubaal'],
    ['tome', 'Dídimo']
  ];
  for (const [id, query] of filterCases) {
    assert.equal(matchesCharacterFilter(CHAR_MAP[id], query), true, `${id} should match filter "${query}"`);
  }

  assert.equal(searchCharacters(CHARACTERS, 'Levi', 5)[0]?.id, 'mateus');
  assert.equal(searchCharacters(CHARACTERS, 'Israel', 5)[0]?.id, 'jaco');
  assert.equal(searchCharacters(CHARACTERS, 'Abrão', 5)[0]?.id, 'abraao');
  assert.equal(searchCharacters(CHARACTERS, 'Sarai', 5)[0]?.id, 'sara');
});

test('territory layers have valid polygons, labels, and metadata', () => {
  assert.deepEqual(TERRITORY_LAYER_IDS, ['none', 'nt_provinces', 'divided_kingdom', 'twelve_tribes']);
  for (const id of ['nt_provinces', 'divided_kingdom', 'twelve_tribes']) {
    const layer = TERRITORY_LAYERS[id];
    assert.ok(layer && layer.label && layer.shortLabel && layer.period && layer.note, `${id} metadata complete`);
    assert.ok(layer.regions.length >= 8, `${id} should have >= 8 regions`);
    assertUniqueIds(layer.regions, `${id} regions`);
    for (const reg of layer.regions) {
      assert.ok(reg.name && reg.short && reg.desc && reg.color && reg.stroke, `${id}/${reg.id} fields complete`);
      assert.ok(Array.isArray(reg.coords) && reg.coords.length >= 8 && reg.coords.length % 2 === 0, `${id}/${reg.id} valid coords`);
      for (let i = 0; i < reg.coords.length; i += 2) {
        const lng = reg.coords[i], lat = reg.coords[i + 1];
        assert.ok(Number.isFinite(lng) && lng >= 33 && lng <= 38, `${id}/${reg.id} lng in range: ${lng}`);
        assert.ok(Number.isFinite(lat) && lat >= 29 && lat <= 35, `${id}/${reg.id} lat in range: ${lat}`);
      }
      assert.ok(Array.isArray(reg.labelPos) && reg.labelPos.length === 2, `${id}/${reg.id} labelPos`);
      assert.ok(Number.isFinite(reg.labelPos[0]) && Number.isFinite(reg.labelPos[1]), `${id}/${reg.id} finite labelPos`);
    }
  }
});

test('biblical feasts catalog resolves every YouVersion link and map jump event', () => {
  assert.equal(BIBLICAL_FEASTS.length, 7);
  assertUniqueIds(BIBLICAL_FEASTS, 'biblical feasts');
  assert.equal(BIBLICAL_FEASTS.filter(f => f.season === 'spring').length, 4);
  assert.equal(BIBLICAL_FEASTS.filter(f => f.season === 'autumn').length, 3);
  assert.equal(BIBLICAL_FEASTS.filter(f => f.pilgrimage).length, 4);

  for (const feast of BIBLICAL_FEASTS) {
    assert.ok(feast.name && feast.hebrew && feast.hebrewDate && feast.approxSeason, `${feast.id} metadata`);
    assert.ok(feast.otMeaning && feast.ntConnection, `${feast.id} theology notes`);
    assert.ok(parseBibleRefs(feast.otRef).length > 0, `${feast.id} otRef YouVersion link`);
    assert.ok(parseBibleRefs(feast.ntRef).length > 0, `${feast.id} ntRef YouVersion link`);
    const ch = CHAR_MAP[feast.jump.charId];
    assert.ok(ch, `${feast.id} jump char exists`);
    const target = ch.events.find(e =>
      e.year === feast.jump.year &&
      (!feast.jump.titleMatch || e.title.toLowerCase().includes(feast.jump.titleMatch.toLowerCase()))
    );
    assert.ok(target, `${feast.id} jump resolves to an exact event`);
  }
});
