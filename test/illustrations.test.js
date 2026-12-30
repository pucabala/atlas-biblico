import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { CHARACTERS, TOURS } from '../data/characters.js';
import { PLACES, SUBPLACES, WORLD_EVENTS } from '../data/geography.js';
import {
  ILLUSTRATIONS,
  PLACE_ILLUSTRATIONS,
  getIllustrationForCharacter,
  getIllustrationForTour,
  getIllustrationForEvent,
  getIllustrationForTourStep,
  getIllustrationForWorldEvent,
  getIllustrationForPlace,
  formatIllustrationCredit
} from '../data/illustrations.js';

test('every illustration points to a real compact WebP asset with complete metadata', async () => {
  const entries = Object.values(ILLUSTRATIONS);
  assert.equal(entries.length, 181, `expected 181 plates, got ${entries.length}`);
  assert.equal(entries.filter(x => x.artist === 'Gustave Doré').length + entries.filter(x => x.style === 'original').length, 110, 'original 110 core plates must remain accounted for (Doré or migrated to Arte Original)');
  assert.ok(entries.filter(x => x.style === 'original').length >= 1, 'at least 1 pilot Arte Original plate expected');
  assert.equal(
    formatIllustrationCredit({ style: 'original', artist: 'Atlas Bíblico', year: 2026, license: 'Arte Original' }),
    'Atlas Bíblico · Arte Original'
  );
  for (const ill of entries) {
    assert.ok(ill.id && ill.title && ill.artist && ill.year && ill.license, `incomplete metadata for ${ill.id}`);
    assert.ok(['Domínio Público', 'Arte Original'].includes(ill.license), `${ill.id} has invalid license: ${ill.license}`);
    assert.ok(formatIllustrationCredit(ill).includes(ill.artist), `dynamic credit missing artist for ${ill.id}`);
    assert.ok(ill.file.endsWith('.webp'), `${ill.id} must be WebP`);
    const fileUrl = new URL(`../${ill.file.replace(/^\.\//, '')}`, import.meta.url);
    const info = await stat(fileUrl);
    assert.ok(info.size > 1000 && info.size < 200 * 1024, `${ill.id} size out of bounds: ${info.size}`);
  }
});

test('all 20 guided tours and 141 steps resolve to valid public-domain plates', () => {
  assert.equal(TOURS.length, 20);
  let totalSteps = 0;
  for (const tour of TOURS) {
    const ill = getIllustrationForTour(tour.id);
    assert.ok(ill && (ill.artist === 'Gustave Doré' || ill.style === 'original'), `missing cover illustration for tour ${tour.id}`);
    tour.steps.forEach((_, idx) => {
      totalSteps++;
      assert.ok(getIllustrationForTourStep(tour, idx), `missing illustration for ${tour.id} step #${idx + 1}`);
    });
  }
  assert.equal(totalSteps, 141);
});

test('all 12 world context milestones resolve to valid plates', () => {
  assert.equal(WORLD_EVENTS.length, 12);
  for (const w of WORLD_EVENTS) {
    assert.ok(getIllustrationForWorldEvent(w.id), `missing world event illustration for ${w.id}`);
  }
  assert.equal(getIllustrationForWorldEvent('we_babel')?.id, 'tower_babel');
  assert.equal(getIllustrationForWorldEvent('we_maccabees')?.id, 'maccabean_revolt');
  assert.equal(getIllustrationForWorldEvent('we_pyramids')?.id, 'world_pyramids');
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
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Nascimento em Belém' })?.id, 'nativity_bethlehem');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Visita dos Magos do Oriente' })?.id, 'wise_men_star');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Fuga para o Egito' })?.id, 'flight_egypt');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Tentação no Deserto da Judeia' })?.id, 'jesus_temptation');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Tempestade acalmada no lago' })?.id, 'calming_tempest');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Multiplicação dos pães em Betsaida' })?.id, 'feeding_multitude');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Entrada Triunfal em Jerusalém' })?.id, 'entry_jerusalem');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Expulsão dos Vendilhões no Templo' })?.id, 'jesus_money_changers');
  assert.equal(getIllustrationForEvent({ charId: 'jesus', title: 'Caminho de Emaús' })?.id, 'disciples_emmaus');
  assert.equal(getIllustrationForEvent({ charId: 'marta_maria_lazaro', title: 'Ressurreição de Lázaro' })?.id, 'raising_lazarus');
  assert.equal(getIllustrationForEvent({ charId: 'nicodemos', title: 'Sepultamento de Jesus' })?.id, 'burial_nicodemus');
  assert.equal(getIllustrationForEvent({ charId: 'pedro', title: 'Chamado junto ao Mar da Galileia' })?.id, 'miraculous_catch');
  assert.equal(getIllustrationForEvent({ charId: 'pedro', title: 'Pentecostes e liderança em Jerusalém' })?.id, 'pentecost_spirit');
  assert.equal(getIllustrationForEvent({ charId: 'elias', title: 'Fogo no Monte Carmelo' })?.id, 'elijah_carmel');
  assert.equal(getIllustrationForEvent({ charId: 'ezequiel', title: 'Vale de ossos secos e novo templo' })?.id, 'ezekiel_dry_bones');
  assert.equal(getIllustrationForEvent({ charId: 'jaco', title: 'Luta no vau de Jaboque (Peniel)' })?.id, 'jacob_wrestling');
  assert.equal(getIllustrationForEvent({ charId: 'paulo', title: 'Naufrágio em Malta (Melite)' })?.id, 'paul_shipwreck');
  assert.equal(getIllustrationForEvent({ charId: 'lucas', title: 'Narra o naufrágio em Malta' })?.id, 'paul_shipwreck');
  assert.equal(getIllustrationForEvent({ charId: 'jonas', title: 'Embarque em Jope rumo a Társis' })?.id, 'jonah_whale');
  assert.equal(getIllustrationForEvent({ charId: 'jose', title: 'Vendido em Dotã (perto de Siquém)' })?.id, 'joseph_sold');
  assert.equal(getIllustrationForEvent({ charId: 'jose', title: 'Governador do Egito' })?.id, 'joseph_pharaoh');
  assert.equal(getIllustrationForEvent({ charId: 'saul', title: 'Batalha do Monte Gilboa' })?.id, 'death_of_saul');
  assert.equal(getIllustrationForEvent({ charId: 'salomao', title: 'O Julgamento de Salomão' })?.id, 'judgment_solomon');
  assert.equal(getIllustrationForEvent({ charId: 'daniel', title: 'A Fornalha Ardente (Daniel 3)' })?.id, 'fiery_furnace');
  assert.equal(getIllustrationForEvent({ charId: 'sadraque_mesaque_abedenego', title: 'Livramento na Fornalha Ardente' })?.id, 'fiery_furnace');
  assert.equal(getIllustrationForEvent({ charId: 'rebeca', title: 'Encontro no poço em Harã (Padã-Arã)' })?.id, 'rebekah_eliezer');
  assert.equal(getIllustrationForEvent({ charId: 'hagar_ismael', title: 'Livramento no deserto de Berseba' })?.id, 'hagar_ishmael');
  assert.equal(getIllustrationForEvent({ charId: 'ana', title: 'Dedicação de Samuel e cântico em Siló' })?.id, 'hannah_samuel');
  assert.equal(getIllustrationForEvent({ charId: 'miqueias', title: 'Profeta de Moresete e a promessa de Belém' })?.id, 'prophets_repentance');
  assert.equal(getIllustrationForEvent({ charId: 'ageu_zacarias', title: 'Reconstrução do Segundo Templo (Ageu e Zacarias)' })?.id, 'zechariah_vision');
  assert.equal(getIllustrationForEvent({ charId: 'davi', title: 'Davi e Golias no Vale de Elá' })?.id, 'david_goliath');
  assert.equal(getIllustrationForEvent({ charId: 'salomao', title: 'Visita da Rainha de Sabá' })?.id, 'solomon_temple');
  assert.equal(getIllustrationForEvent({ charId: 'josias', title: 'Redescoberta do Livro da Lei e reforma' })?.id, 'king_josiah_law');
  assert.equal(getIllustrationForEvent({ charId: 'tito', title: 'Liderança pastoral na Ilha de Creta' })?.id, 'titus_crete');
  assert.equal(getIllustrationForEvent({ charId: 'filipe', title: 'Estrada de Gaza: o eunuco etíope' })?.id, 'philip_eunuch');
  assert.equal(getIllustrationForEvent({ charId: 'onesimo_filemom', title: 'Conversão de Onésimo com Paulo em Roma' })?.id, 'paul_in_prison');
  assert.equal(getIllustrationForEvent({ charId: 'jose_nazare', title: 'Fuga para o Egito' })?.id, 'flight_egypt');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_via_sacra'), 1)?.id, 'ecce_homo');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_galilee_miracles'), 3)?.id, 'calming_tempest');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_galilee_miracles'), 4)?.id, 'feeding_multitude');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_ot_miracles'), 5)?.id, 'jonah_whale');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_ot_miracles'), 6)?.id, 'fiery_furnace');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_acts_church'), 0)?.id, 'pentecost_spirit');
  assert.equal(getIllustrationForTourStep(TOURS.find(t => t.id === 'tour_acts_church'), 7)?.id, 'paul_shipwreck');
});

test('100% coverage: 85 exclusive character covers, 85 event-illustrated chars, 24 poles, 89 subplaces and strict event lookup', () => {
  assert.equal(CHARACTERS.length, 85);
  const coverIds = new Set();
  for (const ch of CHARACTERS) {
    const cover = getIllustrationForCharacter(ch.id);
    assert.ok(cover, `character ${ch.id} has no profile illustration`);
    assert.ok(!coverIds.has(cover.id), `duplicate profile illustration ${cover.id} on ${ch.id}`);
    coverIds.add(cover.id);
    assert.ok(ch.events.some(ev => getIllustrationForEvent({ ...ev, charId: ch.id })), `character ${ch.id} has no illustrated event`);
  }
  assert.equal(coverIds.size, 85);

  assert.equal(PLACES.length, 24);
  for (const pl of PLACES) {
    assert.ok(getIllustrationForPlace(pl.id), `place ${pl.id} has no PLACE_ILLUSTRATIONS entry`);
  }
  for (const sid of Object.keys(SUBPLACES)) {
    const byEv = CHARACTERS.some(ch => ch.events.some(ev => ev.subplace === sid && getIllustrationForEvent({ ...ev, charId: ch.id })));
    const byStep = TOURS.some(t => t.steps.some((st, idx) => st.subplace === sid && getIllustrationForTourStep(t, idx)));
    const byPlace = Boolean(PLACE_ILLUSTRATIONS[sid]);
    assert.ok(byEv || byStep || byPlace, `subplace ${sid} has no illustration anywhere`);
  }

  // Events without a location-accurate engraving still return null instead of a wrong city
  assert.equal(getIllustrationForEvent({ charId: 'jose', title: 'Nascimento em Padã-Arã (Harã)' }), null);
  assert.equal(getIllustrationForEvent({ charId: 'sara', title: 'Partida de Ur' }), null);
  assert.equal(getIllustrationForEvent({ charId: 'lucas', title: 'Igreja em Filipos' }), null);
});
