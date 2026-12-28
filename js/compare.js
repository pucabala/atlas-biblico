// js/compare.js — Comparador "Quem Viveu Junto?" (Sincronismo Bíblico)

import { CHAR_MAP, ENCOUNTERS } from '../data/characters.js';
import { EMPIRES, SUBPLACES } from '../data/geography.js';
import { haversineKm } from './map.js';
import { formatYear } from './timeline.js';
import { describeBrazilianDistance } from './distance-compare.js';

function getSpan(ch) {
  const years = ch.events.map(e => e.year);
  return { start: Math.min(...years), end: Math.max(...years) };
}

function getEventAtOrNearYear(ch, year) {
  const sorted = ch.events.slice().sort((a, b) => a.year - b.year);
  let best = sorted[0];
  let bestDist = Math.abs(best.year - year);
  for (const ev of sorted) {
    const d = Math.abs(ev.year - year);
    if (d < bestDist || (d === bestDist && ev.year <= year)) {
      best = ev;
      bestDist = d;
    }
  }
  return best;
}

function getEmpireName(year) {
  const emp = EMPIRES.find(e => year >= e.start && year <= e.end);
  return emp ? emp.name : 'Período Histórico';
}

export function compareCharacters(idA, idB) {
  if (!idA || !idB || idA === idB) return null;
  const charA = CHAR_MAP[idA];
  const charB = CHAR_MAP[idB];
  if (!charA || !charB || !charA.events?.length || !charB.events?.length) return null;

  const spanA = getSpan(charA);
  const spanB = getSpan(charB);

  const overlapStart = Math.max(spanA.start, spanB.start);
  const overlapEnd = Math.min(spanA.end, spanB.end);
  const contemporaries = overlapStart <= overlapEnd;
  const overlapYears = contemporaries ? Math.max(1, Math.round(overlapEnd - overlapStart)) : 0;
  const gapYears = contemporaries
    ? 0
    : Math.max(1, Math.round(overlapStart - overlapEnd));

  const earlierChar = spanA.start <= spanB.start ? charA : charB;
  const laterChar = earlierChar === charA ? charB : charA;

  const sharedEncounters = ENCOUNTERS.filter(
    enc => enc.chars.includes(charA.id) && enc.chars.includes(charB.id)
  );

  let focusYear;
  if (sharedEncounters.length > 0) {
    focusYear = sharedEncounters[0].year;
  } else if (contemporaries) {
    focusYear = Math.round((overlapStart + overlapEnd) / 2);
  } else {
    focusYear = Math.round((spanA.start + spanB.start) / 2);
  }

  const evA = getEventAtOrNearYear(charA, focusYear);
  const evB = getEventAtOrNearYear(charB, focusYear);
  const subplaceA = SUBPLACES[evA.subplace] || null;
  const subplaceB = SUBPLACES[evB.subplace] || null;

  const distanceKm = (subplaceA && subplaceB)
    ? haversineKm(subplaceA.lat, subplaceA.lng, subplaceB.lat, subplaceB.lng)
    : null;
  const distanceBrazil = (distanceKm !== null && distanceKm > 0)
    ? describeBrazilianDistance(distanceKm)
    : null;

  // Maior distância simultânea durante os anos de sobreposição (ex.: Jeremias no Egito × Daniel na Babilônia em 582 a.C.)
  let maxDistanceKm = 0;
  let maxDistanceYear = null;
  let maxSubplaceA = null;
  let maxSubplaceB = null;
  if (contemporaries) {
    const sampleYears = new Set([overlapStart, overlapEnd, Math.round((overlapStart + overlapEnd) / 2)]);
    for (const ev of [...charA.events, ...charB.events]) {
      if (ev.year >= overlapStart && ev.year <= overlapEnd) sampleYears.add(ev.year);
    }
    for (const sy of sampleYears) {
      const ea = getEventAtOrNearYear(charA, sy);
      const eb = getEventAtOrNearYear(charB, sy);
      const spa = SUBPLACES[ea.subplace];
      const spb = SUBPLACES[eb.subplace];
      if (!spa || !spb) continue;
      const d = haversineKm(spa.lat, spa.lng, spb.lat, spb.lng);
      if (d > maxDistanceKm) {
        maxDistanceKm = d;
        maxDistanceYear = sy;
        maxSubplaceA = spa;
        maxSubplaceB = spb;
      }
    }
  }
  const maxDistanceBrazil = maxDistanceKm > 0 ? describeBrazilianDistance(maxDistanceKm) : null;

  const empireName = getEmpireName(focusYear);
  const recommendedTestament = charA.testament === charB.testament ? charA.testament : 'all';

  let summaryText;
  if (sharedEncounters.length > 0) {
    const enc = sharedEncounters[0];
    summaryText = `${charA.short} e ${charB.short} se encontraram em ${enc.title} (${formatYear(enc.year)}).`;
  } else if (contemporaries) {
    const distPart = distanceKm !== null && distanceKm > 0
      ? ` Separados por ~${distanceKm.toLocaleString('pt-BR')} km em ${formatYear(focusYear)}.`
      : ` Ambos na mesma região em ${formatYear(focusYear)}.`;
    summaryText = `${charA.short} e ${charB.short} viveram na mesma época (${formatYear(overlapStart)} – ${formatYear(overlapEnd)}).${distPart}`;
  } else {
    summaryText = `${earlierChar.short} antecedeu ${laterChar.short} em cerca de ${gapYears.toLocaleString('pt-BR')} anos.`;
  }

  return {
    charA,
    charB,
    spanA,
    spanB,
    contemporaries,
    overlapStart: contemporaries ? overlapStart : null,
    overlapEnd: contemporaries ? overlapEnd : null,
    overlapYears,
    gapYears,
    earlierChar,
    laterChar,
    sharedEncounters,
    focusYear,
    evA,
    evB,
    subplaceA,
    subplaceB,
    distanceKm,
    distanceBrazil,
    maxDistanceKm,
    maxDistanceYear,
    maxDistanceBrazil,
    maxSubplaceA,
    maxSubplaceB,
    empireName,
    recommendedTestament,
    summaryText
  };
}
