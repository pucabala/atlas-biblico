import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, ENCOUNTERS } from '../data/characters.js';
import { PLACE_MAP } from '../data/geography.js';
import { createAtlasState } from '../js/atlas-state.js';
import {
  ALL_EVENTS,
  BIBLE_BOOK_MAP,
  getFilteredData,
  getStepperList
} from '../js/atlas-selectors.js';

test('atlas state factories do not share mutable character selections', () => {
  const first = createAtlasState();
  const second = createAtlasState();

  first.selectedChars.clear();
  assert.notDeepEqual(first.selectedChars, second.selectedChars);
  assert.ok(second.selectedChars.size > 0);
});

test('selectors apply character, date, place, region, and source filters', () => {
  const character = CHARACTERS.find(item => item.events.some(event => event.source === 'tradition' || event.dashed));
  assert.ok(character);

  const state = createAtlasState();
  state.selectedChars = new Set([character.id]);
  state.domainMin = Math.min(...character.events.map(event => event.year));
  state.domainMax = Math.max(...character.events.map(event => event.year));
  state.roleFilter = character.role;
  state.corpusFilter = character.corpus[0];
  state.includeTradition = false;
  const result = getFilteredData(state);

  assert.deepEqual(result.visibleChars.map(item => item.id), [character.id]);
  assert.ok(result.visibleEvents.length > 0);
  assert.ok(result.visibleEvents.every(event =>
    event.charId === character.id && event.source !== 'tradition' && !event.dashed
  ));

  const event = result.visibleEvents[0];
  state.placeFilter = event.place;
  state.regionFilter = PLACE_MAP[event.place].region;
  const locationFiltered = getFilteredData(state);
  assert.ok(locationFiltered.visibleEvents.length > 0);
  assert.ok(locationFiltered.visibleEvents.every(item => item.place === state.placeFilter));
  assert.ok(locationFiltered.activePlaces.some(place => place.id === state.placeFilter));
});

test('encounter filtering requires two selected participants and respects the date domain', () => {
  const encounter = ENCOUNTERS[0];
  const state = createAtlasState();
  state.selectedChars = new Set(encounter.chars);
  state.domainMin = encounter.year;
  state.domainMax = encounter.year;
  state.placeFilter = encounter.place;

  const result = getFilteredData(state);
  const visible = result.visibleEncounters.find(item => item.id === encounter.id);
  assert.ok(visible);
  assert.equal(visible.activeCount, encounter.chars.length);

  state.selectedChars.delete(encounter.chars[1]);
  assert.ok(!getFilteredData(state).visibleEncounters.some(item => item.id === encounter.id));
});

test('stepper returns the selected character sequence or chronological ordering', () => {
  const events = ALL_EVENTS.slice(0, 8).reverse();
  const selected = events[0];
  const state = createAtlasState();
  state.selectedEventKey = selected.key;
  state.stepperScope = 'char';
  const characterEvents = getStepperList(events, state);

  assert.ok(characterEvents.every(event => event.charId === selected.charId));
  assert.deepEqual(characterEvents.map(event => event.year), characterEvents.map(event => event.year).slice().sort((a, b) => a - b));

  state.stepperScope = 'chrono';
  const chronologicalEvents = getStepperList(events, state);
  assert.deepEqual(
    chronologicalEvents,
    events.slice().sort((a, b) => a.year - b.year || a.charName.localeCompare(b.charName))
  );
});

test('NT activePlaces includes moabe and neguebe for John the Baptist and Philip', () => {
  const state = createAtlasState();
  state.testament = 'nt';
  state.selectedChars = new Set(['joao_batista', 'filipe']);
  state.domainMin = -6;
  state.domainMax = 98;

  const result = getFilteredData(state);
  const activePlaceIds = new Set(result.activePlaces.map(place => place.id));
  assert.ok(activePlaceIds.has('moabe'));
  assert.ok(activePlaceIds.has('neguebe'));
  assert.ok(result.visibleEvents.every(event => activePlaceIds.has(event.place)));
});

test('bookFilter restricts visibleEvents to the selected Bible book', () => {
  const actBook = BIBLE_BOOK_MAP.ACT;
  assert.ok(actBook && actBook.count > 0);
  const state = createAtlasState();
  state.testament = 'nt';
  state.selectedChars = new Set(actBook.charIds);
  state.domainMin = -6;
  state.domainMax = 98;
  state.bookFilter = 'ACT';

  const result = getFilteredData(state);
  assert.ok(result.visibleEvents.length > 0);
  assert.ok(result.visibleEvents.every(ev => ev.bookUsfms.has('ACT')));
});
