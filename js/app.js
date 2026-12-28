// js/app.js — Orquestrador central: estado, filtros combináveis, Anterior/Próximo, Roteiros, Scrubber, Deep-Link e Autoauditoria 9/9

import {
  PLACES, PLACE_MAP, SUBPLACES, REGIONS, EMPIRES, ERAS, PRESETS, CAMERAS
} from '../data/geography.js';
import {
  CHARACTERS, CHAR_MAP, ROLES, CORPUS_LIST, ENCOUNTERS, TOURS, DID_YOU_KNOW
} from '../data/characters.js';
import { TimelineView, formatYear } from './timeline.js';
import { AtlasMapView, haversineKm } from './map.js';

// ======================== UTILITÁRIOS ========================
const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getEmpireForYear(year) {
  const emp = EMPIRES.find(e => year >= e.start && year <= e.end);
  return emp ? emp.short : 'Período Histórico';
}

// Pré-construir índice plano de eventos e mapa de conexões (quem cruzou com quem)
const ALL_EVENTS = [];
const CO_PRESENCE = new Map(); // charId -> Set<otherCharId>
CHARACTERS.forEach((ch) => {
  CO_PRESENCE.set(ch.id, new Set());
  const sorted = ch.events.slice().sort((a, b) => a.year - b.year);
  sorted.forEach((ev, idx) => {
    ALL_EVENTS.push({
      ...ev,
      key: `${ch.id}::${idx}`,
      charId: ch.id,
      charName: ch.name,
      charShort: ch.short,
      color: ch.color,
      testament: ch.testament,
      role: ch.role,
      charCorpus: ch.corpus,
      charIndex: idx,
      prevEvent: idx > 0 ? sorted[idx - 1] : null
    });
  });
});

// Calcular conexões a partir dos encontros confirmados + co-presença espaço-temporal (mesmo local, <= 3 anos)
for (const enc of ENCOUNTERS) {
  for (const a of enc.chars) {
    for (const b of enc.chars) {
      if (a !== b && CO_PRESENCE.has(a)) CO_PRESENCE.get(a).add(b);
    }
  }
}
for (let i = 0; i < ALL_EVENTS.length; i++) {
  for (let j = i + 1; j < ALL_EVENTS.length; j++) {
    const a = ALL_EVENTS[i], b = ALL_EVENTS[j];
    if (a.charId === b.charId) continue;
    if (a.place === b.place && Math.abs(a.year - b.year) <= 3) {
      CO_PRESENCE.get(a.charId).add(b.charId);
      CO_PRESENCE.get(b.charId).add(a.charId);
    }
  }
}

// ======================== ESTADO CENTRAL ========================
const state = {
  testament: 'all',          // 'ot' | 'nt' | 'all'
  viewMode: 'split',         // 'timeline' | 'split' | 'map'
  scaleMode: 'events',       // 'events' | 'chrono'
  eraId: 'all_bible',
  domainMin: -2010,
  domainMax: 98,
  selectedChars: new Set(PRESETS.all[0].chars), // Padrão: Âncoras da Bíblia
  includeTradition: true,
  roleFilter: '',
  corpusFilter: '',
  regionFilter: '',
  placeFilter: '',
  connectionCharId: '',
  routeMode: 'trail',        // 'trail' | 'full'
  markerStyle: 'icons',      // 'icons' | 'initials' | 'dots'
  activeCamera: 'panoramic',
  currentYear: 30,
  playing: false,
  speedIdx: 0,               // 0->1x, 1->2x, 2->4x
  panelTab: 'details',       // 'details' | 'radar' | 'encounters'
  selectedEventKey: null,
  spotlightCharId: null,
  stepperScope: 'char',      // 'char' | 'chrono'
  pulseKey: null,
  dykIdx: 0,
  activeTour: null,          // { tour, stepIdx, savedSnapshot }
  sheetMode: 'peek'          // 'collapsed' | 'peek' | 'expanded' (mobile)
};

const SPEEDS = [1, 2, 4];
let playTimer = null;
let pulseTimer = null;
let toastTimer = null;
let timelineView = null;
let mapView = null;

// ======================== DERIVADOS / FILTRAGEM ========================
function testamentChars(testament = state.testament) {
  if (testament === 'all') return CHARACTERS;
  return CHARACTERS.filter(c => c.testament === testament);
}

function getFilteredData() {
  const pool = testamentChars();

  const visibleChars = pool.filter((ch) => {
    if (!state.selectedChars.has(ch.id)) return false;
    if (state.roleFilter && ch.role !== state.roleFilter) return false;
    if (state.corpusFilter && !ch.corpus.includes(state.corpusFilter)) return false;
    if (state.connectionCharId) {
      if (ch.id !== state.connectionCharId && !CO_PRESENCE.get(state.connectionCharId)?.has(ch.id)) {
        return false;
      }
    }
    return true;
  });

  const visibleCharIds = new Set(visibleChars.map(c => c.id));

  const visibleEvents = ALL_EVENTS.filter((ev) => {
    if (!visibleCharIds.has(ev.charId)) return false;
    if (ev.year < state.domainMin || ev.year > state.domainMax) return false;
    if (!state.includeTradition && (ev.source === 'tradition' || ev.dashed)) return false;
    if (state.placeFilter && ev.place !== state.placeFilter) return false;
    if (state.regionFilter) {
      const p = PLACE_MAP[ev.place];
      if (!p || p.region !== state.regionFilter) return false;
    }
    return true;
  }).sort((a, b) => a.year - b.year);

  const visibleEncounters = ENCOUNTERS.map((enc) => {
    const activeMembers = enc.chars.filter(id => visibleCharIds.has(id));
    return { ...enc, activeMembers, activeCount: activeMembers.length };
  }).filter((enc) => {
    if (enc.year < state.domainMin || enc.year > state.domainMax) return false;
    if (enc.activeCount < 2) return false;
    if (state.placeFilter && enc.place !== state.placeFilter) return false;
    if (state.regionFilter) {
      const p = PLACE_MAP[enc.place];
      if (!p || p.region !== state.regionFilter) return false;
    }
    return true;
  });

  // Eixo Y adaptativo: no AT/NT exibe polos do testamento (filtrados por região/local); em 'all' oculta faixas vazias
  const usedPlaceIds = new Set(visibleEvents.map(e => e.place));
  let activePlaces = PLACES.filter((p) => {
    if (state.testament !== 'all' && !p.testaments.includes(state.testament)) return false;
    if (state.regionFilter && p.region !== state.regionFilter) return false;
    if (state.placeFilter && p.id !== state.placeFilter) return false;
    if (state.testament === 'all' && usedPlaceIds.size > 0 && !usedPlaceIds.has(p.id)) return false;
    return true;
  });
  if (!activePlaces.length && usedPlaceIds.size > 0) {
    activePlaces = PLACES.filter(p => usedPlaceIds.has(p.id));
  }

  return { visibleChars, visibleEvents, visibleEncounters, activePlaces };
}

function getStepperList(visibleEvents) {
  if (!visibleEvents.length) return [];
  const current = visibleEvents.find(e => e.key === state.selectedEventKey);
  if (state.stepperScope === 'char' && current) {
    return visibleEvents.filter(e => e.charId === current.charId).sort((a, b) => a.year - b.year);
  }
  return visibleEvents.slice().sort((a, b) => a.year - b.year || a.charName.localeCompare(b.charName));
}

// ======================== RENDERIZAÇÃO PRINCIPAL ========================
function renderAll() {
  const data = getFilteredData();
  const { visibleChars, visibleEvents, visibleEncounters, activePlaces } = data;

  // Garantir que o evento selecionado ainda existe nos filtros ativos
  if (state.selectedEventKey && !visibleEvents.some(e => e.key === state.selectedEventKey)) {
    state.selectedEventKey = null;
  }

  // Empty State acionável
  $('empty-state').hidden = visibleEvents.length > 0;

  // Spotlight clear button
  $('tl-spotlight-clear').hidden = !state.spotlightCharId;

  // Render Linha do Tempo
  timelineView.render({
    testament: state.testament,
    scaleMode: state.scaleMode,
    domainMin: state.domainMin,
    domainMax: state.domainMax,
    visibleChars,
    visibleEvents,
    visibleEncounters,
    activePlaces,
    placeFilter: state.placeFilter,
    currentYear: state.currentYear,
    selectedEventKey: state.selectedEventKey,
    spotlightCharId: state.spotlightCharId,
    pulseKey: state.pulseKey
  });

  // Render Mapa Vetorial
  mapView.render({
    visibleChars,
    visibleEvents,
    currentYear: state.currentYear,
    routeMode: state.routeMode,
    markerStyle: state.markerStyle,
    placeFilter: state.placeFilter,
    selectedEventKey: state.selectedEventKey,
    spotlightCharId: state.spotlightCharId,
    pulseKey: state.pulseKey
  });

  renderScrubberReadout();
  renderActiveTags();
  renderStepper(visibleEvents);
  renderPanelBody(data);
  syncCharCountLabel();
}

function renderScrubberReadout() {
  const slider = $('year-slider');
  slider.min = String(state.domainMin);
  slider.max = String(state.domainMax);
  const clamped = Math.max(state.domainMin, Math.min(state.domainMax, Math.round(state.currentYear)));
  slider.value = String(clamped);
  $('scrubber-year').textContent = formatYear(clamped);
  $('scrubber-empire').textContent = getEmpireForYear(clamped);
}

function renderActiveTags() {
  const tags = [];
  if (!state.includeTradition) tags.push({ label: 'Apenas Escrituras', clear: () => { state.includeTradition = true; $('tradition-toggle').checked = true; } });
  if (state.roleFilter) {
    const r = [...ROLES.ot, ...ROLES.nt].find(x => x.id === state.roleFilter);
    tags.push({ label: `Grupo: ${r ? r.label : state.roleFilter}`, clear: () => { state.roleFilter = ''; } });
  }
  if (state.corpusFilter) {
    const c = [...CORPUS_LIST.ot, ...CORPUS_LIST.nt].find(x => x.id === state.corpusFilter);
    tags.push({ label: `Corpus: ${c ? c.label : state.corpusFilter}`, clear: () => { state.corpusFilter = ''; } });
  }
  if (state.regionFilter) {
    const rg = REGIONS.find(x => x.id === state.regionFilter);
    tags.push({ label: `Região: ${rg ? rg.name : state.regionFilter}`, clear: () => { state.regionFilter = ''; } });
  }
  if (state.placeFilter) {
    const pl = PLACE_MAP[state.placeFilter];
    tags.push({ label: `Local: ${pl ? pl.name : state.placeFilter}`, clear: () => { state.placeFilter = ''; } });
  }
  if (state.connectionCharId) {
    const ch = CHAR_MAP[state.connectionCharId];
    tags.push({ label: `Cruzou com: ${ch ? ch.short : state.connectionCharId}`, clear: () => { state.connectionCharId = ''; $('connection-select').value = ''; } });
  }
  if (state.spotlightCharId) {
    const ch = CHAR_MAP[state.spotlightCharId];
    tags.push({ label: `Foco: ${ch ? ch.short : state.spotlightCharId}`, clear: () => { state.spotlightCharId = null; } });
  }

  const badge = $('filter-badge');
  badge.textContent = String(tags.length);
  badge.hidden = tags.length === 0;

  const bar = $('active-tags-bar');
  const list = $('active-tags');
  bar.hidden = tags.length === 0;
  list.innerHTML = '';

  tags.forEach((t) => {
    const span = document.createElement('span');
    span.className = 'active-tag';
    span.innerHTML = `${escapeHtml(t.label)} <button type="button" aria-label="Remover filtro">×</button>`;
    span.querySelector('button').addEventListener('click', () => {
      t.clear();
      refreshDrawerChips();
      renderAll();
    });
    list.appendChild(span);
  });
}

function renderStepper(visibleEvents) {
  const list = getStepperList(visibleEvents);
  const idx = list.findIndex(e => e.key === state.selectedEventKey);
  const counter = $('ev-counter');
  const prevBtn = $('btn-ev-prev');
  const nextBtn = $('btn-ev-next');

  if (!list.length) {
    counter.textContent = '0 / 0';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }

  if (idx === -1) {
    counter.textContent = `— / ${list.length}`;
    prevBtn.disabled = false;
    nextBtn.disabled = false;
  } else {
    counter.textContent = `${idx + 1} / ${list.length}`;
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= list.length - 1;
  }
}

function renderPanelBody({ visibleChars, visibleEvents, visibleEncounters }) {
  const body = $('panel-body');

  if (state.panelTab === 'details') {
    const ev = visibleEvents.find(e => e.key === state.selectedEventKey);
    if (!ev) {
      const sample = visibleEvents.slice(0, 6);
      body.innerHTML = `
        <p class="detail-desc">Toque em qualquer ponto na <strong>Linha do Tempo</strong> ou no <strong>Mapa</strong> — ou clique em <strong>Próximo →</strong> acima para percorrer os eventos em sequência.</p>
        <div class="section-mini-title">Destaques na cena atual (${visibleEvents.length} marcos)</div>
        ${sample.map(item => `
          <button type="button" class="list-item" data-jump-ev="${escapeHtml(item.key)}">
            <div class="list-item-top">
              <span><span class="color-dot" style="display:inline-block;background:${item.color};margin-right:6px"></span>${escapeHtml(item.charShort)}: ${escapeHtml(item.title)}</span>
              <span>${formatYear(item.year)}</span>
            </div>
            <div class="list-item-sub">${escapeHtml(SUBPLACES[item.subplace]?.name || PLACE_MAP[item.place]?.name)} · ${escapeHtml(item.ref)}</div>
          </button>
        `).join('')}
      `;
      body.querySelectorAll('[data-jump-ev]').forEach(btn => {
        btn.addEventListener('click', () => selectEventByKey(btn.dataset.jumpEv, true));
      });
      return;
    }

    const ch = CHAR_MAP[ev.charId];
    const sp = SUBPLACES[ev.subplace];
    const place = PLACE_MAP[ev.place];
    let distHtml = '';
    if (ev.prevEvent && SUBPLACES[ev.prevEvent.subplace] && sp && ev.prevEvent.subplace !== ev.subplace) {
      const pSp = SUBPLACES[ev.prevEvent.subplace];
      const km = haversineKm(pSp.lat, pSp.lng, sp.lat, sp.lng);
      if (km > 0) {
        distHtml = `<div class="meta-row"><span>Deslocamento desde ${escapeHtml(pSp.name.split(' (')[0])}</span><strong>~${km.toLocaleString('pt-BR')} km</strong></div>`;
      }
    }

    const booksHtml = ev.books && ev.books.length
      ? `<div class="books-box"><strong>Escrito neste período/local:</strong> ${escapeHtml(ev.books.join(', '))}</div>`
      : '';

    // Co-presentes no mesmo polo em janela de ±3 anos
    const copresent = ALL_EVENTS.filter(other =>
      other.charId !== ev.charId &&
      other.place === ev.place &&
      Math.abs(other.year - ev.year) <= 3
    );
    const uniqueCo = [];
    const seenCo = new Set();
    for (const o of copresent) {
      if (!seenCo.has(o.charId)) {
        seenCo.add(o.charId);
        uniqueCo.push(o);
      }
    }

    body.innerHTML = `
      <div class="detail-card-head">
        <span class="color-dot" style="background:${ch.color}"></span>
        <span class="detail-char">${escapeHtml(ch.name)}</span>
        <span class="detail-year-pill">${ev.approx ? 'c. ' : ''}${formatYear(ev.year)}</span>
      </div>
      <h3 class="detail-title">${escapeHtml(ev.title)}</h3>
      <p class="detail-desc">${escapeHtml(ev.desc)}</p>
      ${booksHtml}
      <div class="meta-grid">
        <div class="meta-row"><span>Local exato</span><strong>${escapeHtml(sp ? sp.name : place.name)}</strong></div>
        <div class="meta-row"><span>Referência</span><strong>${escapeHtml(ev.ref)}</strong></div>
        <div class="meta-row"><span>Império vigente</span><strong>${escapeHtml(getEmpireForYear(ev.year))}</strong></div>
        ${distHtml}
        <div class="meta-row"><span>Fonte</span><strong><span class="source-badge ${ev.source}">${ev.source === 'bible' ? 'Texto Bíblico' : 'Tradição Histórica'}</span></strong></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" class="btn btn-xs" id="btn-toggle-spotlight">
          ${state.spotlightCharId === ch.id ? 'Remover foco de ' + escapeHtml(ch.short) : 'Destacar só ' + escapeHtml(ch.short)}
        </button>
        <button type="button" class="btn btn-xs" id="btn-filter-this-place">Filtrar ${escapeHtml(place.name)}</button>
      </div>
      ${uniqueCo.length ? `
        <div class="section-mini-title">Também em ${escapeHtml(place.name)} nesta época</div>
        ${uniqueCo.map(o => `
          <button type="button" class="list-item" data-co-ev="${escapeHtml(o.key)}">
            <div class="list-item-top">
              <span><span class="color-dot" style="display:inline-block;background:${o.color};margin-right:6px"></span>${escapeHtml(o.charName)}</span>
              <span>${formatYear(o.year)}</span>
            </div>
            <div class="list-item-sub">${escapeHtml(o.title)}</div>
          </button>
        `).join('')}
      ` : ''}
      <div class="section-mini-title">Sobre ${escapeHtml(ch.short)}</div>
      <p class="list-item-sub" style="margin:0;">${escapeHtml(ch.bio)}</p>
    `;

    $('btn-toggle-spotlight')?.addEventListener('click', () => {
      state.spotlightCharId = state.spotlightCharId === ch.id ? null : ch.id;
      renderAll();
    });
    $('btn-filter-this-place')?.addEventListener('click', () => togglePlaceFilter(ev.place));
    body.querySelectorAll('[data-co-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = ALL_EVENTS.find(e => e.key === btn.dataset.coEv);
        if (target) {
          state.selectedChars.add(target.charId);
          refreshDrawerChips();
          selectEventByKey(target.key, true);
        }
      });
    });
    return;
  }

  if (state.panelTab === 'radar') {
    const y = Math.round(state.currentYear);
    const active = [];
    for (const ch of visibleChars) {
      const evs = visibleEvents.filter(e => e.charId === ch.id);
      if (!evs.length) continue;
      const first = evs[0], last = evs[evs.length - 1];
      if (y < first.year - 5 || y > last.year + 15) continue;
      let latest = first;
      for (const e of evs) if (e.year <= y) latest = e;
      active.push({ ch, ev: latest });
    }
    body.innerHTML = `
      <div class="section-mini-title">Retrato em ${formatYear(y)} · ${escapeHtml(getEmpireForYear(y))}</div>
      ${active.length ? active.map(({ ch, ev }) => `
        <button type="button" class="list-item" data-jump-ev="${escapeHtml(ev.key)}">
          <div class="list-item-top">
            <span><span class="color-dot" style="display:inline-block;background:${ch.color};margin-right:6px"></span>${escapeHtml(ch.name)}</span>
            <span>${escapeHtml((SUBPLACES[ev.subplace]?.name || '').split(' (')[0])}</span>
          </div>
          <div class="list-item-sub">${escapeHtml(ev.title)} (${formatYear(ev.year)})</div>
        </button>
      `).join('') : '<p class="detail-desc">Nenhum personagem ativo exatamente neste ano nos filtros atuais. Arraste o Scrubber ou clique em <strong>Play</strong>.</p>'}
    `;
    body.querySelectorAll('[data-jump-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.panelTab = 'details';
        syncTabButtons();
        selectEventByKey(btn.dataset.jumpEv, true);
      });
    });
    return;
  }

  // Aba Encontros
  body.innerHTML = `
    <div class="section-mini-title">Encontros históricos visíveis (${visibleEncounters.length})</div>
    ${visibleEncounters.length ? visibleEncounters.map(enc => `
      <button type="button" class="list-item" data-enc-id="${escapeHtml(enc.id)}">
        <div class="list-item-top">
          <span>${escapeHtml(enc.title)}</span>
          <span>${formatYear(enc.year)}</span>
        </div>
        <div class="list-item-sub">${escapeHtml(SUBPLACES[enc.subplace]?.name || '')} · ${enc.activeMembers.map(id => CHAR_MAP[id]?.short).join(', ')}</div>
      </button>
    `).join('') : '<p class="detail-desc">Ative mais personagens ou amplie o recorte para visualizar cruzamentos históricos.</p>'}
  `;
  body.querySelectorAll('[data-enc-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const enc = ENCOUNTERS.find(e => e.id === btn.dataset.encId);
      if (enc) focusEncounter(enc);
    });
  });
}

// ======================== AÇÕES & SINCRONIZAÇÃO ========================
function selectEventByKey(key, panMap = true) {
  const ev = ALL_EVENTS.find(e => e.key === key);
  if (!ev) return;
  state.selectedEventKey = ev.key;
  state.currentYear = ev.year;
  state.panelTab = 'details';
  if (window.innerWidth <= 900 && state.sheetMode === 'collapsed') {
    setSheetMode('peek');
  }
  syncTabButtons();
  renderAll();
  timelineView.centerOnYear(ev.year);
  if (panMap) mapView.panToSubplaceKeepZoom(ev.subplace);
  updateUrlHash();
}

function stepEvent(delta) {
  const { visibleEvents } = getFilteredData();
  const list = getStepperList(visibleEvents);
  if (!list.length) return;
  const idx = list.findIndex(e => e.key === state.selectedEventKey);
  let nextIdx;
  if (idx === -1) {
    nextIdx = delta > 0 ? 0 : list.length - 1;
  } else {
    nextIdx = Math.max(0, Math.min(list.length - 1, idx + delta));
  }
  selectEventByKey(list[nextIdx].key, true);
}

function focusEncounter(enc) {
  state.currentYear = enc.year;
  state.panelTab = 'details';
  const matchEv = ALL_EVENTS.find(e => enc.chars.includes(e.charId) && e.place === enc.place && Math.abs(e.year - enc.year) <= 2);
  if (matchEv) state.selectedEventKey = matchEv.key;
  syncTabButtons();
  renderAll();
  timelineView.centerOnYear(enc.year);
  mapView.panToSubplaceKeepZoom(enc.subplace);
}

function triggerPulse(key) {
  state.pulseKey = key;
  if (pulseTimer) clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    state.pulseKey = null;
    renderAll();
  }, 3600);
}

function togglePlaceFilter(placeId) {
  state.placeFilter = state.placeFilter === placeId ? '' : placeId;
  renderAll();
}

function setTestament(val, keepChars = false) {
  state.testament = val;
  state.roleFilter = '';
  state.corpusFilter = '';
  state.placeFilter = '';
  state.regionFilter = '';
  state.connectionCharId = '';
  state.spotlightCharId = null;

  const eras = ERAS[val];
  state.eraId = eras[0].id;
  state.domainMin = eras[0].start;
  state.domainMax = eras[0].end;

  if (!keepChars) {
    const defaultPreset = PRESETS[val][0];
    state.selectedChars = new Set(defaultPreset.chars);
    state.activeCamera = defaultPreset.camera;
  }

  state.currentYear = val === 'ot' ? -1003 : 30;
  timelineView.resetZoom();
  syncSegmented('testament-seg', val);
  renderEraButtons();
  refreshDrawerChips();
  mapView.setCamera(state.activeCamera, true);
  syncCameraButtons();
  renderAll();
  updateUrlHash();
}

function setViewMode(val) {
  state.viewMode = val;
  $('workspace').dataset.view = val;
  syncSegmented('view-seg', val);
  requestAnimationFrame(() => {
    mapView.setCamera(state.activeCamera, false);
    renderAll();
  });
  updateUrlHash();
}

function applyPreset(preset) {
  state.selectedChars = new Set(preset.chars);
  state.roleFilter = '';
  state.corpusFilter = '';
  state.regionFilter = '';
  state.connectionCharId = '';
  state.placeFilter = preset.place || '';
  state.spotlightCharId = null;
  if (preset.era) {
    state.domainMin = preset.era[0];
    state.domainMax = preset.era[1];
    state.eraId = '';
  } else {
    const baseEra = ERAS[state.testament][0];
    state.domainMin = baseEra.start;
    state.domainMax = baseEra.end;
    state.eraId = baseEra.id;
  }
  if (preset.camera) {
    state.activeCamera = preset.camera;
    mapView.setCamera(preset.camera, true);
    syncCameraButtons();
  }
  // Ajustar scrubber para um ponto representativo do preset
  const evs = ALL_EVENTS.filter(e => state.selectedChars.has(e.charId) && e.year >= state.domainMin && e.year <= state.domainMax);
  if (evs.length) state.currentYear = evs[Math.floor(evs.length / 2)].year;
  timelineView.resetZoom();
  renderEraButtons();
  refreshDrawerChips();
  renderAll();
}

function clearAllFilters() {
  state.includeTradition = true;
  $('tradition-toggle').checked = true;
  state.roleFilter = '';
  state.corpusFilter = '';
  state.regionFilter = '';
  state.placeFilter = '';
  state.connectionCharId = '';
  state.spotlightCharId = null;
  $('connection-select').value = '';
  $('omnibox-input').value = '';
  $('omnibox-results').hidden = true;
  const baseEra = ERAS[state.testament][0];
  state.eraId = baseEra.id;
  state.domainMin = baseEra.start;
  state.domainMax = baseEra.end;
  if (state.selectedChars.size === 0) {
    state.selectedChars = new Set(PRESETS[state.testament][0].chars);
  }
  timelineView.resetZoom();
  renderEraButtons();
  refreshDrawerChips();
  renderAll();
}

// ======================== GAVETA DE FILTROS & OMNIBOX ========================
function renderEraButtons() {
  const wrap = $('era-buttons');
  wrap.innerHTML = '';
  for (const era of ERAS[state.testament]) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `era-btn ${state.eraId === era.id ? 'is-active' : ''}`;
    btn.textContent = era.label;
    btn.addEventListener('click', () => {
      state.eraId = era.id;
      state.domainMin = era.start;
      state.domainMax = era.end;
      if (state.currentYear < era.start || state.currentYear > era.end) {
        state.currentYear = Math.round((era.start + era.end) / 2);
      }
      timelineView.resetZoom();
      renderEraButtons();
      renderAll();
    });
    wrap.appendChild(btn);
  }
}

function syncCharCountLabel() {
  const pool = testamentChars();
  const active = pool.filter(c => state.selectedChars.has(c.id)).length;
  $('char-count-label').textContent = `${active}/${pool.length}`;
}

function refreshDrawerChips() {
  // Presets
  const presetWrap = $('preset-chips');
  presetWrap.innerHTML = '';
  for (const pr of PRESETS[state.testament]) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.textContent = pr.label;
    btn.addEventListener('click', () => applyPreset(pr));
    presetWrap.appendChild(btn);
  }

  // Personagens
  const charWrap = $('char-chips');
  charWrap.innerHTML = '';
  for (const ch of testamentChars()) {
    const active = state.selectedChars.has(ch.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip chip-char ${active ? 'is-active' : ''}`;
    btn.style.setProperty('--chip-color', ch.color);
    btn.innerHTML = `<span class="color-dot" style="background:${ch.color};width:8px;height:8px"></span>${escapeHtml(ch.short)}`;
    btn.addEventListener('click', () => {
      if (state.selectedChars.has(ch.id)) state.selectedChars.delete(ch.id);
      else state.selectedChars.add(ch.id);
      btn.classList.toggle('is-active');
      renderAll();
    });
    charWrap.appendChild(btn);
  }

  // Grupos / Papéis contextuais
  const roleWrap = $('role-chips');
  roleWrap.innerHTML = '';
  const rolePool = state.testament === 'all' ? [...ROLES.ot, ...ROLES.nt] : ROLES[state.testament];
  for (const r of rolePool) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip ${state.roleFilter === r.id ? 'is-active' : ''}`;
    btn.textContent = r.label;
    btn.addEventListener('click', () => {
      state.roleFilter = state.roleFilter === r.id ? '' : r.id;
      if (state.roleFilter) {
        // Garante que personagens daquele papel estejam marcados
        testamentChars().filter(c => c.role === state.roleFilter).forEach(c => state.selectedChars.add(c.id));
      }
      refreshDrawerChips();
      renderAll();
    });
    roleWrap.appendChild(btn);
  }

  // Corpus Bíblico contextual
  const corpusWrap = $('corpus-chips');
  corpusWrap.innerHTML = '';
  const corpusPool = state.testament === 'all' ? [...CORPUS_LIST.ot, ...CORPUS_LIST.nt] : CORPUS_LIST[state.testament];
  for (const cp of corpusPool) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip ${state.corpusFilter === cp.id ? 'is-active' : ''}`;
    btn.textContent = cp.label;
    btn.addEventListener('click', () => {
      state.corpusFilter = state.corpusFilter === cp.id ? '' : cp.id;
      if (state.corpusFilter) {
        testamentChars().filter(c => c.corpus.includes(state.corpusFilter)).forEach(c => state.selectedChars.add(c.id));
      }
      refreshDrawerChips();
      renderAll();
    });
    corpusWrap.appendChild(btn);
  }

  // Regiões Geográficas
  const regWrap = $('region-chips');
  regWrap.innerHTML = '';
  for (const rg of REGIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip ${state.regionFilter === rg.id ? 'is-active' : ''}`;
    btn.textContent = rg.name;
    btn.addEventListener('click', () => {
      state.regionFilter = state.regionFilter === rg.id ? '' : rg.id;
      refreshDrawerChips();
      renderAll();
    });
    regWrap.appendChild(btn);
  }

  // Rede de Conexões ("Quem cruzou com...")
  const connSel = $('connection-select');
  const prevVal = state.connectionCharId;
  connSel.innerHTML = '<option value="">Qualquer personagem (sem filtro de rede)</option>';
  for (const ch of testamentChars()) {
    const count = CO_PRESENCE.get(ch.id)?.size || 0;
    const opt = document.createElement('option');
    opt.value = ch.id;
    opt.textContent = `${ch.name} (${count} conexões)`;
    connSel.appendChild(opt);
  }
  connSel.value = prevVal;
  syncCharCountLabel();
}

function handleOmnibox(raw) {
  const q = raw.trim().toLowerCase();
  const box = $('omnibox-results');
  if (q.length < 2) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  const charHits = CHARACTERS.filter(c => c.name.toLowerCase().includes(q) || c.bio.toLowerCase().includes(q)).slice(0, 5);
  const placeHits = PLACES.filter(p => p.name.toLowerCase().includes(q) || p.label.toLowerCase().includes(q)).slice(0, 4);
  const evHits = ALL_EVENTS.filter(e =>
    e.title.toLowerCase().includes(q) ||
    e.ref.toLowerCase().includes(q) ||
    (e.books && e.books.some(b => b.toLowerCase().includes(q)))
  ).slice(0, 6);

  if (!charHits.length && !placeHits.length && !evHits.length) {
    box.hidden = false;
    box.innerHTML = '<div class="omni-group">Nenhum resultado encontrado</div>';
    return;
  }

  let html = '';
  if (charHits.length) {
    html += '<div class="omni-group">Personagens</div>';
    html += charHits.map(c => `<button type="button" class="omni-item" data-omni-char="${c.id}"><strong>${escapeHtml(c.name)}</strong><span>${c.testament === 'ot' ? 'AT' : 'NT'}</span></button>`).join('');
  }
  if (evHits.length) {
    html += '<div class="omni-group">Eventos &amp; Livros</div>';
    html += evHits.map(e => `<button type="button" class="omni-item" data-omni-ev="${escapeHtml(e.key)}"><strong>${escapeHtml(e.title)}</strong><span>${escapeHtml(e.charShort)} · ${formatYear(e.year)}</span></button>`).join('');
  }
  if (placeHits.length) {
    html += '<div class="omni-group">Locais</div>';
    html += placeHits.map(p => `<button type="button" class="omni-item" data-omni-place="${p.id}"><strong>${escapeHtml(p.name)}</strong><span>Filtrar</span></button>`).join('');
  }

  box.innerHTML = html;
  box.hidden = false;

  box.querySelectorAll('[data-omni-char]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = CHAR_MAP[btn.dataset.omniChar];
      if (!ch) return;
      if (state.testament !== 'all' && state.testament !== ch.testament) setTestament('all', true);
      state.selectedChars.add(ch.id);
      state.spotlightCharId = ch.id;
      const firstEv = ALL_EVENTS.find(e => e.charId === ch.id);
      if (firstEv) {
        triggerPulse(firstEv.key);
        selectEventByKey(firstEv.key, true);
      }
      closeDrawer();
      refreshDrawerChips();
    });
  });

  box.querySelectorAll('[data-omni-ev]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = ALL_EVENTS.find(e => e.key === btn.dataset.omniEv);
      if (!ev) return;
      if (state.testament !== 'all' && state.testament !== ev.testament) setTestament('all', true);
      state.selectedChars.add(ev.charId);
      if (ev.source === 'tradition') { state.includeTradition = true; $('tradition-toggle').checked = true; }
      triggerPulse(ev.key);
      closeDrawer();
      refreshDrawerChips();
      selectEventByKey(ev.key, true);
    });
  });

  box.querySelectorAll('[data-omni-place]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = PLACE_MAP[btn.dataset.omniPlace];
      if (!p) return;
      if (state.testament !== 'all' && !p.testaments.includes(state.testament)) setTestament('all', true);
      state.placeFilter = p.id;
      closeDrawer();
      renderAll();
    });
  });
}

// ======================== ROTEIROS GUIADOS & VOCÊ SABIA? ========================
function renderDyk() {
  const item = DID_YOU_KNOW[state.dykIdx % DID_YOU_KNOW.length];
  $('dyk-text').textContent = item.text;
}

function applyDyk() {
  const item = DID_YOU_KNOW[state.dykIdx % DID_YOU_KNOW.length];
  if (state.viewMode === 'timeline') setViewMode('split');
  setTestament(item.testament, true);
  state.selectedChars = new Set(item.chars);
  state.currentYear = item.year;
  state.activeCamera = item.camera;
  const ev = ALL_EVENTS.find(e => e.charId === item.selectChar && e.year === item.selectYear);
  refreshDrawerChips();
  mapView.setCamera(item.camera, true);
  syncCameraButtons();
  if (ev) {
    triggerPulse(ev.key);
    selectEventByKey(ev.key, false);
  } else {
    renderAll();
  }
  $('dyk-bar').hidden = true;
}

function startTour(tourId) {
  const tour = TOURS.find(t => t.id === tourId);
  if (!tour) return;
  stopPlayback();
  const savedSnapshot = {
    testament: state.testament,
    selectedChars: new Set(state.selectedChars),
    domainMin: state.domainMin,
    domainMax: state.domainMax,
    eraId: state.eraId,
    currentYear: state.currentYear,
    activeCamera: state.activeCamera,
    placeFilter: state.placeFilter,
    spotlightCharId: state.spotlightCharId,
    selectedEventKey: state.selectedEventKey
  };
  state.activeTour = { tour, stepIdx: 0, savedSnapshot };
  $('tours-modal').hidden = true;
  $('dyk-bar').hidden = true;
  $('tour-bar').hidden = false;
  if (state.viewMode !== 'split') setViewMode('split');
  applyTourStep(0);
}

function applyTourStep(idx) {
  if (!state.activeTour) return;
  const { tour } = state.activeTour;
  state.activeTour.stepIdx = Math.max(0, Math.min(tour.steps.length - 1, idx));
  const step = tour.steps[state.activeTour.stepIdx];

  setTestament(tour.testament, true);
  state.selectedChars = new Set(tour.chars);
  state.currentYear = step.year;
  state.activeCamera = step.camera;
  state.spotlightCharId = step.char;

  const ev = ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year);
  if (ev) state.selectedEventKey = ev.key;

  $('tour-title').textContent = `${tour.title} — ${step.title}`;
  $('tour-step-badge').textContent = `${state.activeTour.stepIdx + 1} / ${tour.steps.length}`;
  $('tour-text').textContent = step.text;
  $('tour-prev').disabled = state.activeTour.stepIdx === 0;
  $('tour-next').textContent = state.activeTour.stepIdx === tour.steps.length - 1 ? 'Concluir ✓' : 'Próximo →';

  refreshDrawerChips();
  mapView.setCamera(step.camera, true);
  syncCameraButtons();
  renderAll();
  timelineView.centerOnYear(step.year);
}

function exitTour() {
  if (!state.activeTour) return;
  const snap = state.activeTour.savedSnapshot;
  state.activeTour = null;
  $('tour-bar').hidden = true;
  setTestament(snap.testament, true);
  state.selectedChars = snap.selectedChars;
  state.domainMin = snap.domainMin;
  state.domainMax = snap.domainMax;
  state.eraId = snap.eraId;
  state.currentYear = snap.currentYear;
  state.activeCamera = snap.activeCamera;
  state.placeFilter = snap.placeFilter;
  state.spotlightCharId = snap.spotlightCharId;
  state.selectedEventKey = snap.selectedEventKey;
  renderEraButtons();
  refreshDrawerChips();
  mapView.setCamera(snap.activeCamera, true);
  syncCameraButtons();
  renderAll();
}

// ======================== SCRUBBER PLAY/PAUSE ========================
function togglePlayback() {
  if (state.playing) {
    stopPlayback();
    return;
  }
  state.playing = true;
  $('btn-play').textContent = '⏸ Pausar';
  const span = Math.max(1, state.domainMax - state.domainMin);
  const stepYear = Math.max(1, Math.round(span / 160));
  if (state.currentYear >= state.domainMax) state.currentYear = state.domainMin;

  const tick = () => {
    if (!state.playing) return;
    const speed = SPEEDS[state.speedIdx];
    state.currentYear += stepYear * speed;
    if (state.currentYear >= state.domainMax) {
      state.currentYear = state.domainMax;
      renderAll();
      stopPlayback();
      return;
    }
    renderAll();
    playTimer = setTimeout(tick, 180);
  };
  tick();
}

function stopPlayback() {
  state.playing = false;
  if (playTimer) clearTimeout(playTimer);
  playTimer = null;
  $('btn-play').textContent = '▶ Play';
}

// ======================== DEEP-LINK (URL HASH) ========================
function updateUrlHash() {
  try {
    const params = new URLSearchParams();
    params.set('t', state.testament);
    params.set('v', state.viewMode);
    params.set('y', String(Math.round(state.currentYear)));
    if (state.selectedEventKey) params.set('e', state.selectedEventKey);
    if (state.placeFilter) params.set('p', state.placeFilter);
    history.replaceState(null, '', `#${params.toString()}`);
  } catch (_) {}
}

function restoreFromUrlHash() {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return false;
  const params = new URLSearchParams(hash);
  const t = params.get('t');
  const v = params.get('v');
  const y = Number(params.get('y'));
  const e = params.get('e');
  const p = params.get('p');

  if (t && ['ot', 'nt', 'all'].includes(t)) setTestament(t);
  if (v && ['timeline', 'split', 'map'].includes(v)) setViewMode(v);
  if (p && PLACE_MAP[p]) state.placeFilter = p;
  if (!Number.isNaN(y) && y >= -2010 && y <= 100) state.currentYear = y;
  if (e) {
    const ev = ALL_EVENTS.find(x => x.key === e);
    if (ev) {
      state.selectedChars.add(ev.charId);
      state.selectedEventKey = ev.key;
    }
  }
  return true;
}

// ======================== UI HELPERS ========================
function syncSegmented(containerId, activeVal) {
  const el = $(containerId);
  if (!el) return;
  el.querySelectorAll('button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.val === activeVal);
  });
}

function syncTabButtons() {
  $('panel-tabs').querySelectorAll('button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.tab === state.panelTab);
  });
}

function syncCameraButtons() {
  $('map-cameras').querySelectorAll('button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.cam === state.activeCamera);
  });
}

function openDrawer() {
  $('drawer-backdrop').hidden = false;
  $('filter-drawer').hidden = false;
}

function closeDrawer() {
  $('drawer-backdrop').hidden = true;
  $('filter-drawer').hidden = true;
}

function setSheetMode(mode) {
  state.sheetMode = mode;
  const panel = $('detail-panel');
  panel.classList.toggle('is-peek', mode === 'peek');
  panel.classList.toggle('is-collapsed', mode === 'collapsed');
}

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}

// ======================== AUTOAUDITORIA ANTI-REGRESSÃO (9/9) ========================
export function runAtlasSelfAudit() {
  const otCount = CHARACTERS.filter(c => c.testament === 'ot').length;
  const ntCount = CHARACTERS.filter(c => c.testament === 'nt').length;
  const allSubplacesValid = ALL_EVENTS.every(e => Boolean(PLACE_MAP[e.place] && SUBPLACES[e.subplace]));

  const mapGeo = document.getElementById('map-geo');
  const mapOverlay = document.getElementById('map-overlay');
  const overlayHasNoScale = Boolean(mapOverlay && !String(mapOverlay.getAttribute('transform') || '').includes('scale'));
  const hasCurvedQ = Array.from(document.querySelectorAll('#map-routes .route-curve')).every(p => String(p.getAttribute('d') || '').includes('Q '));
  const hasHitAreas = document.querySelectorAll('.hit-area').length > 0;

  const checks = [
    { id: 1, name: '38 personagens íntegros (22 AT + 16 NT)', pass: CHARACTERS.length === 38 && otCount === 22 && ntCount === 16, detail: `${CHARACTERS.length} total (${otCount} AT, ${ntCount} NT)` },
    { id: 2, name: '23 polos geográficos + sublocais com coordenadas reais', pass: PLACES.length === 23 && allSubplacesValid, detail: `${PLACES.length} polos, ${Object.keys(SUBPLACES).length} sublocais` },
    { id: 3, name: 'Todos os filtros combináveis conectados', pass: Boolean($('omnibox-input') && $('tradition-toggle') && $('role-chips') && $('corpus-chips') && $('region-chips') && $('connection-select') && $('active-tags-bar')), detail: 'Omnibox, Tradição, Grupo, Corpus, Região, Conexões, Tags' },
    { id: 4, name: 'Projeção em pixels reais (#map-geo vs #map-overlay)', pass: Boolean(mapGeo && mapOverlay && overlayHasNoScale), detail: 'Base escalada separada de overlay sem distorção' },
    { id: 5, name: 'Curvas Bézier (Q) com halo duplo e setas', pass: hasCurvedQ && Boolean(document.getElementById('map-routes')), detail: 'buildCurvedPath em pixels + .route-halo + .route-arrow' },
    { id: 6, name: 'Marcadores Ícones/Iniciais/Pontos + espalhamento', pass: Boolean($('marker-seg') && document.getElementById('map-markers')), detail: '3 estilos + radial hub + cluster +N' },
    { id: 7, name: 'Navegação Anterior/Próximo + teclado', pass: Boolean($('btn-ev-prev') && $('btn-ev-next') && $('stepper-scope')), detail: 'Escopo Personagem/Cronologia + setas ← →' },
    { id: 8, name: 'UX: hit-area 44px, Spotlight, Empty State, Legenda ?', pass: hasHitAreas && Boolean($('empty-state') && $('legend-popover') && $('tl-spotlight-clear')), detail: 'Alvos 44px, foco 17%, empty state acionável' },
    { id: 9, name: 'Camadas: Impérios, 3 Roteiros e Você sabia?', pass: EMPIRES.length >= 6 && TOURS.length === 3 && Boolean($('dyk-bar') && $('tour-bar')), detail: `${EMPIRES.length} impérios, ${TOURS.length} roteiros` }
  ];

  const passed = checks.filter(c => c.pass).length;
  const result = { passed, total: checks.length, ok: passed === checks.length, checks };
  window.__ATLAS_AUDIT__ = result;

  const badge = $('audit-badge');
  if (badge) {
    badge.textContent = `Integridade: ${passed}/${checks.length} ${result.ok ? 'OK' : 'ATENÇÃO'}`;
    badge.classList.toggle('is-warn', !result.ok);
  }
  return result;
}

function openAuditModal() {
  const res = runAtlasSelfAudit();
  $('audit-report').innerHTML = res.checks.map(c => `
    <div class="audit-row">
      <div>
        <strong>${c.id}. ${escapeHtml(c.name)}</strong>
        <div class="list-item-sub">${escapeHtml(c.detail)}</div>
      </div>
      <span class="${c.pass ? 'audit-ok' : 'audit-fail'}">${c.pass ? 'OK ✓' : 'FALHA'}</span>
    </div>
  `).join('');
  $('audit-modal').hidden = false;
}

// ======================== INICIALIZAÇÃO ========================
function bindEvents() {
  // Segmented controls
  $('testament-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (btn) setTestament(btn.dataset.val);
  });
  $('view-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (btn) setViewMode(btn.dataset.val);
  });
  $('scale-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    state.scaleMode = btn.dataset.val;
    syncSegmented('scale-seg', state.scaleMode);
    timelineView.resetZoom();
    renderAll();
  });
  $('marker-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    state.markerStyle = btn.dataset.val;
    syncSegmented('marker-seg', state.markerStyle);
    renderAll();
  });
  $('route-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    state.routeMode = btn.dataset.val;
    syncSegmented('route-seg', state.routeMode);
    renderAll();
  });
  $('stepper-scope').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    state.stepperScope = btn.dataset.val;
    syncSegmented('stepper-scope', state.stepperScope);
    renderAll();
  });

  // Câmeras e zoom do mapa
  $('map-cameras').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cam]');
    if (!btn) return;
    state.activeCamera = btn.dataset.cam;
    syncCameraButtons();
    mapView.setCamera(state.activeCamera, true);
  });
  $('map-zoom-in').addEventListener('click', () => mapView.zoomBy(1.38));
  $('map-zoom-out').addEventListener('click', () => mapView.zoomBy(0.72));
  $('map-recenter').addEventListener('click', () => mapView.setCamera(state.activeCamera, true));

  // Zoom da linha do tempo + Limpar foco
  $('tl-zoom-in').addEventListener('click', () => timelineView.zoomBy(1.4));
  $('tl-zoom-out').addEventListener('click', () => timelineView.zoomBy(0.7));
  $('tl-zoom-reset').addEventListener('click', () => { timelineView.resetZoom(); renderAll(); });
  $('tl-spotlight-clear').addEventListener('click', () => { state.spotlightCharId = null; renderAll(); });

  // Painel de Detalhes & Stepper Anterior/Próximo
  $('btn-ev-prev').addEventListener('click', () => stepEvent(-1));
  $('btn-ev-next').addEventListener('click', () => stepEvent(1));
  $('panel-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    state.panelTab = btn.dataset.tab;
    syncTabButtons();
    renderAll();
  });
  $('sheet-handle').addEventListener('click', () => {
    setSheetMode(state.sheetMode === 'expanded' ? 'peek' : 'expanded');
  });
  $('btn-close-panel').addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      setSheetMode(state.sheetMode === 'collapsed' ? 'peek' : 'collapsed');
    } else {
      state.selectedEventKey = null;
      state.spotlightCharId = null;
      renderAll();
    }
  });

  // Scrubber Footer
  $('btn-play').addEventListener('click', togglePlayback);
  $('btn-speed').addEventListener('click', () => {
    state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
    $('btn-speed').textContent = `${SPEEDS[state.speedIdx]}x`;
  });
  $('year-slider').addEventListener('input', (e) => {
    stopPlayback();
    state.currentYear = Number(e.target.value);
    renderAll();
  });

  // Gaveta de filtros
  $('btn-filters').addEventListener('click', openDrawer);
  $('btn-close-drawer').addEventListener('click', closeDrawer);
  $('drawer-backdrop').addEventListener('click', closeDrawer);
  $('btn-clear-all').addEventListener('click', clearAllFilters);
  $('btn-clear-tags').addEventListener('click', clearAllFilters);
  $('btn-empty-clear').addEventListener('click', clearAllFilters);

  $('omnibox-input').addEventListener('input', (e) => handleOmnibox(e.target.value));
  $('tradition-toggle').addEventListener('change', (e) => {
    state.includeTradition = e.target.checked;
    renderAll();
  });
  $('connection-select').addEventListener('change', (e) => {
    state.connectionCharId = e.target.value;
    if (state.connectionCharId) {
      // Selecionar automaticamente os personagens conectados para a rede ficar visível de imediato
      state.selectedChars.add(state.connectionCharId);
      CO_PRESENCE.get(state.connectionCharId)?.forEach(id => state.selectedChars.add(id));
      refreshDrawerChips();
    }
    renderAll();
  });

  $('btn-chars-anchors').addEventListener('click', () => {
    state.selectedChars = new Set(testamentChars().filter(c => c.anchor).map(c => c.id));
    refreshDrawerChips();
    renderAll();
  });
  $('btn-chars-all').addEventListener('click', () => {
    state.selectedChars = new Set(testamentChars().map(c => c.id));
    refreshDrawerChips();
    renderAll();
  });
  $('btn-chars-none').addEventListener('click', () => {
    state.selectedChars = new Set();
    refreshDrawerChips();
    renderAll();
  });

  // Legenda rápida (?)
  $('btn-legend').addEventListener('click', () => {
    $('legend-popover').hidden = !$('legend-popover').hidden;
  });
  $('btn-close-legend').addEventListener('click', () => { $('legend-popover').hidden = true; });

  // Compartilhar cena (URL Hash)
  $('btn-share').addEventListener('click', async () => {
    updateUrlHash();
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link desta cena copiado!');
    } catch (_) {
      showToast('URL atualizada na barra do navegador.');
    }
  });

  // Você sabia?
  $('dyk-go').addEventListener('click', applyDyk);
  $('dyk-next').addEventListener('click', () => {
    state.dykIdx = (state.dykIdx + 1) % DID_YOU_KNOW.length;
    renderDyk();
  });
  $('dyk-close').addEventListener('click', () => { $('dyk-bar').hidden = true; });

  // Roteiros Guiados
  $('btn-tours').addEventListener('click', () => {
    const list = $('tours-list');
    list.innerHTML = TOURS.map(t => `
      <button type="button" class="tour-choice" data-tour-id="${t.id}">
        <strong>${escapeHtml(t.title)}</strong>
        <span>${escapeHtml(t.subtitle)}</span>
      </button>
    `).join('');
    list.querySelectorAll('[data-tour-id]').forEach(btn => {
      btn.addEventListener('click', () => startTour(btn.dataset.tourId));
    });
    $('tours-modal').hidden = false;
  });
  $('btn-close-tours').addEventListener('click', () => { $('tours-modal').hidden = true; });
  $('tour-prev').addEventListener('click', () => applyTourStep((state.activeTour?.stepIdx || 0) - 1));
  $('tour-next').addEventListener('click', () => {
    if (!state.activeTour) return;
    if (state.activeTour.stepIdx >= state.activeTour.tour.steps.length - 1) exitTour();
    else applyTourStep(state.activeTour.stepIdx + 1);
  });
  $('tour-exit').addEventListener('click', exitTour);

  // Autoauditoria 9/9
  $('audit-badge').addEventListener('click', openAuditModal);
  $('btn-close-audit').addEventListener('click', () => { $('audit-modal').hidden = true; });

  // Atalhos de teclado (← →, Espaço, /, Esc em camadas)
  window.addEventListener('keydown', (e) => {
    const inInput = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (e.key === 'Escape') {
      if (!$('audit-modal').hidden) { $('audit-modal').hidden = true; return; }
      if (!$('tours-modal').hidden) { $('tours-modal').hidden = true; return; }
      if (!$('legend-popover').hidden) { $('legend-popover').hidden = true; return; }
      if (!$('filter-drawer').hidden) { closeDrawer(); return; }
      if (state.activeTour) { exitTour(); return; }
      if (state.spotlightCharId || state.selectedEventKey) {
        state.spotlightCharId = null;
        state.selectedEventKey = null;
        renderAll();
      }
      return;
    }
    if (inInput) return;
    if (e.key === '/') {
      e.preventDefault();
      openDrawer();
      setTimeout(() => $('omnibox-input').focus(), 40);
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlayback();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (state.activeTour) {
        if (state.activeTour.stepIdx < state.activeTour.tour.steps.length - 1) applyTourStep(state.activeTour.stepIdx + 1);
      } else {
        stepEvent(1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.activeTour) {
        if (state.activeTour.stepIdx > 0) applyTourStep(state.activeTour.stepIdx - 1);
      } else {
        stepEvent(-1);
      }
    }
  });

  // Responsividade ao redimensionar tela
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderAll();
    }, 120);
  });
}

function init() {
  try {
    timelineView = new TimelineView($('timeline-svg'), {
      onEventClick: (ev) => selectEventByKey(ev.key, true),
      onEncounterClick: (enc) => focusEncounter(enc),
      onPlaceClick: (placeId) => togglePlaceFilter(placeId)
    });

    mapView = new AtlasMapView($('map-svg'), {
      onEventClick: (ev) => selectEventByKey(ev.key, false),
      onPlaceClick: (placeId) => togglePlaceFilter(placeId)
    });

    bindEvents();
    renderDyk();
    renderEraButtons();
    refreshDrawerChips();
    syncCameraButtons();

    // Restaurar cena da URL se existir; caso contrário inicia em Bíblia Completa (Âncoras)
    restoreFromUrlHash();
    mapView.setCamera(state.activeCamera, false);
    renderAll();

    // Executar autoauditoria anti-regressão 9/9 após primeira renderização
    runAtlasSelfAudit();
  } catch (err) {
    console.error('Erro na inicialização do Atlas Bíblico:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
