import test from 'node:test';
import assert from 'node:assert/strict';
import { TOURS } from '../data/characters.js';
import { deserializeSceneHash, serializeSceneHash } from '../js/scene-url.js';

test('scene hash round-trips filters, view settings, selected event, and tour step', () => {
  const state = {
    testament: 'ot',
    viewMode: 'map',
    scaleMode: 'chrono',
    domainMin: -1500,
    domainMax: -900,
    eraId: '',
    selectedChars: new Set(['jaco', 'abraao']),
    includeTradition: false,
    showWorldContext: true,
    territoryLayer: 'divided_kingdom',
    roleFilter: 'patriarca',
    corpusFilter: 'pentateuco',
    regionFilter: 'judea',
    placeFilter: 'jerusalem',
    bookFilter: 'DAN',
    connectionCharId: 'abraao',
    routeMode: 'full',
    markerStyle: 'dots',
    activeCamera: 'fertile',
    currentYear: -1000,
    selectedEventKey: 'abraao::2',
    spotlightCharId: 'abraao',
    stepperScope: 'chrono',
    panelTab: 'radar',
    sheetMode: 'expanded',
    activeTour: { tour: TOURS[0], stepIdx: 2 }
  };

  const restored = deserializeSceneHash(serializeSceneHash(state));
  const { activeTour, ...expectedState } = state;
  assert.deepEqual(restored, {
    ...expectedState,
    selectedChars: new Set(state.selectedChars),
    tour: { id: activeTour.tour.id, step: activeTour.stepIdx }
  });
});

test('legacy links remain valid and use the expected defaults', () => {
  const restored = deserializeSceneHash('#t=ot&v=map&y=-1000&e=abraao%3A%3A2&p=jerusalem');

  assert.equal(restored.testament, 'ot');
  assert.equal(restored.viewMode, 'map');
  assert.equal(restored.currentYear, -1000);
  assert.equal(restored.placeFilter, 'jerusalem');
  assert.equal(restored.selectedEventKey, 'abraao::2');
  assert.equal(restored.scaleMode, 'events');
  assert.equal(restored.includeTradition, true);
  assert.equal(restored.territoryLayer, 'none');
});

test('invalid parameters are ignored and numeric ranges are constrained', () => {
  const restored = deserializeSceneHash(
    '#t=bad&v=bad&scale=bad&y=999999&min=-9000&max=9000&c=abraao%2Cunknown&role=invalid&book=INVALID&conn=not-a-character&route=bad&marker=bad&camera=bad&focus=unknown&step=bad&tab=bad&sheet=bad&terr=bad'
  );

  assert.equal(restored.testament, 'all');
  assert.equal(restored.viewMode, 'split');
  assert.equal(restored.scaleMode, 'events');
  assert.deepEqual(restored.selectedChars, new Set(['abraao']));
  assert.equal(restored.roleFilter, '');
  assert.equal(restored.bookFilter, '');
  assert.equal(restored.connectionCharId, '');
  assert.equal(restored.currentYear, 98);
  assert.equal(restored.domainMin, -2600);
  assert.equal(restored.domainMax, 98);
  assert.equal(restored.showWorldContext, false);
  assert.equal(restored.territoryLayer, 'none');
  assert.equal(restored.tour, null);
});

test('empty hashes are not treated as scenes and empty character selection is preserved', () => {
  assert.equal(deserializeSceneHash(''), null);
  const restored = deserializeSceneHash('#t=nt&c=&y=30');
  assert.deepEqual(restored.selectedChars, new Set());
});

test('legacy links for non-anchor characters include the character to preserve the event', () => {
  const restored = deserializeSceneHash('#t=ot&e=rute%3A%3A0&y=-1120');
  assert.equal(restored.selectedEventKey, 'rute::0');
  assert.equal(restored.selectedChars.has('rute'), true);
});
