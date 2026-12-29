import {
  CHARACTERS,
  ENCOUNTERS
} from '../data/characters.js';
import {
  PLACE_MAP,
  PLACES
} from '../data/geography.js';
import { getEventBookUsfms, buildBibleBookIndex, normalizeSearchText } from './bible-links.js';

// Flat event index and character-to-character co-presence lookup.
export const ALL_EVENTS = [];
export const CO_PRESENCE = new Map();

for (const character of CHARACTERS) {
  CO_PRESENCE.set(character.id, new Set());
  const sortedEvents = character.events.slice().sort((a, b) => a.year - b.year);
  sortedEvents.forEach((event, index) => {
    ALL_EVENTS.push({
      ...event,
      key: `${character.id}::${index}`,
      charId: character.id,
      charName: character.name,
      charShort: character.short,
      color: character.color,
      testament: character.testament,
      role: character.role,
      charCorpus: character.corpus,
      charIndex: index,
      prevEvent: index > 0 ? sortedEvents[index - 1] : null,
      bookUsfms: getEventBookUsfms(event)
    });
  });
}

export const BIBLE_BOOKS = buildBibleBookIndex(ALL_EVENTS);
export const BIBLE_BOOK_MAP = Object.fromEntries(BIBLE_BOOKS.map(book => [book.usfm, book]));

for (const encounter of ENCOUNTERS) {
  for (const firstId of encounter.chars) {
    for (const secondId of encounter.chars) {
      if (firstId !== secondId && CO_PRESENCE.has(firstId)) {
        CO_PRESENCE.get(firstId).add(secondId);
      }
    }
  }
}

for (let firstIndex = 0; firstIndex < ALL_EVENTS.length; firstIndex++) {
  for (let secondIndex = firstIndex + 1; secondIndex < ALL_EVENTS.length; secondIndex++) {
    const first = ALL_EVENTS[firstIndex];
    const second = ALL_EVENTS[secondIndex];
    if (first.charId === second.charId) continue;
    if (first.subplace === second.subplace && Math.abs(first.year - second.year) <= 2) {
      CO_PRESENCE.get(first.charId).add(second.charId);
      CO_PRESENCE.get(second.charId).add(first.charId);
    }
  }
}

export function testamentChars(testament = 'all') {
  if (testament === 'all') return CHARACTERS;
  return CHARACTERS.filter(character => character.testament === testament);
}

/**
 * @param {import('./atlas-state.js').AtlasState} state
 */
export function getFilteredData(state) {
  const visibleChars = testamentChars(state.testament).filter((character) => {
    if (!state.selectedChars.has(character.id)) return false;
    if (state.roleFilter && character.role !== state.roleFilter) return false;
    if (state.corpusFilter && !character.corpus.includes(state.corpusFilter)) return false;
    if (state.connectionCharId &&
      character.id !== state.connectionCharId &&
      !CO_PRESENCE.get(state.connectionCharId)?.has(character.id)) {
      return false;
    }
    return true;
  });
  const visibleCharIds = new Set(visibleChars.map(character => character.id));

  const visibleEvents = ALL_EVENTS.filter((event) => {
    if (!visibleCharIds.has(event.charId)) return false;
    if (event.year < state.domainMin || event.year > state.domainMax) return false;
    if (!state.includeTradition && (event.source === 'tradition' || event.dashed)) return false;
    if (state.placeFilter && event.place !== state.placeFilter) return false;
    if (state.bookFilter && !event.bookUsfms?.has(state.bookFilter)) return false;
    if (state.regionFilter) {
      const place = PLACE_MAP[event.place];
      if (!place || place.region !== state.regionFilter) return false;
    }
    return true;
  }).sort((a, b) => a.year - b.year);

  const visibleEncounters = ENCOUNTERS.map((encounter) => {
    const activeMembers = encounter.chars.filter(id => visibleCharIds.has(id));
    return { ...encounter, activeMembers, activeCount: activeMembers.length };
  }).filter((encounter) => {
    if (encounter.year < state.domainMin || encounter.year > state.domainMax) return false;
    if (encounter.activeCount < 2) return false;
    if (state.placeFilter && encounter.place !== state.placeFilter) return false;
    if (state.regionFilter) {
      const place = PLACE_MAP[encounter.place];
      if (!place || place.region !== state.regionFilter) return false;
    }
    return true;
  });

  const usedPlaceIds = new Set(visibleEvents.map(event => event.place));
  let activePlaces = PLACES.filter((place) => {
    if (state.regionFilter && place.region !== state.regionFilter) return false;
    if (state.placeFilter && place.id !== state.placeFilter) return false;
    if (state.testament === 'all') {
      if (usedPlaceIds.size > 0 && !usedPlaceIds.has(place.id)) return false;
      return true;
    }
    return place.testaments.includes(state.testament) || usedPlaceIds.has(place.id);
  });
  if (!activePlaces.length && usedPlaceIds.size > 0) {
    activePlaces = PLACES.filter(place => usedPlaceIds.has(place.id));
  }

  return { visibleChars, visibleEvents, visibleEncounters, activePlaces };
}

export function matchesCharacterFilter(character, query) {
  const q = normalizeSearchText(query);
  if (!q) return true;
  const names = [character.name, character.short, ...(character.aliases || [])];
  return names.some(name => normalizeSearchText(name).includes(q));
}

export function searchCharacters(characters, query, limit = 5) {
  const q = normalizeSearchText(query);
  if (!q) return [];
  const scored = [];
  for (let idx = 0; idx < characters.length; idx++) {
    const ch = characters[idx];
    const names = [ch.name, ch.short, ...(ch.aliases || [])].map(normalizeSearchText).filter(Boolean);
    let score = 0;
    if (names.some(n => n === q || n.split(/[\s(),;/]+/).includes(q))) {
      score = 4;
    } else if (names.some(n => n.startsWith(q))) {
      score = 3;
    } else if (names.some(n => n.includes(q))) {
      score = 2;
    } else if (
      normalizeSearchText(ch.bio).includes(q) ||
      normalizeSearchText(ch.nameNote || '').includes(q)
    ) {
      score = 1;
    }
    if (score > 0) scored.push({ ch, score, idx });
  }
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, limit).map(entry => entry.ch);
}

export function getStepperList(visibleEvents, state) {
  if (!visibleEvents.length) return [];
  const current = visibleEvents.find(event => event.key === state.selectedEventKey);
  if (state.stepperScope === 'char' && current) {
    return visibleEvents
      .filter(event => event.charId === current.charId)
      .sort((a, b) => a.year - b.year);
  }
  return visibleEvents
    .slice()
    .sort((a, b) => a.year - b.year || a.charName.localeCompare(b.charName));
}
