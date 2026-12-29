import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { TOURS } from '../data/characters.js';
import {
  ILLUSTRATIONS,
  getIllustrationForTour,
  getIllustrationForEvent,
  getIllustrationForTourStep
} from '../data/illustrations.js';

test('every illustration points to a real compact WebP asset with complete metadata', async () => {
  const entries = Object.values(ILLUSTRATIONS);
  assert.ok(entries.length >= 25, `expected >= 25 plates, got ${entries.length}`);
  for (const ill of entries) {
    assert.ok(ill.id && ill.title && ill.artist && ill.year && ill.license, `incomplete metadata for ${ill.id}`);
    assert.ok(ill.file.endsWith('.webp'), `${ill.id} must be WebP`);
    const fileUrl = new URL(`../${ill.file.replace(/^\.\//, '')}`, import.meta.url);
    const info = await stat(fileUrl);
    assert.ok(info.size > 1000 && info.size < 200 * 1024, `${ill.id} size out of bounds: ${info.size}`);
  }
});

test('all 10 guided tours resolve to a valid Gustave Doré engraving', () => {
  assert.equal(TOURS.length, 10);
  for (const tour of TOURS) {
    const ill = getIllustrationForTour(tour.id);
    assert.ok(ill && ill.artist === 'Gustave Doré', `missing illustration for tour ${tour.id}`);
    assert.ok(getIllustrationForTourStep(tour, 0), `missing step illustration for tour ${tour.id}`);
  }
});

test('iconic events resolve to their dedicated engraving', () => {
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Santa Ceia (Última Ceia no Cenáculo)' })?.id, 'last_supper');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Crucificação, Ressurreição e Ascensão' })?.id, 'crucifixion');
  assert.equal(getIllustrationForEvent({ charId: 'daniel', title: 'Escrita na parede e cova dos leões' })?.id, 'daniel_lions');
  assert.equal(getIllustrationForEvent({ charId: 'paulo', title: 'Conversão na estrada de Damasco' })?.id, 'paul_conversion');
  assert.equal(getIllustrationForEvent({ charId: 'joao_apostolo', title: 'Exílio na Ilha de Patmos' })?.id, 'patmos_vision');
});
