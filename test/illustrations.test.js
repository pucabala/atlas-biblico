import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { TOURS } from '../data/characters.js';
import { WORLD_EVENTS } from '../data/geography.js';
import {
  ILLUSTRATIONS,
  getIllustrationForTour,
  getIllustrationForEvent,
  getIllustrationForTourStep,
  getIllustrationForWorldEvent
} from '../data/illustrations.js';

test('every illustration points to a real compact WebP asset with complete metadata', async () => {
  const entries = Object.values(ILLUSTRATIONS);
  assert.ok(entries.length >= 55, `expected >= 55 plates, got ${entries.length}`);
  for (const ill of entries) {
    assert.ok(ill.id && ill.title && ill.artist && ill.year && ill.license, `incomplete metadata for ${ill.id}`);
    assert.ok(ill.file.endsWith('.webp'), `${ill.id} must be WebP`);
    const fileUrl = new URL(`../${ill.file.replace(/^\.\//, '')}`, import.meta.url);
    const info = await stat(fileUrl);
    assert.ok(info.size > 1000 && info.size < 200 * 1024, `${ill.id} size out of bounds: ${info.size}`);
  }
});

test('all 11 guided tours resolve to a valid Gustave Doré engraving', () => {
  assert.equal(TOURS.length, 11);
  for (const tour of TOURS) {
    const ill = getIllustrationForTour(tour.id);
    assert.ok(ill && ill.artist === 'Gustave Doré', `missing illustration for tour ${tour.id}`);
    assert.ok(getIllustrationForTourStep(tour, 0), `missing step illustration for tour ${tour.id}`);
  }
});

test('world context milestones expose Doré engravings where curated', () => {
  assert.ok(WORLD_EVENTS.some(w => w.id === 'we_babel'));
  assert.ok(WORLD_EVENTS.some(w => w.id === 'we_maccabees'));
  assert.equal(getIllustrationForWorldEvent('we_babel')?.id, 'tower_babel');
  assert.equal(getIllustrationForWorldEvent('we_maccabees')?.id, 'maccabean_revolt');
});

test('iconic events resolve to their dedicated engraving', () => {
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Sermão da Montanha' })?.id, 'sermon_mount');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'A Mulher Samaritana no Poço de Jacó' })?.id, 'samaritan_woman');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'A Transfiguração' })?.id, 'transfiguration');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Santa Ceia (Última Ceia no Cenáculo)' })?.id, 'last_supper');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Agonia no Getsêmani e Prisão' })?.id, 'gethsemane_kiss');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Crucificação e Ressurreição no Gólgota' })?.id, 'crucifixion');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Ascensão no Monte das Oliveiras' })?.id, 'ascension');
  assert.equal(getIllustrationForEvent({ charId: 'daniel', title: 'Escrita na parede e cova dos leões' })?.id, 'daniel_writing_wall');
  assert.equal(getIllustrationForEvent({ charId: 'daniel', title: 'Fidelidade no auge da Babilônia' })?.id, 'daniel_lions');
  assert.equal(getIllustrationForEvent({ charId: 'jo', title: 'Provação na Terra de Uz' })?.id, 'job_friends');
  assert.equal(getIllustrationForEvent({ charId: 'raabe', title: 'Acolhe os espias e o cordão escarlate' })?.id, 'rahab_jericho');
  assert.equal(getIllustrationForEvent({ charId: 'ezequias', title: 'Túnel de Siloé e cerco de Senaqueribe' })?.id, 'sennacherib_destroyed');
  assert.equal(getIllustrationForEvent({ charId: 'estevao', title: 'Discurso e martírio diante de Saulo' })?.id, 'stephen_martyrdom');
  assert.equal(getIllustrationForEvent({ charId: 'paulo', title: 'Conversão na estrada de Damasco' })?.id, 'paul_conversion');
  assert.equal(getIllustrationForEvent({ charId: 'paulo', title: 'Prisão domiciliar em Roma' })?.id, 'paul_in_prison');
  assert.equal(getIllustrationForEvent({ charId: 'joao_apostolo', title: 'Exílio na Ilha de Patmos' })?.id, 'patmos_vision');
});
