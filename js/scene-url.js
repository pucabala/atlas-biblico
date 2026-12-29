import {
  CHARACTERS,
  CHAR_MAP,
  CORPUS_LIST,
  ROLES,
  TOURS
} from '../data/characters.js';
import {
  CAMERAS,
  ERAS,
  PLACE_MAP,
  PRESETS,
  REGIONS
} from '../data/geography.js';
import { BOOK_DISPLAY } from './bible-links.js';
import { TERRITORY_LAYER_IDS } from '../data/territories.js';

const TESTAMENTS = ['ot', 'nt', 'all'];
const VIEW_MODES = ['timeline', 'split', 'map'];
const SCALE_MODES = ['events', 'chrono'];
const ROUTE_MODES = ['trail', 'full'];
const MARKER_STYLES = ['icons', 'initials', 'dots'];
const PANEL_TABS = ['details', 'radar', 'encounters'];
const STEPPER_SCOPES = ['char', 'chrono'];
const SHEET_MODES = ['collapsed', 'peek', 'expanded'];
const EVENT_KEYS = new Set(CHARACTERS.flatMap(character =>
  character.events
    .slice()
    .sort((a, b) => a.year - b.year)
    .map((_, index) => `${character.id}::${index}`)
));

function enumValue(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function integerValue(value) {
  if (value === null || !/^-?\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function serializeSceneHash(state) {
  const params = new URLSearchParams();
  params.set('t', state.testament);
  params.set('v', state.viewMode);
  params.set('scale', state.scaleMode);
  params.set('y', String(Math.round(state.currentYear)));
  params.set('min', String(state.domainMin));
  params.set('max', String(state.domainMax));
  params.set('era', state.eraId || '');
  params.set('c', [...state.selectedChars].sort().join(','));
  params.set('trad', state.includeTradition ? '1' : '0');
  params.set('route', state.routeMode);
  params.set('marker', state.markerStyle);
  params.set('camera', state.activeCamera);
  params.set('step', state.stepperScope);
  params.set('tab', state.panelTab);
  params.set('sheet', state.sheetMode);

  if (state.selectedEventKey) params.set('e', state.selectedEventKey);
  if (state.roleFilter) params.set('role', state.roleFilter);
  if (state.corpusFilter) params.set('corpus', state.corpusFilter);
  if (state.regionFilter) params.set('region', state.regionFilter);
  if (state.placeFilter) params.set('p', state.placeFilter);
  if (state.bookFilter) params.set('book', state.bookFilter);
  if (state.connectionCharId) params.set('conn', state.connectionCharId);
  if (state.spotlightCharId) params.set('focus', state.spotlightCharId);
  if (state.showWorldContext) params.set('world', '1');
  if (state.territoryLayer && state.territoryLayer !== 'none') params.set('terr', state.territoryLayer);
  if (state.activeTour) {
    params.set('tour', state.activeTour.tour.id);
    params.set('tourStep', String(state.activeTour.stepIdx));
  }

  return `#${params.toString()}`;
}

export function deserializeSceneHash(hash) {
  const value = String(hash || '').replace(/^#/, '');
  if (!value) return null;

  const params = new URLSearchParams(value);
  const testament = enumValue(params.get('t'), TESTAMENTS, 'all');
  const defaultEra = ERAS[testament][0];
  const eraId = params.get('era');
  const era = ERAS[testament].find(item => item.id === eraId);
  const min = integerValue(params.get('min'));
  const max = integerValue(params.get('max'));
  const hasValidCustomDomain = min !== null && max !== null
    && min >= -2600 && max <= 100 && min < max;
  const domainMin = hasValidCustomDomain ? min : (era || defaultEra).start;
  const domainMax = hasValidCustomDomain ? max : (era || defaultEra).end;
  const currentYear = integerValue(params.get('y'));
  const fallbackChars = PRESETS[testament][0].chars;
  const selectedChars = params.has('c')
    ? new Set(params.get('c').split(',').filter(id => CHAR_MAP[id]))
    : new Set(fallbackChars);
  const selectedEventKey = params.get('e');
  const placeFilter = params.get('p') || params.get('place') || '';
  const rawBook = String(params.get('book') || '').trim().toUpperCase();
  const bookFilter = BOOK_DISPLAY[rawBook] ? rawBook : '';
  const roleFilter = params.get('role') || '';
  const corpusFilter = params.get('corpus') || '';
  const connectionCharId = params.get('conn') || '';
  const selectedEventCharacter = selectedEventKey?.split('::')[0];
  const availableRoles = testament === 'all' ? [...ROLES.ot, ...ROLES.nt] : ROLES[testament];
  const availableCorpus = testament === 'all' ? [...CORPUS_LIST.ot, ...CORPUS_LIST.nt] : CORPUS_LIST[testament];
  const place = PLACE_MAP[placeFilter];
  const eventCharacter = CHAR_MAP[selectedEventCharacter];
  if (
    !params.has('c') &&
    EVENT_KEYS.has(selectedEventKey) &&
    eventCharacter &&
    (testament === 'all' || eventCharacter.testament === testament)
  ) {
    selectedChars.add(selectedEventCharacter);
  }

  const scene = {
    testament,
    viewMode: enumValue(params.get('v'), VIEW_MODES, 'split'),
    scaleMode: enumValue(params.get('scale') || params.get('s'), SCALE_MODES, 'events'),
    domainMin,
    domainMax,
    eraId: era && era.start === domainMin && era.end === domainMax ? era.id : '',
    selectedChars,
    includeTradition: params.get('trad') !== '0',
    showWorldContext: params.get('world') === '1',
    territoryLayer: enumValue(params.get('terr'), TERRITORY_LAYER_IDS, 'none'),
    roleFilter: availableRoles.some(item => item.id === roleFilter) ? roleFilter : '',
    corpusFilter: availableCorpus.some(item => item.id === corpusFilter) ? corpusFilter : '',
    regionFilter: REGIONS.some(item => item.id === params.get('region')) ? params.get('region') : '',
    placeFilter: place && (testament === 'all' || place.testaments.includes(testament)) ? placeFilter : '',
    bookFilter,
    connectionCharId: CHAR_MAP[connectionCharId]
      && (testament === 'all' || CHAR_MAP[connectionCharId].testament === testament)
      ? connectionCharId
      : '',
    routeMode: enumValue(params.get('route'), ROUTE_MODES, 'trail'),
    markerStyle: enumValue(params.get('marker'), MARKER_STYLES, 'icons'),
    activeCamera: CAMERAS[params.get('camera') || params.get('cam')]
      ? (params.get('camera') || params.get('cam'))
      : PRESETS[testament][0].camera,
    currentYear: currentYear === null
      ? Math.max(domainMin, Math.min(domainMax, testament === 'ot' ? -1003 : 30))
      : Math.max(domainMin, Math.min(domainMax, currentYear)),
    selectedEventKey: EVENT_KEYS.has(selectedEventKey)
      && selectedChars.has(selectedEventCharacter)
      && eventCharacter
      && (testament === 'all' || eventCharacter.testament === testament)
      ? selectedEventKey
      : null,
    spotlightCharId: CHAR_MAP[params.get('focus')]
      && (testament === 'all' || CHAR_MAP[params.get('focus')].testament === testament)
      ? params.get('focus')
      : null,
    stepperScope: enumValue(params.get('step'), STEPPER_SCOPES, 'char'),
    panelTab: enumValue(params.get('tab'), PANEL_TABS, 'details'),
    sheetMode: enumValue(params.get('sheet'), SHEET_MODES, 'peek'),
    tour: null
  };

  const tour = TOURS.find(item => item.id === params.get('tour'));
  if (tour) {
    const step = integerValue(params.get('tourStep'));
    scene.tour = {
      id: tour.id,
      step: step === null ? 0 : Math.max(0, Math.min(tour.steps.length - 1, step))
    };
  }

  return scene;
}
