import { PRESETS } from '../data/geography.js';

/**
 * @typedef {Object} AtlasState
 * @property {'ot'|'nt'|'all'} testament
 * @property {'timeline'|'split'|'map'} viewMode
 * @property {'events'|'chrono'} scaleMode
 * @property {string} eraId
 * @property {number} domainMin
 * @property {number} domainMax
 * @property {Set<string>} selectedChars
 * @property {boolean} includeTradition
 * @property {boolean} showWorldContext
 * @property {?string} selectedWorldEventId
 * @property {'none'|'nt_provinces'|'divided_kingdom'|'twelve_tribes'} territoryLayer
 * @property {string} roleFilter
 * @property {string} corpusFilter
 * @property {string} regionFilter
 * @property {string} placeFilter
 * @property {string} bookFilter
 * @property {string} connectionCharId
 * @property {'trail'|'full'} routeMode
 * @property {'icons'|'initials'|'dots'} markerStyle
 * @property {string} activeCamera
 * @property {number} currentYear
 * @property {boolean} playing
 * @property {number} speedIdx
 * @property {'details'|'radar'|'encounters'} panelTab
 * @property {?string} selectedEventKey
 * @property {?string} spotlightCharId
 * @property {'char'|'chrono'} stepperScope
 * @property {?string} pulseKey
 * @property {number} dykIdx
 * @property {?Object} activeTour
 * @property {'collapsed'|'peek'|'expanded'} sheetMode
 */

/** @returns {AtlasState} */
export function createAtlasState() {
  return {
    testament: 'all',
    viewMode: 'split',
    scaleMode: 'events',
    eraId: 'all_bible',
    domainMin: -2600,
    domainMax: 98,
    selectedChars: new Set(PRESETS.all[0].chars),
    includeTradition: true,
    showWorldContext: false,
    selectedWorldEventId: null,
    territoryLayer: 'none',
    roleFilter: '',
    corpusFilter: '',
    regionFilter: '',
    placeFilter: '',
    bookFilter: '',
    connectionCharId: '',
    routeMode: 'trail',
    markerStyle: 'icons',
    activeCamera: 'panoramic',
    currentYear: 30,
    playing: false,
    speedIdx: 0,
    panelTab: 'details',
    selectedEventKey: null,
    spotlightCharId: null,
    stepperScope: 'char',
    pulseKey: null,
    dykIdx: 0,
    activeTour: null,
    sheetMode: 'peek'
  };
}
