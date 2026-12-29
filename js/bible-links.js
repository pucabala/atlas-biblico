// js/bible-links.js — Parser de referências bíblicas em PT-BR para links YouVersion (bible.com/pt/) e busca por capítulo

export const BIBLE_VERSIONS = [
  { id: '129', code: 'NVI', label: 'NVI — Nova Versão Internacional' },
  { id: '1608', code: 'ARA', label: 'ARA — Almeida Revista e Atualizada' },
  { id: '211', code: 'NTLH', label: 'NTLH — Nova Tradução na Linguagem de Hoje' },
  { id: '1840', code: 'NAA', label: 'NAA — Nova Almeida Atualizada' }
];

export const DEFAULT_BIBLE_VERSION = '129';

const VERSION_MAP = Object.fromEntries(BIBLE_VERSIONS.map(v => [v.id, v]));

// Normalização de texto sem acentos para busca tolerante a digitação no celular
export function normalizeSearchText(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

// Normaliza preservando distinção entre "Jó" e "João" antes de remover acentos
function normalizeBook(raw) {
  return normalizeSearchText(String(raw || '').replace(/\./g, ''));
}

const BOOK_TO_USFM = {
  // Pentateuco
  'genesis': 'GEN', 'gn': 'GEN',
  'exodo': 'EXO', 'ex': 'EXO',
  'levitico': 'LEV', 'lv': 'LEV',
  'numeros': 'NUM', 'nm': 'NUM',
  'deuteronomio': 'DEU', 'dt': 'DEU',
  // Históricos
  'josue': 'JOS', 'js': 'JOS',
  'juizes': 'JDG', 'jz': 'JDG',
  'rute': 'RUT', 'rt': 'RUT',
  '1 samuel': '1SA', '1 sm': '1SA', '1sm': '1SA',
  '2 samuel': '2SA', '2 sm': '2SA', '2sm': '2SA',
  '1 reis': '1KI', '1 rs': '1KI', '1rs': '1KI',
  '2 reis': '2KI', '2 rs': '2KI', '2rs': '2KI',
  '1 cronicas': '1CH', '1 cr': '1CH', '1cr': '1CH',
  '2 cronicas': '2CH', '2 cr': '2CH', '2cr': '2CH',
  'esdras': 'EZR', 'ed': 'EZR',
  'neemias': 'NEH', 'ne': 'NEH',
  'ester': 'EST', 'et': 'EST',
  // Poéticos
  'jo': 'JOB',
  'salmos': 'PSA', 'salmo': 'PSA', 'sl': 'PSA',
  'proverbios': 'PRO', 'pv': 'PRO',
  'eclesiastes': 'ECC', 'ec': 'ECC',
  'canticos': 'SNG', 'cantares': 'SNG', 'ct': 'SNG',
  // Profetas Maiores
  'isaias': 'ISA', 'is': 'ISA',
  'jeremias': 'JER', 'jr': 'JER',
  'lamentacoes': 'LAM', 'lm': 'LAM',
  'ezequiel': 'EZK', 'ez': 'EZK',
  'daniel': 'DAN', 'dn': 'DAN',
  // Profetas Menores
  'oseias': 'HOS', 'os': 'HOS',
  'joel': 'JOL', 'jl': 'JOL',
  'amos': 'AMO', 'am': 'AMO',
  'obadias': 'OBA', 'ob': 'OBA',
  'jonas': 'JON', 'jn': 'JON',
  'miqueias': 'MIC', 'mq': 'MIC',
  'naum': 'NAM', 'na': 'NAM',
  'habacuque': 'HAB', 'hc': 'HAB',
  'sofonias': 'ZEP', 'sf': 'ZEP',
  'ageu': 'HAG', 'ag': 'HAG',
  'zacarias': 'ZEC', 'zc': 'ZEC',
  'malaquias': 'MAL', 'ml': 'MAL',
  // Evangelhos & Atos
  'mateus': 'MAT', 'mt': 'MAT',
  'marcos': 'MRK', 'mc': 'MRK',
  'lucas': 'LUK', 'lc': 'LUK',
  'joao': 'JHN',
  'atos': 'ACT', 'at': 'ACT',
  // Epístolas
  'romanos': 'ROM', 'rm': 'ROM',
  '1 corintios': '1CO', '1 co': '1CO', '1co': '1CO',
  '2 corintios': '2CO', '2 co': '2CO', '2co': '2CO',
  'galatas': 'GAL', 'gl': 'GAL',
  'efesios': 'EPH', 'ef': 'EPH',
  'filipenses': 'PHP', 'fp': 'PHP',
  'colossenses': 'COL', 'cl': 'COL',
  '1 tessalonicenses': '1TH', '1 ts': '1TH', '1ts': '1TH',
  '2 tessalonicenses': '2TH', '2 ts': '2TH', '2ts': '2TH',
  '1 timoteo': '1TI', '1 tm': '1TI', '1tm': '1TI',
  '2 timoteo': '2TI', '2 tm': '2TI', '2tm': '2TI',
  'tito': 'TIT', 'tt': 'TIT',
  'filemom': 'PHM', 'fm': 'PHM',
  'hebreus': 'HEB', 'hb': 'HEB',
  'tiago': 'JAS', 'tg': 'JAS',
  '1 pedro': '1PE', '1 pe': '1PE', '1pe': '1PE',
  '2 pedro': '2PE', '2 pe': '2PE', '2pe': '2PE',
  '1 joao': '1JN', '1 jo': '1JN', '1jo': '1JN',
  '2 joao': '2JN', '2 jo': '2JN', '2jo': '2JN',
  '3 joao': '3JN', '3 jo': '3JN', '3jo': '3JN',
  'judas': 'JUD', 'jd': 'JUD',
  'apocalipse': 'REV', 'ap': 'REV'
};

const EXTRA_BIBLICAL_RE = /tradicao|josefo|eusebio|irineu|papias|atos de tome|atos de andre|antig\./i;

function resolveBookUsfm(bookName) {
  const norm = normalizeBook(bookName);
  if (!norm) return null;
  if (BOOK_TO_USFM[norm]) return BOOK_TO_USFM[norm];
  return null;
}

export const BOOK_DISPLAY = {
  GEN: 'Gênesis', EXO: 'Êxodo', LEV: 'Levítico', NUM: 'Números', DEU: 'Deuteronômio',
  JOS: 'Josué', JDG: 'Juízes', RUT: 'Rute', '1SA': '1 Samuel', '2SA': '2 Samuel',
  '1KI': '1 Reis', '2KI': '2 Reis', '1CH': '1 Crônicas', '2CH': '2 Crônicas',
  EZR: 'Esdras', NEH: 'Neemias', EST: 'Ester', JOB: 'Jó', PSA: 'Salmos',
  PRO: 'Provérbios', ECC: 'Eclesiastes', SNG: 'Cânticos', ISA: 'Isaías',
  JER: 'Jeremias', LAM: 'Lamentações', EZK: 'Ezequiel', DAN: 'Daniel',
  HOS: 'Oséias', JOL: 'Joel', AMO: 'Amós', OBA: 'Obadias', JON: 'Jonas',
  MIC: 'Miqueias', NAM: 'Naum', HAB: 'Habacuque', ZEP: 'Sofonias', HAG: 'Ageu',
  ZEC: 'Zacarias', MAL: 'Malaquias', MAT: 'Mateus', MRK: 'Marcos', LUK: 'Lucas',
  JHN: 'João', ACT: 'Atos', ROM: 'Romanos', '1CO': '1 Coríntios', '2CO': '2 Coríntios',
  GAL: 'Gálatas', EPH: 'Efésios', PHP: 'Filipenses', COL: 'Colossenses',
  '1TH': '1 Tessalonicenses', '2TH': '2 Tessalonicenses', '1TI': '1 Timóteo',
  '2TI': '2 Timóteo', TIT: 'Tito', PHM: 'Filemom', HEB: 'Hebreus', JAS: 'Tiago',
  '1PE': '1 Pedro', '2PE': '2 Pedro', '1JN': '1 João', '2JN': '2 João',
  '3JN': '3 João', JUD: 'Judas', REV: 'Apocalipse'
};

function buildUrl(usfm, chapter, versePart, versionId) {
  const ver = VERSION_MAP[versionId] || VERSION_MAP[DEFAULT_BIBLE_VERSION];
  const refCode = versePart ? `${usfm}.${chapter}.${versePart}` : `${usfm}.${chapter}`;
  return `https://www.bible.com/pt/bible/${ver.id}/${refCode}.${ver.code}`;
}

export function parseBibleRefs(refString, versionId = DEFAULT_BIBLE_VERSION) {
  if (!refString) return [];
  const segments = String(refString).split(/[;/]/).map(s => s.trim()).filter(Boolean);
  const results = [];
  let lastUsfm = null;

  for (const seg of segments) {
    if (EXTRA_BIBLICAL_RE.test(normalizeBook(seg))) continue;

    // Formato: optional "<livro> " + "<cap>" + optional ":<vers>" ou "–<capFim>"
    let bookRaw = '';
    let rest = seg;
    const bookMatch = seg.match(/^((?:[123]\s+)?[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)?)\s+(\d.*)$/);
    if (bookMatch) {
      const candidate = resolveBookUsfm(bookMatch[1]);
      if (candidate) {
        bookRaw = bookMatch[1];
        lastUsfm = candidate;
        rest = bookMatch[2].trim();
      } else {
        // Tenta apenas primeira palavra (ou "N palavra")
        const singleMatch = seg.match(/^((?:[123]\s+)?[A-Za-zÀ-ÿ]+)\s+(\d.*)$/);
        if (singleMatch && resolveBookUsfm(singleMatch[1])) {
          bookRaw = singleMatch[1];
          lastUsfm = resolveBookUsfm(singleMatch[1]);
          rest = singleMatch[2].trim();
        }
      }
    } else if (/^[A-Za-zÀ-ÿ\s]+$/.test(seg)) {
      const wholeBook = resolveBookUsfm(seg);
      if (wholeBook) {
        lastUsfm = wholeBook;
        results.push({
          label: BOOK_DISPLAY[wholeBook] || seg,
          usfm: wholeBook,
          startChapter: 1,
          endChapter: 150,
          url: buildUrl(wholeBook, 1, '', versionId)
        });
      }
      continue;
    }

    if (!lastUsfm) continue;

    // Ex.: "12:1-5", "16:14-15, 40", "7–12", "40", "13–17"
    const cvMatch = rest.match(/^(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?(?:\s*[-–]\s*(\d+))?/);
    if (!cvMatch) continue;

    const startChapter = Number(cvMatch[1]);
    const startVerse = cvMatch[2] ? Number(cvMatch[2]) : null;
    const endVerse = cvMatch[3] ? Number(cvMatch[3]) : null;
    const endChapterRange = !startVerse && cvMatch[4] ? Number(cvMatch[4]) : null;
    const endChapter = endChapterRange && endChapterRange >= startChapter ? endChapterRange : startChapter;

    let versePart = '';
    if (startVerse !== null) {
      versePart = endVerse && endVerse >= startVerse ? `${startVerse}-${endVerse}` : `${startVerse}`;
    }

    const displayBook = bookRaw ? (BOOK_DISPLAY[lastUsfm] || bookRaw) : (BOOK_DISPLAY[lastUsfm] || '');
    const label = bookRaw ? seg : `${displayBook} ${seg}`;

    results.push({
      label,
      usfm: lastUsfm,
      startChapter,
      endChapter,
      url: buildUrl(lastUsfm, startChapter, versePart, versionId)
    });
  }

  return results;
}

export const BOOK_ORDER = Object.keys(BOOK_DISPLAY);
const NT_START_INDEX = BOOK_ORDER.indexOf('MAT');

export function getBookDisplayName(usfm) {
  return BOOK_DISPLAY[usfm] || usfm || '';
}

export function getBookReadUrl(usfm, versionId = DEFAULT_BIBLE_VERSION) {
  if (!BOOK_DISPLAY[usfm]) return '';
  return buildUrl(usfm, 1, '', versionId);
}

export function getEventBookUsfms(ev) {
  const set = new Set();
  if (!ev) return set;
  for (const r of parseBibleRefs(ev.ref)) {
    if (r.usfm && BOOK_DISPLAY[r.usfm]) set.add(r.usfm);
  }
  if (Array.isArray(ev.books)) {
    for (const raw of ev.books) {
      const cleaned = String(raw || '')
        .replace(/\(.*?\)/g, '')
        .replace(/^(evangelho|epistola|epístola|carta|livro)\s+de\s+/i, '')
        .replace(/\s+de\s+si[aã]o$/i, '')
        .trim();
      const rangeMatch = cleaned.match(/^([123])\s*[-–]\s*([123])\s+(.+)$/);
      if (rangeMatch && Number(rangeMatch[1]) < Number(rangeMatch[2])) {
        let matchedAny = false;
        for (let n = Number(rangeMatch[1]); n <= Number(rangeMatch[2]); n++) {
          const usfm = resolveBookUsfm(`${n} ${rangeMatch[3]}`);
          if (usfm) {
            set.add(usfm);
            matchedAny = true;
          }
        }
        if (matchedAny) continue;
      }
      const direct = resolveBookUsfm(cleaned);
      if (direct) {
        set.add(direct);
        continue;
      }
      const parts = cleaned.split(/\s+/);
      if (parts.length > 1) {
        const lastTwo = resolveBookUsfm(parts.slice(-2).join(' '));
        if (lastTwo) { set.add(lastTwo); continue; }
        const lastOne = resolveBookUsfm(parts[parts.length - 1]);
        if (lastOne) set.add(lastOne);
      }
    }
  }
  return set;
}

export function buildBibleBookIndex(events) {
  const map = new Map();
  for (const ev of events || []) {
    const usfms = ev.bookUsfms instanceof Set ? ev.bookUsfms : getEventBookUsfms(ev);
    for (const usfm of usfms) {
      if (!BOOK_DISPLAY[usfm]) continue;
      let entry = map.get(usfm);
      if (!entry) {
        const orderIdx = BOOK_ORDER.indexOf(usfm);
        entry = {
          usfm,
          name: BOOK_DISPLAY[usfm],
          testament: orderIdx >= NT_START_INDEX ? 'nt' : 'ot',
          count: 0,
          charIds: new Set(),
          minYear: ev.year,
          maxYear: ev.year
        };
        map.set(usfm, entry);
      }
      entry.count += 1;
      if (ev.charId) entry.charIds.add(ev.charId);
      if (ev.year < entry.minYear) entry.minYear = ev.year;
      if (ev.year > entry.maxYear) entry.maxYear = ev.year;
    }
  }
  return BOOK_ORDER.map(usfm => map.get(usfm)).filter(Boolean);
}

export function matchesChapterQuery(refString, rawQuery) {
  const q = String(rawQuery || '').trim();
  const match = q.match(/^((?:[123]\s+)?[A-Za-zÀ-ÿ]+)\s+(\d{1,3})$/);
  if (!match) return false;
  const queryUsfm = resolveBookUsfm(match[1]);
  if (!queryUsfm) return false;
  const chapter = Number(match[2]);
  if (!Number.isInteger(chapter) || chapter <= 0) return false;

  const refs = parseBibleRefs(refString);
  return refs.some(item =>
    item.usfm === queryUsfm && chapter >= item.startChapter && chapter <= item.endChapter
  );
}
