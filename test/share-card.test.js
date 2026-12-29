import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_THEMES, buildWhatsAppShareUrl, computeCardMediaLayout, resolveSvgCssVars } from '../js/share-card.js';

const REQUIRED_SVG_TOKENS = [
  '--tl-bg',
  '--tl-band-alt',
  '--tl-grid',
  '--tl-grid-v',
  '--tl-border',
  '--map-sea-1',
  '--map-sea-2',
  '--map-land',
  '--map-land-stroke',
  '--map-coast-halo',
  '--map-grid',
  '--map-lake',
  '--map-river',
  '--route-halo',
  '--city-halo',
  '--city-ink',
  '--map-fertile',
  '--map-desert',
  '--map-mountain',
  '--map-ridge',
  '--map-road',
  '--map-region-ink',
  '--map-coord-ink'
];

test('CARD_THEMES defines complete distinct light and dark SVG palettes', () => {
  for (const token of REQUIRED_SVG_TOKENS) {
    assert.ok(CARD_THEMES.light.svgVars[token], `missing light token ${token}`);
    assert.ok(CARD_THEMES.dark.svgVars[token], `missing dark token ${token}`);
  }
  assert.notEqual(CARD_THEMES.light.bgStart, CARD_THEMES.dark.bgStart);
  assert.notEqual(CARD_THEMES.light.svgVars['--map-sea-1'], CARD_THEMES.dark.svgVars['--map-sea-1']);
  assert.notEqual(CARD_THEMES.light.svgVars['--map-land'], CARD_THEMES.dark.svgVars['--map-land']);
});

test('resolveSvgCssVars replaces known tokens and leaves unknown tokens untouched', () => {
  const sample = '<svg><stop style="stop-color: var(--map-sea-1)"/><path fill="var(--map-land)" stroke="var(--unknown-token)"/></svg>';
  const lightXml = resolveSvgCssVars(sample, CARD_THEMES.light.svgVars);
  const darkXml = resolveSvgCssVars(sample, CARD_THEMES.dark.svgVars);

  assert.ok(lightXml.includes(`stop-color: ${CARD_THEMES.light.svgVars['--map-sea-1']}`));
  assert.ok(lightXml.includes(`fill="${CARD_THEMES.light.svgVars['--map-land']}"`));
  assert.ok(lightXml.includes('var(--unknown-token)'));

  assert.ok(darkXml.includes(`stop-color: ${CARD_THEMES.dark.svgVars['--map-sea-1']}`));
  assert.ok(darkXml.includes(`fill="${CARD_THEMES.dark.svgVars['--map-land']}"`));
  assert.ok(darkXml.includes('var(--unknown-token)'));
});

test('computeCardMediaLayout produces valid split, stacked and map-only geometries', () => {
  const sqOnly = computeCardMediaLayout('square', false, 932);
  assert.equal(sqOnly.mode, 'map_only');
  assert.equal(sqOnly.illustration, null);
  assert.equal(sqOnly.map.w, 932);

  const sqBoth = computeCardMediaLayout('square', true, 932);
  assert.equal(sqBoth.mode, 'split');
  assert.ok(sqBoth.illustration.w > 300 && sqBoth.map.w > 450);
  assert.ok(sqBoth.illustration.x + sqBoth.illustration.w < sqBoth.map.x);

  const stBoth = computeCardMediaLayout('story', true, 932);
  assert.equal(stBoth.mode, 'stacked');
  assert.ok(stBoth.illustration.h > 400 && stBoth.map.h > 300);
  assert.ok(stBoth.illustration.y + stBoth.illustration.h < stBoth.map.y);
});

test('buildWhatsAppShareUrl encodes text and link cleanly', () => {
  const url = buildWhatsAppShareUrl('Jeremias × Daniel', 'https://pucabala.github.io/atlas-biblico/#t=ot');
  assert.ok(url.startsWith('https://api.whatsapp.com/send?text='));
  assert.ok(url.includes(encodeURIComponent('Jeremias × Daniel')));
  assert.ok(url.includes(encodeURIComponent('https://pucabala.github.io/atlas-biblico/#t=ot')));
});
