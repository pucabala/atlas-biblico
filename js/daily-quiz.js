// js/daily-quiz.js — Desafio Diário Bíblico determinístico por data (estilo Termo/Wordle, zero backend)

import { CHARACTERS, CHAR_MAP, ENCOUNTERS } from '../data/characters.js';
import { EMPIRES, SUBPLACES } from '../data/geography.js';
import { ALL_EVENTS, CO_PRESENCE } from './atlas-selectors.js';
import { formatYear } from './timeline.js';

const STORAGE_KEY = 'atlas_quiz_history_v1';
const EPOCH_UTC = Date.UTC(2026, 0, 1);

function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function shortPlaceName(subplaceKey) {
  const sp = SUBPLACES[subplaceKey];
  return sp ? sp.name.split(' (')[0] : subplaceKey;
}

function charSpan(ch) {
  const years = ch.events.map(e => e.year);
  return { min: Math.min(...years), max: Math.max(...years) };
}

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getChallengeNumber(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  if (!y || !m || !d) return 1;
  const days = Math.floor((Date.UTC(y, m - 1, d) - EPOCH_UTC) / 86400000) + 1;
  return Math.max(1, days);
}

function normText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export const QUIZ_THEMES = [
  { id: 'daily', short: 'Diário', label: 'Desafio Diário', charIds: null },
  {
    id: 'paulo',
    short: 'Paulo',
    label: 'Viagens de Paulo & Atos',
    charIds: ['paulo', 'barnabe', 'silas', 'lucas', 'timoteo', 'tito', 'lidia', 'priscila_aquila', 'apolo', 'pedro', 'estevao', 'filipe', 'cornelio']
  },
  {
    id: 'exodo',
    short: 'Êxodo',
    label: 'Êxodo & Deserto',
    charIds: ['moises', 'arao', 'miria', 'josue', 'calebe', 'raabe']
  },
  {
    id: 'jesus',
    short: 'Jesus',
    label: 'Vida & Milagres de Jesus',
    charIds: ['jesus', 'maria', 'jose_nazare', 'joao_batista', 'pedro', 'joao_apostolo', 'maria_madalena', 'marta_maria_lazaro', 'nicodemos', 'zaqueu', 'tome', 'mateus']
  },
  {
    id: 'mulheres',
    short: 'Mulheres',
    label: 'Mulheres da Bíblia',
    charIds: ['sara', 'hagar_ismael', 'rebeca', 'miria', 'raabe', 'debora', 'rute', 'ana', 'ester', 'maria', 'maria_madalena', 'marta_maria_lazaro', 'lidia', 'priscila_aquila']
  },
  { id: 'ot', short: 'AT', label: 'Antigo Testamento', testament: 'ot' },
  { id: 'nt', short: 'NT', label: 'Novo Testamento', testament: 'nt' }
];

const QUIZ_THEME_MAP = Object.fromEntries(QUIZ_THEMES.map(t => [t.id, t]));
const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidDateKey(dateKey) {
  const m = DATE_KEY_RE.exec(String(dateKey || ''));
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function buildQuizRoomParam(themeId, dateKey) {
  if (!QUIZ_THEME_MAP[themeId] || themeId === 'daily' || !isValidDateKey(dateKey)) return '';
  return `${themeId}-${dateKey}`;
}

export function parseQuizRoomParam(raw) {
  const m = /^([a-z]+)-(\d{4}-\d{2}-\d{2})$/.exec(String(raw || '').trim().toLowerCase());
  if (!m) return null;
  const [, themeId, dateKey] = m;
  const theme = QUIZ_THEME_MAP[themeId];
  if (!theme || themeId === 'daily' || !isValidDateKey(dateKey)) return null;
  return { themeId, dateKey, theme };
}

export function parseQuizRoomFromHash(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  return parseQuizRoomParam(params.get('quiz'));
}

function getThemePool(themeId) {
  const theme = QUIZ_THEME_MAP[themeId] || QUIZ_THEME_MAP.daily;
  const allBible = ALL_EVENTS.filter(ev => ev.source === 'bible');
  if (theme.id === 'daily') {
    return { theme, chars: CHARACTERS, events: allBible };
  }
  const chars = theme.testament
    ? CHARACTERS.filter(c => c.testament === theme.testament)
    : CHARACTERS.filter(c => theme.charIds?.includes(c.id));
  const charIdSet = new Set(chars.map(c => c.id));
  const events = allBible.filter(ev => charIdSet.has(ev.charId));
  return {
    theme,
    chars: chars.length ? chars : CHARACTERS,
    events: events.length >= 5 ? events : allBible
  };
}

function buildGeographyQuestion(rng, eventsPool = null, excludeKeys = null) {
  const base = (eventsPool || ALL_EVENTS.filter(ev => ev.source === 'bible'));
  const filtered = excludeKeys?.size ? base.filter(ev => !excludeKeys.has(ev.key)) : base;
  const source = filtered.length ? filtered : base;
  const pool = source.filter(ev => {
    if (ev.source !== 'bible' || !SUBPLACES[ev.subplace]) return false;
    const placeName = normText(shortPlaceName(ev.subplace));
    const titleNorm = normText(ev.title);
    const placeTokens = placeName.split(/[\s/\-]+/).filter(t => t.length >= 4);
    if (titleNorm.includes(placeName)) return false;
    if (placeTokens.some(tok => titleNorm.includes(tok))) return false;
    return true;
  });
  const target = pick(pool.length ? pool : source, rng);
  if (excludeKeys && target?.key) excludeKeys.add(target.key);
  const targetSp = SUBPLACES[target.subplace];
  const correct = shortPlaceName(target.subplace);

  // Deduplica polos por shortPlaceName e prioriza separação geográfica ampla (>= 2.0°) para pinos bem distribuídos no mini-mapa
  const uniqueEntries = [];
  const seenNames = new Set([correct]);
  for (const [spKey, sp] of Object.entries(SUBPLACES)) {
    const label = shortPlaceName(spKey);
    if (seenNames.has(label)) continue;
    seenNames.add(label);
    uniqueEntries.push({ subplace: spKey, label, lat: sp.lat, lng: sp.lng });
  }
  const chosen = [{ subplace: target.subplace, label: correct, lat: targetSp.lat, lng: targetSp.lng }];
  const shuffledEntries = shuffle(uniqueEntries, rng);
  for (const minDist of [2.2, 1.2, 0.7]) {
    if (chosen.length >= 4) break;
    for (const cand of shuffledEntries) {
      if (chosen.length >= 4) break;
      if (chosen.some(c => c.label === cand.label)) continue;
      if (chosen.every(c => Math.hypot(cand.lat - c.lat, cand.lng - c.lng) >= minDist)) {
        chosen.push(cand);
      }
    }
  }
  const mixed = shuffle(chosen, rng);
  const options = mixed.map(item => item.label);
  const letters = ['A', 'B', 'C', 'D'];
  const mapChoices = mixed.map((item, idx) => ({
    idx,
    letter: letters[idx],
    label: item.label,
    subplace: item.subplace,
    lat: item.lat,
    lng: item.lng
  }));
  return {
    id: `geo_${target.key}`,
    type: 'Geografia',
    prompt: `Onde aconteceu «${target.title}» (${target.charShort})?`,
    options,
    mapChoices,
    answerIdx: options.indexOf(correct),
    explanation: `${target.charName} esteve em ${correct} (${target.approx ? 'c. ' : ''}${formatYear(target.year)}).`,
    ref: target.ref,
    eventKey: target.key,
    charId: target.charId,
    eventTitle: target.title
  };
}

function buildChronologyQuestion(rng, eventsPool = null, excludeKeys = null) {
  const isThemed = Boolean(eventsPool);
  const pool = isThemed ? eventsPool : ALL_EVENTS.filter(ev => ev.source === 'bible');
  const firstPool = (isThemed && excludeKeys?.size)
    ? pool.filter(ev => !excludeKeys.has(ev.key))
    : pool;
  const first = pick(firstPool.length ? firstPool : pool, rng);
  let second = null;
  if (!isThemed) {
    const farCandidates = pool.filter(ev =>
      ev.charId !== first.charId && Math.abs(ev.year - first.year) >= 150
    );
    second = pick(farCandidates, rng);
  } else {
    for (const minGap of [150, 30, 5, 1]) {
      const cands = pool.filter(ev =>
        ev.key !== first.key &&
        ev.charId !== first.charId &&
        Math.abs(ev.year - first.year) >= minGap &&
        !excludeKeys?.has(ev.key)
      );
      if (cands.length) { second = pick(cands, rng); break; }
    }
    if (!second) {
      for (const minGap of [150, 30, 5, 1]) {
        const cands = pool.filter(ev =>
          ev.key !== first.key &&
          ev.charId !== first.charId &&
          Math.abs(ev.year - first.year) >= minGap
        );
        if (cands.length) { second = pick(cands, rng); break; }
      }
    }
    if (!second) {
      const sameCharDiffYear = pool.filter(ev => ev.key !== first.key && ev.year !== first.year);
      second = pick(sameCharDiffYear.length ? sameCharDiffYear : ALL_EVENTS.filter(ev => ev.source === 'bible' && Math.abs(ev.year - first.year) >= 30), rng);
    }
    if (excludeKeys) {
      excludeKeys.add(first.key);
      if (second?.key) excludeKeys.add(second.key);
    }
  }
  const earlier = first.year < second.year ? first : second;
  const later = first.year < second.year ? second : first;
  const optA = `${first.charShort}: ${first.title}`;
  const optB = `${second.charShort}: ${second.title}`;
  const options = shuffle([optA, optB], rng);
  const correctText = earlier === first ? optA : optB;
  return {
    id: `chr_${first.key}_${second.key}`,
    type: 'Cronologia',
    prompt: 'Qual destes fatos bíblicos aconteceu PRIMEIRO?',
    options,
    answerIdx: options.indexOf(correctText),
    explanation: `${earlier.charShort} (${formatYear(earlier.year)}) veio antes de ${later.charShort} (${formatYear(later.year)}).`,
    ref: `${earlier.ref}; ${later.ref}`,
    eventKey: earlier.key,
    charId: earlier.charId,
    eventTitle: earlier.title
  };
}

function buildCharacterQuestion(rng, eventsPool = null, charsPool = null, excludeKeys = null) {
  const titleCounts = new Map();
  for (const ev of ALL_EVENTS) {
    titleCounts.set(ev.title, (titleCounts.get(ev.title) || 0) + 1);
  }
  const base = eventsPool || ALL_EVENTS;
  const filtered = excludeKeys?.size ? base.filter(ev => !excludeKeys.has(ev.key)) : base;
  const src = filtered.length ? filtered : base;
  const uniquePool = src.filter(ev =>
    ev.source === 'bible' &&
    titleCounts.get(ev.title) === 1 &&
    ev.title.length >= 8 &&
    !ev.title.toLowerCase().includes(ev.charShort.toLowerCase()) &&
    !ev.title.toLowerCase().includes(ev.charName.split(' ')[0].toLowerCase())
  );
  const fallbackPool = uniquePool.length ? uniquePool : base.filter(ev => ev.source === 'bible' && titleCounts.get(ev.title) === 1);
  const target = pick(fallbackPool.length ? fallbackPool : ALL_EVENTS.filter(ev => ev.source === 'bible' && titleCounts.get(ev.title) === 1), rng);
  if (excludeKeys && target?.key) excludeKeys.add(target.key);
  const correct = target.charShort;
  let distractors = [];
  if (charsPool) {
    const themeCandidates = Array.from(new Set(
      charsPool.filter(c => c.id !== target.charId && c.short !== correct).map(c => c.short)
    ));
    distractors = shuffle(themeCandidates, rng).slice(0, 3);
    if (distractors.length < 3) {
      const extra = Array.from(new Set(
        CHARACTERS
          .filter(c => c.id !== target.charId && c.short !== correct && !distractors.includes(c.short) && c.testament === target.testament)
          .map(c => c.short)
      ));
      distractors = distractors.concat(shuffle(extra, rng).slice(0, 3 - distractors.length));
    }
  } else {
    const sameTestament = CHARACTERS.filter(c =>
      c.id !== target.charId && c.testament === target.testament
    ).map(c => c.short);
    distractors = shuffle(Array.from(new Set(sameTestament)), rng).slice(0, 3);
  }
  const options = shuffle([correct, ...distractors], rng);
  return {
    id: `who_${target.key}`,
    type: 'Personagem',
    prompt: `Qual personagem protagonizou «${target.title}» em ${shortPlaceName(target.subplace)}?`,
    options,
    answerIdx: options.indexOf(correct),
    explanation: `Foi ${target.charName} em ${shortPlaceName(target.subplace)} (${target.approx ? 'c. ' : ''}${formatYear(target.year)}).`,
    ref: target.ref,
    eventKey: target.key,
    charId: target.charId,
    eventTitle: target.title
  };
}

function buildEmpireQuestion(rng, eventsPool = null, excludeKeys = null) {
  const base = eventsPool || ALL_EVENTS;
  const filtered = excludeKeys?.size ? base.filter(ev => !excludeKeys.has(ev.key)) : base;
  const src = filtered.length ? filtered : base;
  const pool = src.filter(ev =>
    ev.source === 'bible' && EMPIRES.some(emp => ev.year >= emp.start && ev.year <= emp.end)
  );
  const target = pick(pool.length ? pool : ALL_EVENTS.filter(ev => ev.source === 'bible' && EMPIRES.some(emp => ev.year >= emp.start && ev.year <= emp.end)), rng);
  if (excludeKeys && target?.key) excludeKeys.add(target.key);
  const empire = EMPIRES.find(emp => target.year >= emp.start && target.year <= emp.end);
  const correct = empire.short;
  const distractors = shuffle(
    EMPIRES.map(e => e.short).filter(name => name !== correct),
    rng
  ).slice(0, 3);
  const options = shuffle([correct, ...distractors], rng);
  return {
    id: `emp_${target.key}`,
    type: 'Império',
    prompt: `Qual período/império vigorava na época de ${target.charShort} («${target.title}»)?`,
    options,
    answerIdx: options.indexOf(correct),
    explanation: `Em ${target.approx ? 'c. ' : ''}${formatYear(target.year)}, vigorava ${empire.name}.`,
    ref: target.ref,
    eventKey: target.key,
    charId: target.charId,
    eventTitle: target.title
  };
}

function buildSynchronismQuestion(rng, charsPool = null) {
  const srcChars = charsPool || CHARACTERS;
  const srcIdSet = new Set(srcChars.map(c => c.id));
  const charPairs = [];
  for (const ch of srcChars) {
    const allMates = Array.from(CO_PRESENCE.get(ch.id) || [])
      .map(id => CHAR_MAP[id])
      .filter(Boolean);
    const themeMates = charsPool ? allMates.filter(m => srcIdSet.has(m.id)) : allMates;
    const mates = themeMates.length ? themeMates : allMates;
    if (!mates.length) continue;
    const span = charSpan(ch);
    const themeFar = srcChars.filter(other => {
      if (other.id === ch.id || CO_PRESENCE.get(ch.id)?.has(other.id)) return false;
      const oSpan = charSpan(other);
      return oSpan.max < span.min - 250 || oSpan.min > span.max + 250;
    });
    const globalFar = CHARACTERS.filter(other => {
      if (other.id === ch.id || CO_PRESENCE.get(ch.id)?.has(other.id)) return false;
      const oSpan = charSpan(other);
      return oSpan.max < span.min - 250 || oSpan.min > span.max + 250;
    });
    const far = !charsPool
      ? globalFar
      : (themeFar.length >= 3 ? themeFar : Array.from(new Set([...themeFar, ...globalFar])));
    if (far.length >= 3) charPairs.push({ ch, mates, far });
  }
  const choice = pick(charPairs, rng);
  const mate = pick(choice.mates, rng);
  const distractors = shuffle(choice.far, rng).slice(0, 3).map(c => c.short);
  const correct = mate.short;
  const options = shuffle([correct, ...distractors], rng);
  const sharedEnc = ENCOUNTERS.find(e => e.chars.includes(choice.ch.id) && e.chars.includes(mate.id));
  const evRef = ALL_EVENTS.find(e => e.charId === choice.ch.id && Math.abs(e.year - (sharedEnc ? sharedEnc.year : charSpan(mate).min)) <= 3)
    || ALL_EVENTS.find(e => e.charId === choice.ch.id);

  return {
    id: `syn_${choice.ch.id}_${mate.id}`,
    type: 'Sincronismo',
    prompt: `Quem viveu na mesma época que ${choice.ch.short}?`,
    options,
    answerIdx: options.indexOf(correct),
    explanation: sharedEnc
      ? `${choice.ch.short} e ${mate.short} estiveram juntos em «${sharedEnc.title}» (${formatYear(sharedEnc.year)}).`
      : `${choice.ch.short} e ${mate.short} foram contemporâneos no mesmo local e período.`,
    ref: sharedEnc ? sharedEnc.ref : (evRef?.ref || ''),
    eventKey: evRef?.key || null,
    charId: evRef?.charId || choice.ch.id,
    eventTitle: evRef?.title || ''
  };
}

export function generateDailyQuiz(dateKey, salt = '') {
  const seed = hashSeed(`${dateKey}::${salt}`)();
  const rng = mulberry32(seed);
  return [
    buildGeographyQuestion(rng),
    buildChronologyQuestion(rng),
    buildCharacterQuestion(rng),
    buildEmpireQuestion(rng),
    buildSynchronismQuestion(rng)
  ];
}

export function generateThemedQuiz(themeId, dateKey, salt = '') {
  if (!themeId || themeId === 'daily' || !QUIZ_THEME_MAP[themeId]) {
    return generateDailyQuiz(dateKey, salt);
  }
  const { chars, events } = getThemePool(themeId);
  const seed = hashSeed(`theme::${themeId}::${dateKey}::${salt}`)();
  const rng = mulberry32(seed);
  const excludeKeys = new Set();
  return [
    buildGeographyQuestion(rng, events, excludeKeys),
    buildChronologyQuestion(rng, events, excludeKeys),
    buildCharacterQuestion(rng, events, chars, excludeKeys),
    buildEmpireQuestion(rng, events, excludeKeys),
    buildSynchronismQuestion(rng, chars)
  ];
}

export function formatQuizShareText({
  number,
  results,
  elapsedSec = 0,
  streak = 1,
  siteUrl = '',
  themeId = 'daily',
  themeLabel = '',
  roomUrl = ''
}) {
  const score = results.filter(Boolean).length;
  const total = results.length;
  const blocks = results.map(ok => (ok ? '🟩' : '🟥')).join('');
  const cleanUrl = siteUrl ? siteUrl.split('#')[0] : '';
  if (themeId && themeId !== 'daily') {
    const label = themeLabel || QUIZ_THEME_MAP[themeId]?.label || themeId;
    const shareTarget = roomUrl || cleanUrl;
    return [
      `Atlas Bíblico — Desafio ${label}`,
      `🗺️ ${score}/${total} · ⏱️ ${Math.max(1, Math.round(elapsedSec))}s · Modo Grupo`,
      blocks,
      shareTarget ? `Jogue as mesmas 5 perguntas 👉 ${shareTarget}` : 'Jogue as mesmas 5 perguntas!'
    ].join('\n');
  }
  const streakLabel = streak === 1 ? '1 dia' : `${streak} dias`;
  return [
    `Atlas Bíblico — Desafio #${number}`,
    `🗺️ ${score}/${total} · ⏱️ ${Math.max(1, Math.round(elapsedSec))}s · 🔥 Sequência: ${streakLabel}`,
    blocks,
    cleanUrl ? `Consegue bater? 👉 ${cleanUrl}` : 'Consegue bater?'
  ].join('\n');
}

function prevDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function createQuizStore(storage) {
  function readAll() {
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeAll(data) {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function getEntry(dateKey) {
    return readAll()[dateKey] || null;
  }

  function saveEntry(dateKey, entry) {
    const all = readAll();
    all[dateKey] = {
      score: entry.score,
      total: entry.total,
      results: entry.results,
      elapsedSec: Math.max(1, Math.round(entry.elapsedSec || 1))
    };
    writeAll(all);
    return all[dateKey];
  }

  function getStreak(todayKey) {
    const all = readAll();
    let streak = 0;
    let cursor = all[todayKey] ? todayKey : prevDateKey(todayKey);
    while (all[cursor]) {
      streak++;
      cursor = prevDateKey(cursor);
    }
    return streak;
  }

  function getStats() {
    const values = Object.values(readAll());
    return {
      played: values.length,
      perfect: values.filter(v => v.score === v.total && v.total > 0).length
    };
  }

  return { getEntry, saveEntry, getStreak, getStats };
}
