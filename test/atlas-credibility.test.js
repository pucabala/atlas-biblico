import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, CHAR_MAP, ENCOUNTERS, TOURS } from '../data/characters.js';
import { CAMERAS, SUBPLACES } from '../data/geography.js';
import { ILLUSTRATIONS, EVENT_ILLUSTRATIONS, getIllustrationForEvent, getIllustrationForTourStep } from '../data/illustrations.js';
import { ALL_EVENTS, CO_PRESENCE } from '../js/atlas-selectors.js';
import { MAX_MAP_ZOOM } from '../js/map.js';

const TWELVE_APOSTLES = [
  'pedro',
  'andre',
  'tiago_zebedeu',
  'joao_apostolo',
  'filipe_apostolo',
  'bartolomeu',
  'mateus',
  'tome',
  'tiago_alfeu',
  'tadeu',
  'simao_zelote',
  'judas_iscariotes'
];

function haversineKm(a, b) {
  const R = 6371;
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

test('all 12 apostles and Jesus are complete and present at the Last Supper (cenaculo, 30 AD)', () => {
  const participants = ['jesus', ...TWELVE_APOSTLES];
  const lastSupper = ENCOUNTERS.find(enc => enc.id === 'enc_santa_ceia_30');
  assert.ok(lastSupper, 'enc_santa_ceia_30 must exist');
  assert.equal(lastSupper.chars.length, 13);

  for (const id of participants) {
    const ch = CHAR_MAP[id];
    assert.ok(ch, `missing character ${id}`);
    assert.ok(lastSupper.chars.includes(id), `${id} must be listed in enc_santa_ceia_30`);
    assert.ok(
      ch.events.some(ev => ev.year === 30 && ev.subplace === 'cenaculo'),
      `${id} must have a 30 AD event in cenaculo`
    );
  }
});

test('every encounter participant has a matching event at the exact subplace and year window', () => {
  for (const enc of ENCOUNTERS) {
    for (const charId of enc.chars) {
      const ch = CHAR_MAP[charId];
      assert.ok(ch, `${enc.id}: unknown char ${charId}`);
      const match = ch.events.some(ev =>
        ev.subplace === enc.subplace && Math.abs(ev.year - enc.year) <= 1
      );
      assert.ok(
        match,
        `${enc.id} (${enc.year}, ${enc.subplace}): ${charId} lacks a matching event`
      );
    }
  }
});

test('CO_PRESENCE avoids distant regional false positives', () => {
  const forbiddenPairs = [
    ['barnabe', 'lucas'],
    ['barnabe', 'lidia'],
    ['lidia', 'priscila_aquila'],
    ['lucas', 'apolo']
  ];
  for (const [a, b] of forbiddenPairs) {
    assert.equal(
      CO_PRESENCE.get(a)?.has(b) ?? false,
      false,
      `${a} and ${b} must not be falsely linked by CO_PRESENCE`
    );
  }

  for (const [charA, neighbors] of CO_PRESENCE.entries()) {
    for (const charB of neighbors) {
      if (charA >= charB) continue;
      const shareEncounter = ENCOUNTERS.some(enc =>
        enc.chars.includes(charA) && enc.chars.includes(charB)
      );
      if (shareEncounter) continue;
      const closeEvents = ALL_EVENTS.some(evA =>
        evA.charId === charA &&
        ALL_EVENTS.some(evB =>
          evB.charId === charB &&
          evA.subplace === evB.subplace &&
          Math.abs(evA.year - evB.year) <= 2 &&
          haversineKm(SUBPLACES[evA.subplace], SUBPLACES[evB.subplace]) <= 35
        )
      );
      assert.ok(closeEvents, `${charA} and ${charB} linked without encounter or close subplace`);
    }
  }
});

test('every tour step resolves coherently without anachronisms or mismatched events', () => {
  for (const tour of TOURS) {
    for (let i = 0; i < tour.steps.length; i++) {
      const step = tour.steps[i];
      assert.ok(
        tour.chars.includes(step.char),
        `${tour.id} step ${i + 1}: ${step.char} must be in tour.chars`
      );
      const sp = SUBPLACES[step.subplace];
      const cam = CAMERAS[step.camera];
      assert.ok(sp && cam, `${tour.id} step ${i + 1}: valid subplace and camera`);
      assert.ok(
        sp.lng >= cam.minLng && sp.lng <= cam.maxLng && sp.lat >= cam.minLat && sp.lat <= cam.maxLat,
        `${tour.id} step ${i + 1}: ${step.subplace} must be inside camera ${step.camera}`
      );
      if (!step.narrativeOnly) {
        const resolved = (step.eventTitle && ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.title === step.eventTitle))
          || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.subplace === step.subplace)
          || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year);
        assert.ok(resolved, `${tour.id} step ${i + 1}: must resolve to a valid event`);
      }
    }
  }

  const viaSacra = TOURS.find(t => t.id === 'tour_via_sacra');
  assert.equal(viaSacra.steps[0].eventTitle, 'Agonia no Getsêmani e Prisão');
  assert.equal(viaSacra.steps[5].eventTitle, 'Crucificação no Gólgota');
  assert.equal(viaSacra.steps[7].eventTitle, 'Ressurreição e Túmulo Vazio');
  assert.equal(viaSacra.steps[3].narrativeOnly, true);

  const sevenChurches = TOURS.find(t => t.id === 'tour_seven_churches');
  assert.equal(sevenChurches.steps[4].char, 'joao_apostolo');
});

test('all cameras fit within MAX_MAP_ZOOM on a standard 600x400 viewport', () => {
  const WORLD_W = 1000;
  const WORLD_H = Math.round(WORLD_W * ((45.5 - 25) / ((52 - 8) * Math.cos((35 * Math.PI) / 180))));
  for (const [id, cam] of Object.entries(CAMERAS)) {
    const boxW = Math.max(1.5, ((cam.maxLng - cam.minLng) / 44) * WORLD_W);
    const boxH = Math.max(1.5, ((cam.maxLat - cam.minLat) / 20.5) * WORLD_H);
    const neededK = Math.min((600 * 0.88) / boxW, (400 * 0.88) / boxH);
    assert.ok(
      neededK <= MAX_MAP_ZOOM,
      `camera ${id} requires k=${neededK.toFixed(1)} > MAX_MAP_ZOOM=${MAX_MAP_ZOOM}`
    );
  }
});

test('character events are chronologically sorted and short labels and initials are unique', () => {
  for (const ch of CHARACTERS) {
    for (let i = 1; i < ch.events.length; i++) {
      assert.ok(
        ch.events[i].year >= ch.events[i - 1].year,
        `${ch.id} events must be sorted chronologically`
      );
    }
  }
  assert.equal(new Set(CHARACTERS.map(c => c.initials)).size, CHARACTERS.length);
  assert.equal(new Set(CHARACTERS.map(c => c.short)).size, CHARACTERS.length);
});

test('shared biblical trails stay symmetric across companions and subplaces', () => {
  const hasStop = (charId, year, subplace) =>
    Boolean(CHAR_MAP[charId]?.events.some(ev => ev.year === year && ev.subplace === subplace));

  // Sagrada Família
  assert.ok(hasStop('maria', -5, 'hebrom'), 'maria must visit Isabel in hebrom (-5)');
  assert.ok(hasStop('maria', 8, 'jerusalem'), 'maria must be in Temple at age 12 (8)');
  assert.ok(hasStop('maria', 30, 'golgota'), 'maria must be at golgota (30)');

  // Transfiguração (29, tabor) & Getsêmani (30, getsemani)
  for (const id of ['jesus', 'pedro', 'tiago_zebedeu', 'joao_apostolo']) {
    assert.ok(hasStop(id, 29, 'tabor'), `${id} must be at tabor (29)`);
    assert.ok(hasStop(id, 30, 'getsemani'), `${id} must be at getsemani (30)`);
  }
  assert.ok(hasStop('judas_iscariotes', 30, 'getsemani'), 'judas_iscariotes must be at getsemani (30)');

  // Todos os 11 apóstolos fiéis em Atos 1-2 (jerusalem, 30)
  for (const id of TWELVE_APOSTLES.filter(x => x !== 'judas_iscariotes')) {
    assert.ok(hasStop(id, 30, 'jerusalem'), `${id} must have Pentecostes/Cenáculo in jerusalem (30)`);
  }

  // Sublocais alinhados
  assert.ok(hasStop('nicodemos', 30, 'golgota'), 'nicodemos aligned to golgota');
  assert.ok(hasStop('tome', 30, 'cenaculo'), 'tome aligned to cenaculo');
  assert.ok(hasStop('moises', -1406, 'moabe'), 'moises aligned to moabe with josue');

  // Êxodo no Sinai (-1445)
  for (const id of ['moises', 'arao', 'miria', 'josue', 'calebe']) {
    assert.ok(hasStop(id, -1445, 'monte_sinai'), `${id} must be at monte_sinai (-1445)`);
  }

  // Equipe de Paulo
  assert.ok(hasStop('paulo', 49, 'antioquia'), 'paulo in antioquia (49)');
  assert.ok(hasStop('paulo', 57, 'filipos'), 'paulo in filipos (57)');
  assert.ok(hasStop('paulo', 58, 'jerusalem'), 'paulo in jerusalem (58)');
  for (const id of ['paulo', 'silas', 'timoteo', 'lucas']) {
    assert.ok(hasStop(id, 50, 'troade'), `${id} must be in troade (50)`);
  }

  // Elias & Eliseu + Patriarcas
  for (const id of ['elias', 'eliseu']) {
    assert.ok(hasStop(id, -865, 'jezreel'), `${id} at jezreel (-865)`);
    assert.ok(hasStop(id, -852, 'jordao'), `${id} at jordao (-852)`);
  }
  assert.ok(hasStop('lo', -2000, 'ur') && hasStop('lo', -1990, 'hara') && hasStop('lo', -1982, 'menfis'), 'lo complete journey');
  assert.ok(hasStop('sara', -1985, 'siquem'), 'sara in siquem (-1985)');
  assert.ok(hasStop('rebeca', -1830, 'hebrom'), 'rebeca buried in hebrom (-1830)');
});

test('encounters have unique subplace/year pairs, valid place mapping, and complete participants', () => {
  const keys = ENCOUNTERS.map(e => `${e.subplace}|${e.year}`);
  assert.equal(new Set(keys).size, ENCOUNTERS.length, 'no duplicate (subplace, year) encounters');
  assert.equal(ENCOUNTERS.length, 65, 'expected 65 encounters');

  for (const enc of ENCOUNTERS) {
    assert.ok(SUBPLACES[enc.subplace], `${enc.id}: subplace exists`);
    assert.equal(enc.place, SUBPLACES[enc.subplace].place, `${enc.id}: place matches SUBPLACES`);
    assert.equal(new Set(enc.chars).size, enc.chars.length, `${enc.id}: no duplicate chars`);
  }

  const byId = Object.fromEntries(ENCOUNTERS.map(e => [e.id, e]));
  assert.equal(byId.enc_santa_ceia_30.chars.length, 13);
  assert.equal(byId.enc_jerusalem_30.chars.length, 15);
  assert.equal(byId.enc_galileia_comissao.chars.length, 12);
  assert.equal(byId.enc_crucificacao_30.chars.length, 5);
  assert.equal(byId.enc_getsemani_30.chars.length, 5);
  assert.equal(byId.enc_filipos_50.chars.length, 5);
  assert.equal(byId.enc_pascoa_egito.chars.length, 5);
  assert.ok(byId.enc_filipos_50.chars.includes('lidia'), 'enc_filipos_50 includes lidia');
  assert.ok(!byId.enc_filipos_lidia, 'duplicate enc_filipos_lidia removed');
});

test('block 14 + visual 100%: 85 chars, 20 tours, 181 plates (110 Doré intact), zero dead rules, Paul covers Athens & Thessalonica', () => {
  assert.equal(CHARACTERS.length, 85, 'expected 85 characters');
  assert.equal(TOURS.length, 20, 'expected 20 tours');
  assert.equal(Object.keys(ILLUSTRATIONS).length, 181, 'expected 181 plates');
  assert.ok(Object.values(ILLUSTRATIONS).filter(p => p.style === 'original').length >= 10, 'expected >= 10 Wave 0 + 1A Arte Original plates');

  // Zero dead rules in EVENT_ILLUSTRATIONS
  const dead = EVENT_ILLUSTRATIONS.filter(r => {
    const ch = CHAR_MAP[r.charId];
    return !ch?.events.some(ev => String(ev.title || '').toLowerCase().includes(r.match.toLowerCase()));
  });
  assert.deepEqual(dead, [], `dead EVENT_ILLUSTRATIONS rules: ${JSON.stringify(dead)}`);

  // Orphan subplaces closed
  assert.ok(CHAR_MAP.paulo.events.some(ev => ev.subplace === 'atenas'), 'paulo visits atenas');
  assert.ok(CHAR_MAP.paulo.events.some(ev => ev.subplace === 'tessalonica'), 'paulo visits tessalonica');

  // Key visual accuracy checks
  const illOf = (charId, titlePart) => {
    const ev = CHAR_MAP[charId].events.find(e => e.title.includes(titlePart));
    assert.ok(ev, `${charId} missing event containing "${titlePart}"`);
    return getIllustrationForEvent({ ...ev, charId })?.id;
  };
  assert.equal(illOf('pedro', 'Santa Ceia'), 'last_supper');
  assert.equal(illOf('joao_apostolo', 'Santa Ceia'), 'last_supper');
  assert.equal(illOf('judas_iscariotes', 'Getsêmani'), 'gethsemane_kiss');
  assert.equal(illOf('saul', 'Coroação'), 'samuel_saul');
  assert.equal(illOf('jonatas', 'Aliança'), 'david_jonathan');
  assert.equal(illOf('paulo', 'Éfeso'), 'paul_ephesus');
  assert.equal(illOf('pedro', 'Porta Formosa'), 'peter_john_gate');
});

test('event and tour step illustrations never contradict the event subplace', () => {
  const PLACE_TOKENS = {
    manre: ['hebrom', 'jerusalem'],
    sodoma: ['sodoma'],
    berseba: ['berseba'],
    'moriá': ['jerusalem'],
    'harã': ['hara'],
    betel: ['betel'],
    jaboque: ['jaboque'],
    'dotã': ['dota', 'siquem'],
    egito: ['gosen', 'menfis', 'egito_refugio', 'tafnes'],
    nilo: ['gosen', 'menfis'],
    'mar vermelho': ['mar_vermelho'],
    sinai: ['monte_sinai'],
    horebe: ['monte_sinai', 'cades', 'midia'],
    'jericó': ['jerico'],
    'belém': ['belem'],
    gaza: ['gaza'],
    gilboa: ['jezreel'],
    sarepta: ['sarepta'],
    carmelo: ['carmelo'],
    'susã': ['susa'],
    'nínive': ['ninive'],
    'nazaré': ['nazare'],
    'jordão': ['jordao'],
    'caná': ['cana'],
    'mar da galileia': ['cafarnaum', 'betsaida', 'gadara', 'magdala', 'tiberiades'],
    'betânia': ['betania'],
    'cenáculo': ['cenaculo', 'jerusalem'],
    'getsêmani': ['getsemani'],
    'gólgota': ['golgota'],
    'calvário': ['via_dolorosa', 'golgota'],
    'emaús': ['emaus'],
    'monte das oliveiras': ['monte_oliveiras'],
    damasco: ['damasco'],
    cesareia: ['cesareia'],
    malta: ['malta'],
    roma: ['roma'],
    patmos: ['patmos'],
    'éfeso': ['efeso'],
    'babilônia': ['babilonia'],
    fornalha: ['babilonia'],
    'cova dos leões': ['babilonia'],
    'porta formosa': ['jerusalem'],
    'judá': ['jerusalem', 'hebrom', 'belem'],
    antioquia: ['antioquia'],
    chipre: ['chipre'],
    tarso: ['tarso'],
    esmirna: ['esmirna'],
    'pérgamo': ['pergamo'],
    tiatira: ['tiatira'],
    sardes: ['sardes'],
    'filadélfia': ['filadelfia'],
    laodiceia: ['laodiceia'],
    filipos: ['filipos'],
    samaria: ['samaria'],
    alexandria: ['alexandria'],
    colossos: ['colossos'],
    listra: ['listra'],
    'trôade': ['troade'],
    'monte nebo': ['nebo'],
    tafnes: ['tafnes'],
    magdala: ['magdala'],
    'zorá': ['zora'],
    edessa: ['edessa']
  };

  const checkTitle = (subplace, illTitle) => {
    const tl = String(illTitle || '').toLowerCase();
    for (const [tok, allowed] of Object.entries(PLACE_TOKENS)) {
      if (tok === 'babilônia' && tl.includes('visão profética')) continue;
      if (tok === 'alexandria' && tl.includes('alexandria-trôade')) continue;
      if (tok === 'tiatira' && tl.includes('comerciante de púrpura')) continue;
      if (tl.includes(tok) && !allowed.includes(subplace)) return tok;
    }
    if (tl.includes('jerusalém') && !tl.includes('nova jerusalém') && !['jerusalem', 'cenaculo', 'golgota', 'getsemani', 'pretorio', 'via_dolorosa', 'monte_oliveiras'].includes(subplace)) return 'jerusalém';
    if (tl.includes('templo') && !tl.includes('templo de dagom') && subplace !== 'jerusalem') return 'templo';
    return null;
  };

  const conflicts = [];
  for (const ch of CHARACTERS) {
    for (const ev of ch.events) {
      const ill = getIllustrationForEvent({ ...ev, charId: ch.id });
      if (!ill) continue;
      const bad = checkTitle(ev.subplace, ill.title);
      if (bad) conflicts.push(`${ch.id}/${ev.subplace}/${ev.title} -> ${ill.id} (${bad})`);
    }
  }
  for (const tour of TOURS) {
    tour.steps.forEach((st, idx) => {
      const ill = getIllustrationForTourStep(tour, idx);
      if (!ill) return;
      const bad = checkTitle(st.subplace, ill.title);
      if (bad) conflicts.push(`${tour.id}#${idx + 1}/${st.subplace}/${st.title} -> ${ill.id} (${bad})`);
    });
  }
  assert.deepEqual(conflicts, [], `location mismatches: ${conflicts.join('; ')}`);
});
