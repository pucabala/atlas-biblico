import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CHARACTERS, TOURS } from '../data/characters.js';
import { BOOK_GUIDES } from '../data/book-guides.js';
import { PLACES } from '../data/geography.js';
import { buildBibleBookIndex, getEventBookUsfms } from '../js/bible-links.js';
import { buildTourHandoutHtml, buildEventHandoutHtml } from '../js/print-ebd.js';

const EXPECTED_SLUGS = {
  tour_seven_churches: '7-igrejas-do-apocalipse',
  tour_passion_week: 'semana-da-paixao',
  tour_via_sacra: 'via-sacra',
  tour_christmas: 'jornada-do-natal',
  tour_women: 'mulheres-da-biblia',
  tour_galilee_miracles: 'milagres-mar-da-galileia',
  tour_jesus_teachings: 'ensinos-e-sinais-de-jesus',
  tour_ark: 'rota-da-arca-da-alianca',
  tour_exodus: 'caminho-do-exodo',
  tour_david: 'fuga-e-trono-de-davi',
  tour_paul: 'viagens-de-paulo-ate-roma',
  tour_ot_miracles: 'milagres-do-antigo-testamento',
  tour_acts_church: 'atos-dos-apostolos',
  tour_resurrection_40days: '40-dias-jesus-ressurreto',
  tour_jesus_encounters: 'encontros-com-jesus',
  tour_covenant_thread: 'fio-da-alianca',
  tour_nt_epistles: 'cartas-do-novo-testamento',
  tour_messianic_prophecies: 'profecias-messianicas'
};

const EXPECTED_PLACE_SLUGS = {
  egito: 'egito',
  sinai: 'monte-sinai',
  moabe: 'moabe-transjordania',
  neguebe: 'neguebe-filistia',
  hebrom_belem: 'hebrom-e-belem',
  deserto_judeia: 'jerico-e-rio-jordao',
  jerusalem: 'jerusalem',
  benjamim_efraim: 'betel-silo-e-rama',
  samaria_cesareia: 'samaria-e-cesareia',
  nazare: 'nazare',
  galileia: 'mar-da-galileia-e-cafarnaum',
  fenicia_damasco: 'fenicia-e-damasco',
  antioquia: 'antioquia-da-siria',
  chipre: 'chipre',
  hara: 'hara',
  ninive: 'ninive',
  ur_babilonia: 'ur-e-babilonia',
  susa: 'susa',
  asia_menor: 'tarso-e-asia-menor',
  efeso: 'efeso',
  patmos: 'ilha-de-patmos',
  grecia: 'grecia-filipos-e-corinto',
  malta: 'ilha-de-malta',
  roma: 'roma'
};

test('robots.txt and sitemap.xml expose canonical production URLs', async () => {
  const robots = await readFile(new URL('../robots.txt', import.meta.url), 'utf8');
  assert.match(robots, /Sitemap:\s*https:\/\/pucabala\.github\.io\/atlas-biblico\/sitemap\.xml/);

  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/pucabala\.github\.io\/atlas-biblico\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/pucabala\.github\.io\/atlas-biblico\/roteiros\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/pucabala\.github\.io\/atlas-biblico\/lugares\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/pucabala\.github\.io\/atlas-biblico\/personagens\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/pucabala\.github\.io\/atlas-biblico\/livros\/<\/loc>/);
  for (const slug of Object.values(EXPECTED_SLUGS)) {
    assert.ok(sitemap.includes(`/roteiros/${slug}/</loc>`), `sitemap missing ${slug}`);
  }
  for (const slug of Object.values(EXPECTED_PLACE_SLUGS)) {
    assert.ok(sitemap.includes(`/lugares/${slug}/</loc>`), `sitemap missing place ${slug}`);
  }
  for (const ch of CHARACTERS) {
    const slug = ch.id.replace(/_/g, '-');
    assert.ok(sitemap.includes(`/personagens/${slug}/</loc>`), `sitemap missing character ${slug}`);
  }
  const books = buildBibleBookIndex(CHARACTERS.flatMap(ch => ch.events.map(ev => ({ ...ev, charId: ch.id, bookUsfms: getEventBookUsfms(ev) }))));
  const slugifyPt = (raw) => String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  for (const b of books) {
    const slug = slugifyPt(b.name);
    assert.ok(sitemap.includes(`/livros/${slug}/</loc>`), `sitemap missing book ${slug}`);
  }
  assert.equal((sitemap.match(/<url>/g) || []).length, 195, 'sitemap should list 195 canonical URLs');
});

test('all 66 static SEO book pages and hub exist with Book JSON-LD, BibleProject links and map backlink', async () => {
  const hub = await readFile(new URL('../livros/index.html', import.meta.url), 'utf8');
  assert.match(hub, /rel="canonical" href="https:\/\/pucabala\.github\.io\/atlas-biblico\/livros\/"/);
  assert.match(hub, /application\/ld\+json/);

  const books = buildBibleBookIndex(CHARACTERS.flatMap(ch => ch.events.map(ev => ({ ...ev, charId: ch.id, bookUsfms: getEventBookUsfms(ev) }))));
  assert.equal(books.length, 66, 'expected 66 Bible books with Atlas events (39 OT + 27 NT)');
  const slugifyPt = (raw) => String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  for (const b of books) {
    const guide = BOOK_GUIDES[b.usfm];
    assert.ok(guide && Array.isArray(guide.videos) && guide.videos.length > 0, `expected BibleProject link for ${b.usfm}`);
    assert.ok(guide.videos.every(v => v.url.startsWith('https://bibleproject.com/pt-br/')), `invalid BibleProject URL for ${b.usfm}`);
    const slug = slugifyPt(b.name);
    const page = await readFile(new URL(`../livros/${slug}/index.html`, import.meta.url), 'utf8');
    assert.match(page, new RegExp(`rel="canonical" href="https://pucabala\\.github\\.io/atlas-biblico/livros/${slug}/"`));
    assert.match(page, /property="og:image" content="https:\/\/pucabala\.github\.io\/atlas-biblico\//);
    assert.match(page, /"@type"\s*:\s*"Book"/);
    assert.ok(page.includes(`book=${b.usfm}`), `${slug} must link back with book=${b.usfm}`);
    assert.ok(page.includes('https://bibleproject.com/pt-br/'), `${slug} must include BibleProject PT-BR link`);
    assert.ok(hub.includes(`./${slug}/`), `books hub must link to ${slug}`);
  }
});

test('all 82 static SEO character pages and hub exist with Person JSON-LD and backlinks', async () => {
  const hub = await readFile(new URL('../personagens/index.html', import.meta.url), 'utf8');
  assert.match(hub, /rel="canonical" href="https:\/\/pucabala\.github\.io\/atlas-biblico\/personagens\/"/);
  assert.match(hub, /application\/ld\+json/);

  for (const ch of CHARACTERS) {
    const slug = ch.id.replace(/_/g, '-');
    const page = await readFile(new URL(`../personagens/${slug}/index.html`, import.meta.url), 'utf8');
    assert.match(page, new RegExp(`rel="canonical" href="https://pucabala\\.github\\.io/atlas-biblico/personagens/${slug}/"`));
    assert.match(page, /property="og:image" content="https:\/\/pucabala\.github\.io\/atlas-biblico\//);
    assert.match(page, /"@type"\s*:\s*"Person"/);
    assert.ok(page.includes(`#t=${ch.testament}&amp;c=${ch.id}&`) || page.includes(`#t=${ch.testament}&c=${ch.id}&`), `${slug} must link back to #t=${ch.testament}&c=${ch.id}`);
    assert.ok(hub.includes(`./${slug}/`), `characters hub must link to ${slug}`);
  }

  const alternateChecks = [
    ['abraao', 'Abrão'],
    ['sara', 'Sarai'],
    ['pedro', 'Cefas'],
    ['paulo', 'Saulo']
  ];
  for (const [slug, altName] of alternateChecks) {
    const page = await readFile(new URL(`../personagens/${slug}/index.html`, import.meta.url), 'utf8');
    assert.match(page, /"alternateName"\s*:\s*\[/, `${slug} JSON-LD must include alternateName`);
    assert.ok(page.includes(altName), `${slug} page must mention ${altName}`);
  }
});

test('all 24 static SEO place pages and hub exist with GeoCoordinates and backlinks', async () => {
  const hub = await readFile(new URL('../lugares/index.html', import.meta.url), 'utf8');
  assert.match(hub, /rel="canonical" href="https:\/\/pucabala\.github\.io\/atlas-biblico\/lugares\/"/);
  assert.match(hub, /application\/ld\+json/);

  for (const place of PLACES) {
    const slug = EXPECTED_PLACE_SLUGS[place.id];
    assert.ok(slug, `missing expected slug for place ${place.id}`);
    const page = await readFile(new URL(`../lugares/${slug}/index.html`, import.meta.url), 'utf8');
    assert.match(page, new RegExp(`rel="canonical" href="https://pucabala\\.github\\.io/atlas-biblico/lugares/${slug}/"`));
    assert.match(page, /property="og:image" content="https:\/\/pucabala\.github\.io\/atlas-biblico\//);
    assert.match(page, /"GeoCoordinates"/);
    assert.ok(page.includes(`#p=${place.id}&`), `${slug} must link back to #p=${place.id}`);
    assert.ok(hub.includes(`./${slug}/`), `places hub must link to ${slug}`);
  }
});

test('all 18 static SEO tour pages and hub exist with OG, canonical and JSON-LD', async () => {
  const hub = await readFile(new URL('../roteiros/index.html', import.meta.url), 'utf8');
  assert.match(hub, /rel="canonical" href="https:\/\/pucabala\.github\.io\/atlas-biblico\/roteiros\/"/);
  assert.match(hub, /application\/ld\+json/);

  for (const tour of TOURS) {
    const slug = EXPECTED_SLUGS[tour.id];
    assert.ok(slug, `missing expected slug for ${tour.id}`);
    const page = await readFile(new URL(`../roteiros/${slug}/index.html`, import.meta.url), 'utf8');
    assert.match(page, new RegExp(`rel="canonical" href="https://pucabala\\.github\\.io/atlas-biblico/roteiros/${slug}/"`));
    assert.match(page, /property="og:image" content="https:\/\/pucabala\.github\.io\/atlas-biblico\//);
    assert.match(page, /application\/ld\+json/);
    assert.ok(page.includes(`#tour=${tour.id}`), `${slug} must link back to #tour=${tour.id}`);
    assert.ok(hub.includes(`./${slug}/`), `hub must link to ${slug}`);
  }
});

test('index exposes visible footer links to the 4 static SEO hubs', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<nav class="panel-seo-footer"[\s\S]*?<\/nav>/);
  assert.ok(match, 'index.html must include visible .panel-seo-footer nav');
  assert.ok(match[0].includes('href="./roteiros/"'), 'footer must link to ./roteiros/');
  assert.ok(match[0].includes('href="./lugares/"'), 'footer must link to ./lugares/');
  assert.ok(match[0].includes('href="./personagens/"'), 'footer must link to ./personagens/');
  assert.ok(match[0].includes('href="./livros/"'), 'footer must link to ./livros/');
});

test('print-ebd builders render escaped editorial HTML with Doré credit and QR SVG', () => {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tour = {
    id: 'tour_test',
    title: 'Roteiro <Teste>',
    subtitle: 'Subtítulo',
    steps: [{ year: 30, place: 'jerusalem', subplace: 'cenaculo', title: '1. Ceia', text: 'Texto & contexto.' }]
  };
  const tourHtml = buildTourHandoutHtml({
    tour: {
      ...tour,
      steps: [
        { year: 30, place: 'jerusalem', subplace: 'cenaculo', title: '1. Ceia', text: 'Texto & contexto.' },
        { year: 30, place: 'jerusalem', subplace: 'golgota', title: '2. Cruz', text: 'Outro passo.' }
      ]
    },
    coverIll: { id: 'last_supper', file: './assets/illustrations/last_supper.webp', title: 'Última Ceia', artist: 'Gustave Doré', year: 1866 },
    stepIllustrations: [
      { id: 'last_supper', file: './assets/illustrations/last_supper.webp', title: 'Última Ceia', artist: 'Gustave Doré', year: 1866 },
      { id: 'crucifixion', file: './assets/illustrations/crucifixion.webp', title: 'Crucificação', artist: 'Gustave Doré', year: 1866 }
    ],
    subplaces: { cenaculo: { name: 'Cenáculo' }, golgota: { name: 'Gólgota' } },
    placeMap: { jerusalem: { name: 'Jerusalém' } },
    formatYear: (y) => `${y} d.C.`,
    qrSvg: '<svg viewBox="0 0 10 10"></svg>',
    siteUrl: 'https://pucabala.github.io/atlas-biblico/#tour=tour_test',
    escapeHtml: esc
  });
  assert.ok(tourHtml.includes('Roteiro &lt;Teste&gt;'));
  assert.ok(tourHtml.includes('Gustave Doré, 1866'));
  assert.ok(tourHtml.includes('<svg viewBox="0 0 10 10"></svg>'));
  assert.ok(tourHtml.includes('Texto &amp; contexto.'));
  assert.equal((tourHtml.match(/class="print-step-thumb"/g) || []).length, 1, 'should omit thumbnail matching coverIll');
  assert.ok(tourHtml.includes('crucifixion.webp'), 'distinct step thumbnail must remain rendered');

  const evHtml = buildEventHandoutHtml({
    ev: { title: 'Sermão', year: 28, approx: true, desc: 'Bem-aventuranças', ref: 'Mateus 5–7', source: 'bible' },
    ch: { name: 'Jesus' },
    placeName: 'Cafarnaum',
    empire: 'Roma',
    ill: { file: './assets/illustrations/sermon_mount.webp', title: 'Sermão da Montanha', artist: 'Gustave Doré', year: 1866 },
    qrSvg: '<svg></svg>',
    siteUrl: 'https://pucabala.github.io/atlas-biblico/',
    escapeHtml: esc,
    formatYear: (y) => `${y} d.C.`
  });
  assert.ok(evHtml.includes('Sermão') && evHtml.includes('Mateus 5–7') && evHtml.includes('c. 28 d.C.'));
});
