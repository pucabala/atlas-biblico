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

function buildGeographyQuestion(rng) {
  const pool = ALL_EVENTS.filter(ev => {
    if (ev.source !== 'bible' || !SUBPLACES[ev.subplace]) return false;
    const placeName = normText(shortPlaceName(ev.subplace));
    const titleNorm = normText(ev.title);
    const placeTokens = placeName.split(/[\s/\-]+/).filter(t => t.length >= 4);
    if (titleNorm.includes(placeName)) return false;
    if (placeTokens.some(tok => titleNorm.includes(tok))) return false;
    return true;
  });
  const target = pick(pool.length ? pool : ALL_EVENTS.filter(ev => ev.source === 'bible'), rng);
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

function buildChronologyQuestion(rng) {
  const pool = ALL_EVENTS.filter(ev => ev.source === 'bible');
  const first = pick(pool, rng);
  const farCandidates = pool.filter(ev =>
    ev.charId !== first.charId && Math.abs(ev.year - first.year) >= 150
  );
  const second = pick(farCandidates, rng);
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

function buildCharacterQuestion(rng) {
  const titleCounts = new Map();
  for (const ev of ALL_EVENTS) {
    titleCounts.set(ev.title, (titleCounts.get(ev.title) || 0) + 1);
  }
  const uniquePool = ALL_EVENTS.filter(ev =>
    ev.source === 'bible' &&
    titleCounts.get(ev.title) === 1 &&
    ev.title.length >= 8 &&
    !ev.title.toLowerCase().includes(ev.charShort.toLowerCase()) &&
    !ev.title.toLowerCase().includes(ev.charName.split(' ')[0].toLowerCase())
  );
  const target = pick(uniquePool, rng);
  const correct = target.charShort;
  const sameTestament = CHARACTERS.filter(c =>
    c.id !== target.charId && c.testament === target.testament
  ).map(c => c.short);
  const distractors = shuffle(Array.from(new Set(sameTestament)), rng).slice(0, 3);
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

function buildEmpireQuestion(rng) {
  const pool = ALL_EVENTS.filter(ev =>
    ev.source === 'bible' && EMPIRES.some(emp => ev.year >= emp.start && ev.year <= emp.end)
  );
  const target = pick(pool, rng);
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

function buildSynchronismQuestion(rng) {
  const charPairs = [];
  for (const ch of CHARACTERS) {
    const mates = Array.from(CO_PRESENCE.get(ch.id) || [])
      .map(id => CHAR_MAP[id])
      .filter(Boolean);
    if (!mates.length) continue;
    const span = charSpan(ch);
    const far = CHARACTERS.filter(other => {
      if (other.id === ch.id || CO_PRESENCE.get(ch.id)?.has(other.id)) return false;
      const oSpan = charSpan(other);
      return oSpan.max < span.min - 250 || oSpan.min > span.max + 250;
    });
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

export function formatQuizShareText({ number, results, elapsedSec = 0, streak = 1, siteUrl = '' }) {
  const score = results.filter(Boolean).length;
  const total = results.length;
  const blocks = results.map(ok => (ok ? '🟩' : '🟥')).join('');
  const cleanUrl = siteUrl ? siteUrl.split('#')[0] : '';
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
