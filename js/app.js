// js/app.js — Orquestrador central: estado, filtros combináveis, Anterior/Próximo, Roteiros, Scrubber, Deep-Link e Autoauditoria 9/9

import {
  PLACES, PLACE_MAP, SUBPLACES, REGIONS, EMPIRES, WORLD_EVENTS, ERAS, PRESETS, CAMERAS
} from '../data/geography.js';
import {
  CHARACTERS, CHAR_MAP, ROLES, CORPUS_LIST, ENCOUNTERS, TOURS, DID_YOU_KNOW
} from '../data/characters.js';
import { TimelineView, formatYear } from './timeline.js';
import { AtlasMapView, haversineKm, lonLatToWorld } from './map.js';
import { WORLD_LAND, WORLD_LAKES } from '../data/world-map.js';
import { deserializeSceneHash, serializeSceneHash } from './scene-url.js';
import { createAtlasState } from './atlas-state.js';
import { ALL_EVENTS, CO_PRESENCE, getFilteredData, getStepperList, testamentChars } from './atlas-selectors.js';
import { createAtlasAudit } from './atlas-audit.js';
import { initPwa } from './pwa.js';
import { classifyEventContent, getMethodologyText } from './content-quality.js';
import { recordStartupError } from './diagnostics.js';
import {
  BIBLE_VERSIONS, DEFAULT_BIBLE_VERSION, parseBibleRefs, matchesChapterQuery
} from './bible-links.js';
import { describeBrazilianDistance } from './distance-compare.js';
import {
  renderShareCardCanvas, downloadCanvasPng, shareCanvasPng
} from './share-card.js';
import {
  getLocalDateKey, getChallengeNumber, generateDailyQuiz, formatQuizShareText, createQuizStore
} from './daily-quiz.js';
import { createProgressStore } from './progress.js';
import { compareCharacters } from './compare.js';
import { renderQrSvg } from './qr-svg.js';
import { iconSvg } from './icons.js';
import {
  getIllustrationForEvent, getIllustrationForTour, getIllustrationForTourStep,
  getIllustrationForWorldEvent
} from '../data/illustrations.js';

const BADGE_ICON_MAP = {
  first_step: 'compass',
  twelve_apostles: 'users',
  exodus_walker: 'scroll',
  paul_tracker: 'ship',
  world_traveler: 'globe',
  quiz_champion: 'trophy'
};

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

// ======================== ESTADO CENTRAL ========================
const state = createAtlasState();

const SPEEDS = [1, 2, 4];
let playTimer = null;
let pulseTimer = null;
let toastTimer = null;
let timelineView = null;
let mapView = null;
const overlayReturnFocus = new WeakMap();
let bibleVersionId = (() => {
  try {
    return localStorage.getItem('atlas_bible_version') || DEFAULT_BIBLE_VERSION;
  } catch (_) {
    return DEFAULT_BIBLE_VERSION;
  }
})();
let cardFormat = 'square';
let cardIncludeIll = true;
let currentCardPayload = null;
let projectionQrHidden = false;

function renderIllustrationPlate(ill, contextLabel = '') {
  if (!ill) return '';
  const alt = escapeHtml(ill.title || contextLabel);
  return `
    <button type="button" class="detail-plate" data-open-ill="${escapeHtml(ill.id)}" title="Clique para ampliar a gravura">
      <div class="detail-plate-media">
        <img src="${escapeHtml(ill.file)}" alt="${alt}" loading="lazy" decoding="async" style="object-position:center ${escapeHtml(ill.focalY || '30%')}" />
      </div>
      <div class="detail-plate-cap">
        <em>${escapeHtml(ill.title)}</em>
        <span>${escapeHtml(ill.artist)}, ${ill.year}</span>
      </div>
    </button>
  `;
}

function openIllustrationLightbox(ill, contextLabel = '', returnFocus = document.activeElement) {
  if (!ill) return;
  const img = $('illustration-modal-img');
  if (img) {
    img.src = ill.file;
    img.alt = ill.title || contextLabel;
  }
  const titleEl = $('illustration-modal-title');
  if (titleEl) titleEl.textContent = contextLabel || ill.title;
  const capEl = $('illustration-modal-caption');
  if (capEl) capEl.textContent = ill.title;
  const creditEl = $('illustration-modal-credit');
  if (creditEl) creditEl.textContent = `${ill.artist} (${ill.year}) · ${ill.license}`;
  showOverlay('illustration-modal', '#btn-close-illustration', returnFocus);
}

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem('atlas_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (_) {}
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
}

function applyTheme(theme, persist = false) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  const btn = $('btn-theme');
  if (btn) {
    btn.innerHTML = iconSvg(isDark ? 'sun' : 'moon', 16);
    btn.setAttribute('aria-pressed', String(isDark));
    btn.title = isDark ? 'Tema claro editorial' : 'Tema escuro devocional';
    btn.setAttribute('aria-label', isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#1f1a15' : '#7a3b1f');
  if (persist) {
    try { localStorage.setItem('atlas_theme', isDark ? 'dark' : 'light'); } catch (_) {}
  }
  if (document.body.classList.contains('is-projection')) renderProjectionQr();
  if (!$('card-modal')?.hidden) renderCurrentCardPreview();
}

function renderProjectionQr() {
  const box = $('projection-qr');
  const target = $('projection-qr-svg');
  if (!box || !target) return;
  const active = document.body.classList.contains('is-projection') && !projectionQrHidden;
  box.hidden = !active;
  if (!active) return;
  const isDark = document.documentElement.dataset.theme === 'dark';
  target.innerHTML = renderQrSvg(window.location.href, {
    pixelSize: 140,
    fg: isDark ? '#f3ebdd' : '#251f18',
    bg: isDark ? '#211c16' : '#fbf7ef'
  });
}

function setProjectionMode(enabled) {
  const on = Boolean(enabled);
  document.body.classList.toggle('is-projection', on);
  const btn = $('btn-projection');
  if (btn) {
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Sair do Modo Projeção (Esc)' : 'Modo Projeção / Telão (EBD e Culto)';
    btn.setAttribute('aria-label', on ? 'Sair do modo projeção' : 'Ativar modo projeção');
  }
  if (on) {
    projectionQrHidden = false;
    updateUrlHash();
    renderProjectionQr();
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (_) {}
  } else {
    const qrBox = $('projection-qr');
    if (qrBox) qrBox.hidden = true;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }
  requestAnimationFrame(() => {
    mapView?.setCamera(state.activeCamera, false);
    renderAll();
  });
}

function populateCompareSelects() {
  const selA = $('compare-char-a');
  const selB = $('compare-char-b');
  if (!selA || !selB) return;
  const sorted = CHARACTERS.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const optsHtml = sorted.map(ch =>
    `<option value="${escapeHtml(ch.id)}">${escapeHtml(ch.name)} (${ch.testament === 'ot' ? 'AT' : 'NT'})</option>`
  ).join('');
  selA.innerHTML = optsHtml;
  selB.innerHTML = optsHtml;
  if (!selA.dataset.ready) {
    selA.value = 'jeremias';
    selB.value = 'daniel';
    selA.dataset.ready = '1';
  }
}

function renderCompareResult() {
  const box = $('compare-result');
  const selA = $('compare-char-a');
  const selB = $('compare-char-b');
  if (!box || !selA || !selB) return;
  const res = compareCharacters(selA.value, selB.value);
  if (!res) {
    box.innerHTML = '<div class="compare-card"><p class="compare-summary" style="margin:0;">Selecione dois personagens diferentes para comparar.</p></div>';
    return;
  }
  const distHtml = res.distanceKm !== null && res.distanceKm > 0
    ? `<div class="compare-stat-row"><span>Distância em ${formatYear(res.focusYear)}</span><strong>~${res.distanceKm.toLocaleString('pt-BR')} km</strong></div>
       ${res.distanceBrazil ? `<div class="compare-stat-row"><span>Equivalência</span><strong>${escapeHtml(res.distanceBrazil.summary)}</strong></div>` : ''}`
    : `<div class="compare-stat-row"><span>Proximidade em ${formatYear(res.focusYear)}</span><strong>Mesma região</strong></div>
       ${res.maxDistanceKm > 0 ? `<div class="compare-stat-row"><span>Maior separação (${formatYear(res.maxDistanceYear)})</span><strong>~${res.maxDistanceKm.toLocaleString('pt-BR')} km (${escapeHtml(res.maxSubplaceA?.name.split(' (')[0] || '')} × ${escapeHtml(res.maxSubplaceB?.name.split(' (')[0] || '')})</strong></div>` : ''}
       ${res.maxDistanceKm > 0 && res.maxDistanceBrazil ? `<div class="compare-stat-row"><span>Equivalência</span><strong>${escapeHtml(res.maxDistanceBrazil.summary)}</strong></div>` : ''}`;

  const encHtml = res.sharedEncounters.length
    ? `<div class="compare-stat-row"><span>Encontros</span><strong>${res.sharedEncounters.map(e => escapeHtml(e.title)).join(', ')}</strong></div>`
    : '';

  box.innerHTML = `
    <div class="compare-card">
      <span class="compare-status ${res.contemporaries ? 'is-yes' : 'is-no'}">
        ${res.contemporaries ? `Contemporâneos (${res.overlapYears} ${res.overlapYears === 1 ? 'ano' : 'anos'} de sobreposição)` : `Separação de ~${res.gapYears.toLocaleString('pt-BR')} anos`}
      </span>
      <p class="compare-summary">${escapeHtml(res.summaryText)}</p>
      <div class="compare-grid">
        <div class="compare-col">
          <strong><span class="color-dot" style="background:${res.charA.color}"></span>${escapeHtml(res.charA.short)}</strong>
          <span>Período: ${formatYear(res.spanA.start)} – ${formatYear(res.spanA.end)}</span>
          <span>Em ${formatYear(res.focusYear)}: ${escapeHtml(res.subplaceA?.name.split(' (')[0] || '—')}</span>
        </div>
        <div class="compare-col">
          <strong><span class="color-dot" style="background:${res.charB.color}"></span>${escapeHtml(res.charB.short)}</strong>
          <span>Período: ${formatYear(res.spanB.start)} – ${formatYear(res.spanB.end)}</span>
          <span>Em ${formatYear(res.focusYear)}: ${escapeHtml(res.subplaceB?.name.split(' (')[0] || '—')}</span>
        </div>
      </div>
      <div class="compare-stat-row"><span>Império vigente</span><strong>${escapeHtml(res.empireName)}</strong></div>
      ${distHtml}
      ${encHtml}
      <div class="compare-actions">
        <button type="button" class="btn btn-xs btn-accent" id="btn-compare-apply">Ver os dois juntos no Mapa →</button>
      </div>
    </div>
  `;

  $('btn-compare-apply')?.addEventListener('click', () => {
    const minY = Math.min(res.spanA.start, res.spanB.start);
    const maxY = Math.max(res.spanA.end, res.spanB.end);
    const pad = Math.max(10, Math.round((maxY - minY) * 0.12));
    setTestament(res.recommendedTestament, true);
    state.selectedChars = new Set([res.charA.id, res.charB.id]);
    state.eraId = '';
    state.domainMin = Math.max(-2600, minY - pad);
    state.domainMax = Math.min(100, maxY + pad);
    state.currentYear = res.focusYear;
    state.spotlightCharId = null;
    state.selectedEventKey = null;
    if (Math.max(res.distanceKm || 0, res.maxDistanceKm || 0) > 500) state.activeCamera = 'fertile';
    hideOverlay('compare-modal', false);
    closeDrawer();
    timelineView.resetZoom();
    renderEraButtons();
    refreshDrawerChips();
    mapView.setCamera(state.activeCamera, true);
    syncCameraButtons();
    renderAll();
    updateUrlHash();
  });
}

function openCompareModal(returnFocus = document.activeElement) {
  populateCompareSelects();
  renderCompareResult();
  showOverlay('compare-modal', '#compare-char-a', returnFocus);
}
const safeStorage = (() => {
  try {
    return window.localStorage;
  } catch (_) {
    return null;
  }
})();
const quizStore = createQuizStore(safeStorage);
const progressStore = createProgressStore(safeStorage, {
  totalChars: CHARACTERS.length,
  totalTours: TOURS.length,
  totalRegions: REGIONS.length
});
let quizSession = null;

function notifyNewBadges(badges) {
  if (!badges?.length) return;
  renderProgressPanel();
  showToast(`Selo desbloqueado: ${badges[0].title}`);
}

function renderProgressPanel() {
  const summary = progressStore.getSummary();
  const badgeEl = $('progress-summary-badge');
  if (badgeEl) badgeEl.textContent = `${summary.unlockedCount}/${summary.badges.length} selos`;
  const panel = $('progress-panel');
  if (!panel) return;
  const pct = (val, tot) => (tot > 0 ? Math.min(100, Math.round((val / tot) * 100)) : 0);
  panel.innerHTML = `
    <div class="progress-bars">
      <div class="prog-row"><span>Personagens explorados</span><strong>${summary.charsVisited}/${summary.totalChars}</strong><div class="prog-track"><div class="prog-fill" style="width:${pct(summary.charsVisited, summary.totalChars)}%"></div></div></div>
      <div class="prog-row"><span>Roteiros concluídos</span><strong>${summary.toursCompleted}/${summary.totalTours}</strong><div class="prog-track"><div class="prog-fill" style="width:${pct(summary.toursCompleted, summary.totalTours)}%"></div></div></div>
      <div class="prog-row"><span>Regiões visitadas</span><strong>${summary.regionsVisited}/${summary.totalRegions}</strong><div class="prog-track"><div class="prog-fill" style="width:${pct(summary.regionsVisited, summary.totalRegions)}%"></div></div></div>
    </div>
    <div class="badges-grid">
      ${summary.badges.map(b => `
        <div class="badge-card ${b.unlocked ? 'is-unlocked' : ''}" title="${escapeHtml(b.desc)}">
          <span class="badge-icon" aria-hidden="true">${iconSvg(BADGE_ICON_MAP[b.id] || 'compass', 15)}</span>
          <div><strong>${escapeHtml(b.title)}</strong><span>${escapeHtml(b.desc)}</span></div>
        </div>
      `).join('')}
    </div>
  `;
}

function getDailyDykIndex() {
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return ((dayNumber % DID_YOU_KNOW.length) + DID_YOU_KNOW.length) % DID_YOU_KNOW.length;
}

// ======================== RENDERIZAÇÃO PRINCIPAL ========================
function renderAll() {
  const data = getFilteredData(state);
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
    pulseKey: state.pulseKey,
    showWorldContext: state.showWorldContext,
    selectedWorldEventId: state.selectedWorldEventId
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
    pulseKey: state.pulseKey,
    activeTour: state.activeTour
  });

  renderScrubberReadout();
  renderActiveTags();
  renderStepper(visibleEvents);
  renderPanelBody(data);
  renderSheetSummary(visibleEvents);
  syncCharCountLabel();
}

function renderSheetSummary(visibleEvents) {
  const el = $('sheet-summary');
  if (!el) return;
  if (state.selectedWorldEventId && state.showWorldContext) {
    const we = WORLD_EVENTS.find(item => item.id === state.selectedWorldEventId);
    if (we) {
      el.textContent = `História mundial: ${we.title} (${formatYear(we.year)})`;
      return;
    }
  }
  const ev = visibleEvents.find(e => e.key === state.selectedEventKey);
  if (ev) {
    el.textContent = `${ev.charShort}: ${ev.title} (${formatYear(ev.year)})`;
  } else {
    el.textContent = `Detalhes · ${visibleEvents.length} marcos · toque ou arraste`;
  }
}

function renderScrubberReadout() {
  const slider = $('year-slider');
  slider.min = String(state.domainMin);
  slider.max = String(state.domainMax);
  const clamped = Math.max(state.domainMin, Math.min(state.domainMax, Math.round(state.currentYear)));
  slider.value = String(clamped);
  slider.setAttribute('aria-valuetext', formatYear(clamped));
  $('scrubber-year').textContent = formatYear(clamped);
  $('scrubber-empire').textContent = getEmpireForYear(clamped);
}

function renderActiveTags() {
  const tags = [];
  if (!state.includeTradition) tags.push({ label: 'Apenas Escrituras', clear: () => { state.includeTradition = true; $('tradition-toggle').checked = true; } });
  if (state.showWorldContext) tags.push({ label: 'Contexto Mundial', clear: () => { state.showWorldContext = false; state.selectedWorldEventId = null; $('world-context-toggle').checked = false; } });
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
  list.replaceChildren();

  tags.forEach((t) => {
    const span = document.createElement('span');
    span.className = 'active-tag';
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', `Remover filtro: ${t.label}`);
    removeButton.textContent = '×';
    span.append(document.createTextNode(`${t.label} `), removeButton);
    removeButton.addEventListener('click', () => {
      t.clear();
      refreshDrawerChips();
      renderAll();
    });
    list.appendChild(span);
  });
}

function renderStepper(visibleEvents) {
  const list = getStepperList(visibleEvents, state);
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
    if (state.selectedWorldEventId && state.showWorldContext) {
      const we = WORLD_EVENTS.find(item => item.id === state.selectedWorldEventId);
      if (we) {
        const contemporary = ALL_EVENTS.filter(item => Math.abs(item.year - we.year) <= 40)
          .sort((a, b) => Math.abs(a.year - we.year) - Math.abs(b.year - we.year))
          .slice(0, 6);
        const worldIll = getIllustrationForWorldEvent(we.id);
        body.innerHTML = `
          ${renderIllustrationPlate(worldIll, we.title)}
          <div class="detail-card-head">
            <span class="world-card-badge">Contexto Mundial</span>
            <span class="detail-year-pill">${we.approx ? 'c. ' : ''}${formatYear(we.year)}</span>
          </div>
          <h3 class="detail-title">${escapeHtml(we.title)}</h3>
          <p class="detail-desc">${escapeHtml(we.desc)}</p>
          <div class="meta-grid">
            <div class="meta-row"><span>Região</span><strong>${escapeHtml(we.region)}</strong></div>
            <div class="meta-row"><span>Império vigente</span><strong>${escapeHtml(getEmpireForYear(we.year))}</strong></div>
          </div>
          ${contemporary.length ? `
            <div class="section-mini-title">Na Bíblia nesta mesma época (±40 anos)</div>
            ${contemporary.map(item => `
              <button type="button" class="list-item" data-world-ev="${escapeHtml(item.key)}">
                <div class="list-item-top">
                  <span><span class="color-dot" style="display:inline-block;background:${item.color};margin-right:6px"></span>${escapeHtml(item.charShort)}: ${escapeHtml(item.title)}</span>
                  <span>${formatYear(item.year)}</span>
                </div>
                <div class="list-item-sub">${escapeHtml(SUBPLACES[item.subplace]?.name || PLACE_MAP[item.place]?.name)} · ${escapeHtml(item.ref)}</div>
              </button>
            `).join('')}
          ` : ''}
        `;
        if (worldIll) {
          body.querySelector('[data-open-ill]')?.addEventListener('click', (e) => {
            openIllustrationLightbox(worldIll, we.title, e.currentTarget);
          });
        }
        body.querySelectorAll('[data-world-ev]').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = ALL_EVENTS.find(e => e.key === btn.dataset.worldEv);
            if (target) {
              ensureEventVisible(target);
              refreshDrawerChips();
              selectEventByKey(target.key, true);
            }
          });
        });
        return;
      }
    }

    const ev = visibleEvents.find(e => e.key === state.selectedEventKey);
    if (!ev) {
      if (state.activeTour) {
        const { tour, stepIdx } = state.activeTour;
        const step = tour.steps[stepIdx];
        const stepSp = SUBPLACES[step.subplace];
        const stepPlace = PLACE_MAP[step.place];
        const stepIll = getIllustrationForTourStep(tour, stepIdx);
        body.innerHTML = `
          ${renderIllustrationPlate(stepIll, step.title)}
          <div class="detail-card-head">
            <span class="world-card-badge">${escapeHtml(tour.tag || 'Roteiro')}</span>
            <span class="detail-year-pill">${formatYear(step.year)}</span>
          </div>
          <h3 class="detail-title">${escapeHtml(step.title)}</h3>
          <p class="detail-desc">${escapeHtml(step.text)}</p>
          <div class="meta-grid">
            <div class="meta-row"><span>Roteiro</span><strong>${escapeHtml(tour.title)}</strong></div>
            <div class="meta-row"><span>Etapa</span><strong>${stepIdx + 1} / ${tour.steps.length}</strong></div>
            <div class="meta-row"><span>Local</span><strong>${escapeHtml(stepSp ? stepSp.name : (stepPlace?.name || '—'))}</strong></div>
            <div class="meta-row"><span>Império vigente</span><strong>${escapeHtml(getEmpireForYear(step.year))}</strong></div>
          </div>
        `;
        if (stepIll) {
          body.querySelector('[data-open-ill]')?.addEventListener('click', (e) => {
            openIllustrationLightbox(stepIll, step.title, e.currentTarget);
          });
        }
        return;
      }
      const sample = visibleEvents.slice(0, 6);
      const testamentLabel = state.testament === 'ot' ? 'Antigo Testamento' : (state.testament === 'nt' ? 'Novo Testamento' : 'Bíblia Completa');
      const activeEra = ERAS[state.testament].find(e => e.id === state.eraId);
      const sceneTitle = activeEra ? activeEra.label : `${formatYear(state.domainMin)} — ${formatYear(state.domainMax)}`;
      body.innerHTML = `
        <div class="scene-intro-card">
          <div class="scene-intro-eyebrow">${escapeHtml(testamentLabel)}</div>
          <h3 class="scene-intro-title">${escapeHtml(sceneTitle)}</h3>
          <p class="scene-intro-meta">${escapeHtml(formatYear(state.currentYear))} · ${escapeHtml(getEmpireForYear(state.currentYear))} · ${visibleChars.length} personagens · ${visibleEvents.length} marcos</p>
          <div class="scene-intro-actions">
            <button type="button" class="btn btn-xs" id="btn-open-card">${iconSvg('image', 13)}<span>Criar imagem</span></button>
          </div>
        </div>
        <div class="section-mini-title">Destaques do recorte</div>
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
      $('btn-open-card')?.addEventListener('click', () => openCardModal(null));
      body.querySelectorAll('[data-jump-ev]').forEach(btn => {
        btn.addEventListener('click', () => selectEventByKey(btn.dataset.jumpEv, true));
      });
      return;
    }

    const ch = CHAR_MAP[ev.charId];
    const sp = SUBPLACES[ev.subplace];
    const place = PLACE_MAP[ev.place];
    const editorialCategory = classifyEventContent(ev);
    let distHtml = '';
    let distanceSummary = '';
    if (ev.prevEvent && SUBPLACES[ev.prevEvent.subplace] && sp && ev.prevEvent.subplace !== ev.subplace) {
      const pSp = SUBPLACES[ev.prevEvent.subplace];
      const km = haversineKm(pSp.lat, pSp.lng, sp.lat, sp.lng);
      if (km > 0) {
        const cmp = describeBrazilianDistance(km);
        distanceSummary = cmp ? `~${km.toLocaleString('pt-BR')} km (${cmp.summary})` : `~${km.toLocaleString('pt-BR')} km`;
        distHtml = `<div class="meta-row meta-row-col"><span>Deslocamento desde ${escapeHtml(pSp.name.split(' (')[0])}</span><strong>~${km.toLocaleString('pt-BR')} km</strong>${cmp ? `<span class="dist-compare">${escapeHtml(cmp.summary)}</span>` : ''}</div>`;
      }
    }

    const bibleLinks = parseBibleRefs(ev.ref, bibleVersionId);
    const activeVer = BIBLE_VERSIONS.find(v => v.id === bibleVersionId) || BIBLE_VERSIONS[0];
    const bibleLinksHtml = bibleLinks.length
      ? `<div class="bible-links-row" aria-label="Ler passagem na Bíblia YouVersion">
          ${bibleLinks.map(link => `<a class="bible-link-chip" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${iconSvg('book', 13)}<span>Ler ${escapeHtml(link.label)} (${escapeHtml(activeVer.code)})</span></a>`).join('')}
        </div>`
      : '';

    const booksHtml = ev.books && ev.books.length
      ? `<div class="books-box"><strong>Escrito neste período/local:</strong> ${escapeHtml(ev.books.join(', '))}</div>`
      : '';

    // Co-presentes no mesmo sublocal exato em janela de ±2 anos (ou no mesmo encontro explícito)
    const sharedEncChars = new Set();
    for (const enc of ENCOUNTERS) {
      if (enc.chars.includes(ev.charId) && Math.abs(enc.year - ev.year) <= 1 && enc.subplace === ev.subplace) {
        enc.chars.forEach(cid => sharedEncChars.add(cid));
      }
    }
    const copresent = ALL_EVENTS.filter(other => {
      if (other.charId === ev.charId) return false;
      if (!state.includeTradition && (other.source === 'tradition' || other.dashed)) return false;
      const sameSubplaceClose = other.subplace === ev.subplace && Math.abs(other.year - ev.year) <= 2;
      const sameEncounter = sharedEncChars.has(other.charId) && other.subplace === ev.subplace && Math.abs(other.year - ev.year) <= 1;
      return sameSubplaceClose || sameEncounter;
    });
    const uniqueCo = [];
    const seenCo = new Set();
    for (const o of copresent) {
      if (!seenCo.has(o.charId)) {
        seenCo.add(o.charId);
        uniqueCo.push(o);
      }
    }

    const evIll = getIllustrationForEvent(ev);
    body.innerHTML = `
      ${renderIllustrationPlate(evIll, ev.title)}
      <div class="detail-card-head">
        <span class="color-dot" style="background:${ch.color}"></span>
        <span class="detail-char">${escapeHtml(ch.name)}</span>
        <span class="detail-year-pill">${ev.approx ? 'c. ' : ''}${formatYear(ev.year)}</span>
      </div>
      <h3 class="detail-title">${escapeHtml(ev.title)}</h3>
      <p class="detail-desc">${escapeHtml(ev.desc)}</p>
      ${booksHtml}
      <div class="meta-grid">
        <div class="meta-row"><span>${ev.locationNote ? 'Contexto geográfico' : 'Local exato'}</span><strong>${escapeHtml(sp ? sp.name : place.name)}${ev.locationNote ? ` — ${escapeHtml(ev.locationNote)}` : ''}</strong></div>
        <div class="meta-row"><span>Referência</span><strong>${escapeHtml(ev.ref)}</strong></div>
        <div class="meta-row"><span>Império vigente</span><strong>${escapeHtml(getEmpireForYear(ev.year))}</strong></div>
        ${distHtml}
        <div class="meta-row"><span>Fonte</span><strong><span class="source-badge ${ev.source}">${ev.source === 'bible' ? 'Texto Bíblico' : 'Tradição Histórica'}</span></strong></div>
        <div class="meta-row"><span>Categoria editorial</span><strong><span class="editorial-badge ${editorialCategory.id}" title="${escapeHtml(editorialCategory.description)}">${escapeHtml(editorialCategory.label)}</span></strong></div>
      </div>
      ${bibleLinksHtml}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" class="btn btn-xs" id="btn-open-card">${iconSvg('image', 13)}<span>Criar imagem</span></button>
        <button type="button" class="btn btn-xs" id="btn-toggle-spotlight">
          ${state.spotlightCharId === ch.id ? 'Remover foco de ' + escapeHtml(ch.short) : 'Destacar só ' + escapeHtml(ch.short)}
        </button>
        <button type="button" class="btn btn-xs" id="btn-filter-this-place">Filtrar ${escapeHtml(place.name)}</button>
      </div>
      ${uniqueCo.length ? `
        <div class="section-mini-title">Também em ${escapeHtml((sp ? sp.name : place.name).split(' (')[0])} nesta época</div>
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

    if (evIll) {
      body.querySelector('[data-open-ill]')?.addEventListener('click', (e) => {
        openIllustrationLightbox(evIll, ev.title, e.currentTarget);
      });
    }
    $('btn-open-card')?.addEventListener('click', () => openCardModal(ev, distanceSummary));
    $('btn-toggle-spotlight')?.addEventListener('click', () => {
      state.spotlightCharId = state.spotlightCharId === ch.id ? null : ch.id;
      renderAll();
    });
    $('btn-filter-this-place')?.addEventListener('click', () => togglePlaceFilter(ev.place));
    body.querySelectorAll('[data-co-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = ALL_EVENTS.find(e => e.key === btn.dataset.coEv);
        if (target) {
          ensureEventVisible(target);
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
  state.selectedWorldEventId = null;
  state.selectedEventKey = ev.key;
  state.currentYear = ev.year;
  state.panelTab = 'details';
  notifyNewBadges(progressStore.recordCharacterVisit(ev.charId, PLACE_MAP[ev.place]?.region));
  renderProgressPanel();
  if (window.innerWidth <= 900 && state.sheetMode === 'collapsed') {
    setSheetMode('peek');
  }
  syncTabButtons();
  renderAll();
  timelineView.centerOnYear(ev.year);
  if (panMap) mapView.panToSubplaceKeepZoom(ev.subplace);
  updateUrlHash();
}

function selectWorldEvent(we) {
  if (!we) return;
  state.selectedWorldEventId = we.id;
  state.selectedEventKey = null;
  state.currentYear = we.year;
  state.panelTab = 'details';
  if (window.innerWidth <= 900 && state.sheetMode === 'collapsed') {
    setSheetMode('peek');
  }
  syncTabButtons();
  renderAll();
  timelineView.centerOnYear(we.year);
  updateUrlHash();
}

function stepEvent(delta) {
  const { visibleEvents } = getFilteredData(state);
  const list = getStepperList(visibleEvents, state);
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
  state.selectedWorldEventId = null;
  const matchEv = ALL_EVENTS.find(e => enc.chars.includes(e.charId) && e.subplace === enc.subplace && e.year === enc.year)
    || ALL_EVENTS.find(e => enc.chars.includes(e.charId) && e.place === enc.place && Math.abs(e.year - enc.year) <= 2);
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

function ensureEventVisible(ev) {
  if (!ev) return;
  if (state.testament !== 'all' && state.testament !== ev.testament) {
    setTestament('all', true);
  }
  state.selectedChars.add(ev.charId);
  if (ev.source === 'tradition' || ev.dashed) {
    state.includeTradition = true;
    $('tradition-toggle').checked = true;
  }
  if (ev.year < state.domainMin || ev.year > state.domainMax) {
    const baseEra = ERAS[state.testament][0];
    state.eraId = baseEra.id;
    state.domainMin = baseEra.start;
    state.domainMax = baseEra.end;
    timelineView.resetZoom();
    renderEraButtons();
  }
  const ch = CHAR_MAP[ev.charId];
  if (state.roleFilter && ch && ch.role !== state.roleFilter) state.roleFilter = '';
  if (state.corpusFilter && ch && !ch.corpus.includes(state.corpusFilter)) state.corpusFilter = '';
  if (state.placeFilter && state.placeFilter !== ev.place) state.placeFilter = '';
  if (state.regionFilter && PLACE_MAP[ev.place]?.region !== state.regionFilter) state.regionFilter = '';
  if (
    state.connectionCharId &&
    state.connectionCharId !== ev.charId &&
    !CO_PRESENCE.get(state.connectionCharId)?.has(ev.charId)
  ) {
    state.connectionCharId = '';
    $('connection-select').value = '';
  }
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
  state.showWorldContext = false;
  state.selectedWorldEventId = null;
  const worldToggle = $('world-context-toggle');
  if (worldToggle) worldToggle.checked = false;
  const charFilterInput = $('char-filter-input');
  if (charFilterInput) charFilterInput.value = '';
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
    btn.setAttribute('aria-pressed', String(state.eraId === era.id));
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
  const pool = testamentChars(state.testament);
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
  const charQuery = ($('char-filter-input')?.value || '').trim().toLowerCase();
  charWrap.innerHTML = '';
  for (const ch of testamentChars(state.testament)) {
    if (charQuery && !ch.name.toLowerCase().includes(charQuery) && !ch.short.toLowerCase().includes(charQuery)) {
      continue;
    }
    const active = state.selectedChars.has(ch.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip chip-char ${active ? 'is-active' : ''}`;
    btn.setAttribute('aria-pressed', String(active));
    btn.style.setProperty('--chip-color', ch.color);
    btn.innerHTML = `<span class="color-dot" style="background:${ch.color};width:8px;height:8px"></span>${escapeHtml(ch.short)}`;
    btn.addEventListener('click', () => {
      if (state.selectedChars.has(ch.id)) state.selectedChars.delete(ch.id);
      else state.selectedChars.add(ch.id);
      const selected = state.selectedChars.has(ch.id);
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-pressed', String(selected));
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
    btn.setAttribute('aria-pressed', String(state.roleFilter === r.id));
    btn.textContent = r.label;
    btn.addEventListener('click', () => {
      state.roleFilter = state.roleFilter === r.id ? '' : r.id;
      if (state.roleFilter) {
        // Garante que personagens daquele papel estejam marcados
        testamentChars(state.testament).filter(c => c.role === state.roleFilter).forEach(c => state.selectedChars.add(c.id));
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
    btn.setAttribute('aria-pressed', String(state.corpusFilter === cp.id));
    btn.textContent = cp.label;
    btn.addEventListener('click', () => {
      state.corpusFilter = state.corpusFilter === cp.id ? '' : cp.id;
      if (state.corpusFilter) {
        testamentChars(state.testament).filter(c => c.corpus.includes(state.corpusFilter)).forEach(c => state.selectedChars.add(c.id));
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
    btn.setAttribute('aria-pressed', String(state.regionFilter === rg.id));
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
  for (const ch of testamentChars(state.testament)) {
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
    matchesChapterQuery(e.ref, raw) ||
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
      const firstEv = ALL_EVENTS.find(e => e.charId === ch.id);
      if (firstEv) {
        ensureEventVisible(firstEv);
      } else {
        if (state.testament !== 'all' && state.testament !== ch.testament) setTestament('all', true);
        state.selectedChars.add(ch.id);
      }
      state.spotlightCharId = ch.id;
      if (firstEv) {
        triggerPulse(firstEv.key);
        selectEventByKey(firstEv.key, true);
      } else {
        renderAll();
      }
      closeDrawer();
      refreshDrawerChips();
    });
  });

  box.querySelectorAll('[data-omni-ev]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = ALL_EVENTS.find(e => e.key === btn.dataset.omniEv);
      if (!ev) return;
      ensureEventVisible(ev);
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
      if (state.regionFilter && state.regionFilter !== p.region) state.regionFilter = '';
      state.placeFilter = p.id;
      closeDrawer();
      refreshDrawerChips();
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
  if (ev && (ev.source === 'tradition' || ev.dashed)) {
    state.includeTradition = true;
    $('tradition-toggle').checked = true;
  }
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

function startTour(tourId, stepIdx = 0) {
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
    selectedEventKey: state.selectedEventKey,
    roleFilter: state.roleFilter,
    corpusFilter: state.corpusFilter,
    regionFilter: state.regionFilter,
    connectionCharId: state.connectionCharId,
    includeTradition: state.includeTradition,
    showWorldContext: state.showWorldContext,
    viewMode: state.viewMode
  };
  state.activeTour = { tour, stepIdx: 0, savedSnapshot };
  hideOverlay('tours-modal', false);
  $('dyk-bar').hidden = true;
  $('tour-bar').hidden = false;
  if (state.viewMode !== 'split') setViewMode('split');
  applyTourStep(stepIdx);
  $('tour-next').focus();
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
  state.selectedWorldEventId = null;

  if (step.narrativeOnly) {
    state.selectedEventKey = null;
  } else {
    const ev = (step.eventTitle && ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.title === step.eventTitle))
      || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year && e.subplace === step.subplace)
      || ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year);
    state.selectedEventKey = ev ? ev.key : null;
  }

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
  updateUrlHash();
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
  state.roleFilter = snap.roleFilter;
  state.corpusFilter = snap.corpusFilter;
  state.regionFilter = snap.regionFilter;
  state.connectionCharId = snap.connectionCharId;
  state.includeTradition = snap.includeTradition;
  state.showWorldContext = snap.showWorldContext;
  state.viewMode = snap.viewMode;
  $('tradition-toggle').checked = snap.includeTradition;
  if ($('world-context-toggle')) $('world-context-toggle').checked = snap.showWorldContext;
  $('connection-select').value = snap.connectionCharId;
  $('workspace').dataset.view = snap.viewMode;
  syncSegmented('view-seg', snap.viewMode);
  renderEraButtons();
  refreshDrawerChips();
  mapView.setCamera(snap.activeCamera, true);
  syncCameraButtons();
  renderAll();
  updateUrlHash();
  $('btn-tours').focus();
}

// ======================== SCRUBBER PLAY/PAUSE ========================
function togglePlayback() {
  if (state.playing) {
    stopPlayback();
    return;
  }
  state.playing = true;
  $('btn-play').innerHTML = `${iconSvg('pause', 13)}<span>Pausar</span>`;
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
  $('btn-play').innerHTML = `${iconSvg('play', 13)}<span>Play</span>`;
}

// ======================== DEEP-LINK (URL HASH) ========================
function updateUrlHash() {
  history.replaceState(null, '', `${window.location.pathname}${window.location.search}${serializeSceneHash(state)}`);
  if (document.body.classList.contains('is-projection')) renderProjectionQr();
  if (!$('card-modal')?.hidden) renderCurrentCardPreview();
}

function restoreFromUrlHash() {
  const scene = deserializeSceneHash(window.location.hash);
  if (!scene) return false;

  const tour = scene.tour;
  delete scene.tour;
  Object.assign(state, scene);
  $('workspace').dataset.view = state.viewMode;
  $('tradition-toggle').checked = state.includeTradition;
  if ($('world-context-toggle')) $('world-context-toggle').checked = Boolean(state.showWorldContext);
  syncSegmented('testament-seg', state.testament);
  syncSegmented('view-seg', state.viewMode);
  syncSegmented('scale-seg', state.scaleMode);
  syncSegmented('marker-seg', state.markerStyle);
  syncSegmented('route-seg', state.routeMode);
  syncSegmented('stepper-scope', state.stepperScope);
  syncTabButtons();
  renderEraButtons();
  refreshDrawerChips();
  syncCameraButtons();
  setSheetMode(state.sheetMode);

  if (tour) startTour(tour.id, tour.step);
  return true;
}

// ======================== UI HELPERS ========================
function syncSegmented(containerId, activeVal) {
  const el = $(containerId);
  if (!el) return;
  el.querySelectorAll('button').forEach(btn => {
    const active = btn.dataset.val === activeVal;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function syncTabButtons() {
  $('panel-tabs').querySelectorAll('button').forEach(btn => {
    const active = btn.dataset.tab === state.panelTab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  });
  $('panel-body').setAttribute('aria-labelledby', `tab-${state.panelTab}`);
}

function syncCameraButtons() {
  $('map-cameras').querySelectorAll('button').forEach(btn => {
    const active = btn.dataset.cam === state.activeCamera;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function showOverlay(id, focusSelector, returnFocus = document.activeElement) {
  const overlay = $(id);
  if (overlay.hidden) overlayReturnFocus.set(overlay, returnFocus);
  overlay.hidden = false;
  const focusTarget = (focusSelector && overlay.querySelector(focusSelector))
    || overlay.querySelector('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
  focusTarget?.focus();
}

function hideOverlay(id, restoreFocus = true) {
  const overlay = $(id);
  if (overlay.hidden) return;
  overlay.hidden = true;
  const returnTarget = overlayReturnFocus.get(overlay);
  if (restoreFocus && returnTarget?.isConnected && !returnTarget.closest('[hidden]')) {
    returnTarget.focus();
  }
}

function activeModal() {
  return Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]'))
    .filter(dialog => !dialog.closest('[hidden]'))
    .at(-1) || null;
}

function trapModalFocus(dialog, event) {
  const focusable = Array.from(dialog.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(element => !element.hidden && element.getClientRects().length > 0);
  if (!focusable.length) {
    event.preventDefault();
    dialog.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}

function closeLegend() {
  hideOverlay('legend-popover');
}

function openDrawer(returnFocus = document.activeElement) {
  $('drawer-backdrop').hidden = false;
  showOverlay('filter-drawer', '#omnibox-input', returnFocus);
}

function closeDrawer() {
  $('drawer-backdrop').hidden = true;
  hideOverlay('filter-drawer');
}

function setSheetMode(mode) {
  state.sheetMode = mode;
  const panel = $('detail-panel');
  panel.classList.toggle('is-peek', mode === 'peek');
  panel.classList.toggle('is-collapsed', mode === 'collapsed');
  $('sheet-handle').setAttribute('aria-expanded', String(mode === 'expanded'));
}

async function renderCurrentCardPreview() {
  const canvas = $('share-card-preview');
  if (!canvas || !currentCardPayload) return;
  const svgEl = state.viewMode === 'timeline' ? $('timeline-svg') : $('map-svg');
  const activeTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  await renderShareCardCanvas({
    canvas,
    format: cardFormat,
    ...currentCardPayload,
    includeIllustration: cardIncludeIll,
    svgEl,
    theme: activeTheme,
    siteUrl: window.location.href
  });
}

function openCardModal(ev, distanceText = '') {
  updateUrlHash();
  if (ev) {
    const ch = CHAR_MAP[ev.charId];
    const sp = SUBPLACES[ev.subplace];
    const pl = PLACE_MAP[ev.place];
    const ill = getIllustrationForEvent(ev);
    currentCardPayload = {
      title: ev.title,
      charName: ch ? ch.name : ev.charName,
      yearLabel: `${ev.approx ? 'c. ' : ''}${formatYear(ev.year)}`,
      empire: getEmpireForYear(ev.year),
      placeName: sp ? sp.name : (pl?.name || ''),
      desc: ev.desc,
      ref: ev.ref,
      distanceText,
      illustrationUrl: ill?.file || '',
      illustrationTitle: ill?.title || '',
      illustrationCredit: ill ? `${ill.artist}, ${ill.year}` : '',
      illustrationFocalY: ill?.focalY || '30%',
      accentColor: ch ? ch.color : '#9a3412'
    };
  } else if (state.activeTour) {
    const step = state.activeTour.tour.steps[state.activeTour.stepIdx];
    const sp = SUBPLACES[step.subplace];
    const ill = getIllustrationForTourStep(state.activeTour.tour, state.activeTour.stepIdx);
    currentCardPayload = {
      title: step.title,
      charName: state.activeTour.tour.title,
      yearLabel: formatYear(step.year),
      empire: getEmpireForYear(step.year),
      placeName: sp ? sp.name : '',
      desc: step.text,
      ref: '',
      distanceText: '',
      illustrationUrl: ill?.file || '',
      illustrationTitle: ill?.title || '',
      illustrationCredit: ill ? `${ill.artist}, ${ill.year}` : '',
      illustrationFocalY: ill?.focalY || '30%',
      accentColor: '#9a3412'
    };
  } else {
    const worldEv = state.selectedWorldEventId ? WORLD_EVENTS.find(w => w.id === state.selectedWorldEventId) : null;
    const ill = worldEv ? getIllustrationForWorldEvent(worldEv.id) : null;
    currentCardPayload = {
      title: worldEv ? worldEv.title : 'Atlas Cronológico & Geográfico da Bíblia',
      charName: worldEv ? 'Contexto Histórico Mundial' : '68 personagens · 11 roteiros',
      yearLabel: worldEv ? `${worldEv.approx ? 'c. ' : ''}${formatYear(worldEv.year)}` : formatYear(state.currentYear),
      empire: getEmpireForYear(worldEv ? worldEv.year : state.currentYear),
      placeName: worldEv ? worldEv.region : (CAMERAS[state.activeCamera]?.label || 'Mapa Bíblico'),
      desc: worldEv ? worldEv.desc : 'Explore a história bíblica sincronizando linha do tempo e mapa em tempo real.',
      ref: '',
      distanceText: '',
      illustrationUrl: ill?.file || '',
      illustrationTitle: ill?.title || '',
      illustrationCredit: ill ? `${ill.artist}, ${ill.year}` : '',
      illustrationFocalY: ill?.focalY || '30%',
      accentColor: '#9a3412'
    };
  }
  const illSeg = $('card-ill-seg');
  if (illSeg) illSeg.hidden = !currentCardPayload.illustrationUrl;
  syncSegmented('card-ill-seg', cardIncludeIll ? 'both' : 'map');
  syncSegmented('card-format-seg', cardFormat);
  showOverlay('card-modal', '#btn-close-card', $('btn-open-card') || $('btn-share'));
  renderCurrentCardPreview();
}

function openQuizModal(forcePractice = false) {
  const dateKey = getLocalDateKey();
  const saved = !forcePractice ? quizStore.getEntry(dateKey) : null;
  if (saved) {
    renderQuizSummary(saved, dateKey, false);
    showOverlay('quiz-modal', '#btn-quiz-share', $('btn-quiz'));
    return;
  }
  const salt = forcePractice ? `practice-${Date.now()}-${Math.random()}` : '';
  quizSession = {
    dateKey,
    practice: forcePractice,
    questions: generateDailyQuiz(dateKey, salt),
    idx: 0,
    results: [],
    answered: false,
    startedAt: Date.now()
  };
  renderQuizQuestion();
  showOverlay('quiz-modal', '#quiz-body button', $('btn-quiz'));
}

function renderQuizMiniMapSvg(mapChoices) {
  if (!Array.isArray(mapChoices) || !mapChoices.length) return '';
  const pts = mapChoices.map(c => {
    const [wx, wy] = lonLatToWorld(c.lng, c.lat);
    return { ...c, wx, wy };
  });
  let minX = Math.min(...pts.map(p => p.wx));
  let maxX = Math.max(...pts.map(p => p.wx));
  let minY = Math.min(...pts.map(p => p.wy));
  let maxY = Math.max(...pts.map(p => p.wy));
  const spanX = Math.max(90, maxX - minX);
  const spanY = Math.max(55, maxY - minY);
  const padX = Math.max(42, spanX * 0.28);
  const padY = Math.max(36, spanY * 0.36);
  minX -= padX; maxX += padX; minY -= padY; maxY += padY;
  const vbW = maxX - minX;
  const vbH = maxY - minY;
  const pinR = Math.max(4.8, Math.min(13.5, Math.max(vbW / 2.1, vbH) * 0.044));
  const fontSize = (pinR * 1.05).toFixed(1);
  const labelSize = (pinR * 0.9).toFixed(1);

  const flatToD = (ring) => {
    if (!ring || ring.length < 6) return '';
    let d = '';
    for (let i = 0; i < ring.length; i += 2) {
      const [x, y] = lonLatToWorld(ring[i], ring[i + 1]);
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + 'Z';
  };

  let landD = '';
  for (const poly of WORLD_LAND) {
    for (const ring of poly) landD += flatToD(ring);
  }
  const lakesD = WORLD_LAKES.map(l => `<path d="${flatToD(l.ring)}" fill="var(--map-lake)" stroke="var(--map-river)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>`).join('');
  const pins = pts.map(p => `
    <g class="quiz-map-pin" data-quiz-pin="${p.idx}" role="button" tabindex="0" aria-label="Opção ${p.letter}">
      <circle class="quiz-map-pin-halo" cx="${p.wx.toFixed(1)}" cy="${p.wy.toFixed(1)}" r="${(pinR * 1.55).toFixed(1)}"/>
      <circle class="quiz-map-pin-dot" cx="${p.wx.toFixed(1)}" cy="${p.wy.toFixed(1)}" r="${pinR.toFixed(1)}"/>
      <text x="${p.wx.toFixed(1)}" y="${(p.wy + pinR * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fontSize}" class="quiz-map-pin-letter">${p.letter}</text>
      <text x="${p.wx.toFixed(1)}" y="${(p.wy - pinR * 1.38).toFixed(1)}" text-anchor="middle" font-size="${labelSize}" class="quiz-map-pin-name" hidden>${escapeHtml(p.label)}</text>
    </g>
  `).join('');

  return `
    <div class="quiz-map-wrap">
      <svg class="quiz-map-svg" viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" preserveAspectRatio="xMidYMid meet" aria-label="Mini-mapa interativo com quatro locais candidatos">
        <rect x="${(minX - vbW * 2).toFixed(1)}" y="${(minY - vbH * 2).toFixed(1)}" width="${(vbW * 5).toFixed(1)}" height="${(vbH * 5).toFixed(1)}" fill="var(--map-sea-1)"/>
        <path d="${landD}" fill="var(--map-land)" fill-rule="evenodd" stroke="var(--map-land-stroke)" stroke-width="0.9" vector-effect="non-scaling-stroke"/>
        ${lakesD}
        ${pins}
      </svg>
      <span class="quiz-map-hint">Toque em um pino no mapa (A–D) ou escolha abaixo</span>
    </div>
  `;
}

function renderQuizQuestion() {
  if (!quizSession) return;
  const body = $('quiz-body');
  const q = quizSession.questions[quizSession.idx];
  const titleEl = $('quiz-modal-title');
  const num = getChallengeNumber(quizSession.dateKey);
  if (titleEl) {
    titleEl.textContent = quizSession.practice
      ? 'Desafio Bíblico (Modo Treino)'
      : `Desafio Diário #${num}`;
  }
  const dots = quizSession.questions.map((_, i) => {
    if (i < quizSession.results.length) return quizSession.results[i] ? '🟩' : '🟥';
    return i === quizSession.idx ? '🟨' : '⬜';
  }).join('');
  const hasMap = Array.isArray(q.mapChoices) && q.mapChoices.length > 0;
  const letters = ['A', 'B', 'C', 'D'];

  body.innerHTML = `
    <div class="quiz-progress">
      <span class="tour-tag">${escapeHtml(q.type)}</span>
      <span class="quiz-dots" aria-label="Progresso">${dots}</span>
      <strong>${quizSession.idx + 1} / ${quizSession.questions.length}</strong>
    </div>
    <p class="quiz-prompt">${escapeHtml(q.prompt)}</p>
    ${hasMap ? renderQuizMiniMapSvg(q.mapChoices) : ''}
    <div class="quiz-options ${hasMap ? 'quiz-options-grid' : ''}">
      ${q.options.map((opt, i) => `
        <button type="button" class="quiz-opt" data-quiz-opt="${i}">${hasMap ? `<span class="quiz-opt-letter">${letters[i]}</span>` : ''}${escapeHtml(opt)}</button>
      `).join('')}
    </div>
    <div class="quiz-feedback" id="quiz-feedback" hidden></div>
  `;

  body.querySelectorAll('[data-quiz-opt]').forEach(btn => {
    btn.addEventListener('click', () => handleQuizAnswer(Number(btn.dataset.quizOpt)));
  });
  body.querySelectorAll('[data-quiz-pin]').forEach(pin => {
    const activate = () => handleQuizAnswer(Number(pin.dataset.quizPin));
    pin.addEventListener('click', activate);
    pin.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      activate();
    });
  });
}

function handleQuizAnswer(selectedIdx) {
  if (!quizSession || quizSession.answered) return;
  quizSession.answered = true;
  const q = quizSession.questions[quizSession.idx];
  const ok = selectedIdx === q.answerIdx;
  quizSession.results.push(ok);

  const body = $('quiz-body');
  body.querySelectorAll('[data-quiz-opt]').forEach(btn => {
    const idx = Number(btn.dataset.quizOpt);
    btn.disabled = true;
    if (idx === q.answerIdx) btn.classList.add('is-correct');
    else if (idx === selectedIdx && !ok) btn.classList.add('is-wrong');
  });
  let winningPin = null;
  body.querySelectorAll('[data-quiz-pin]').forEach(pin => {
    const idx = Number(pin.dataset.quizPin);
    pin.setAttribute('aria-disabled', 'true');
    pin.classList.add('is-locked');
    if (idx === q.answerIdx) {
      pin.classList.add('is-correct');
      const nameEl = pin.querySelector('.quiz-map-pin-name');
      if (nameEl) nameEl.removeAttribute('hidden');
      winningPin = pin;
    } else if (idx === selectedIdx && !ok) {
      pin.classList.add('is-wrong');
    }
  });
  if (winningPin?.parentNode) winningPin.parentNode.appendChild(winningPin);

  const fb = $('quiz-feedback');
  const isLast = quizSession.idx >= quizSession.questions.length - 1;
  const fbIll = (q.charId && q.eventTitle) ? getIllustrationForEvent({ charId: q.charId, title: q.eventTitle }) : null;
  fb.innerHTML = `
    <div class="quiz-fb-row">
      ${fbIll ? `<img class="quiz-fb-plate" src="${escapeHtml(fbIll.file)}" alt="${escapeHtml(fbIll.title)}" loading="lazy" />` : ''}
      <div class="quiz-fb-copy">
        <p><strong>${ok ? 'Correto.' : 'Quase lá.'}</strong> ${escapeHtml(q.explanation)}</p>
        <div class="quiz-fb-actions">
          ${q.eventKey ? '<button type="button" class="btn btn-xs" id="btn-quiz-see">Ver no mapa</button>' : ''}
          <button type="button" class="btn btn-xs btn-accent" id="btn-quiz-next">${isLast ? 'Ver resultado →' : 'Próxima →'}</button>
        </div>
      </div>
    </div>
  `;
  fb.hidden = false;

  $('btn-quiz-see')?.addEventListener('click', () => {
    const ev = ALL_EVENTS.find(e => e.key === q.eventKey);
    hideOverlay('quiz-modal', false);
    if (ev) {
      ensureEventVisible(ev);
      refreshDrawerChips();
      triggerPulse(ev.key);
      selectEventByKey(ev.key, true);
    }
  });

  $('btn-quiz-next')?.addEventListener('click', () => {
    if (isLast) {
      const elapsedSec = Math.max(1, Math.round((Date.now() - quizSession.startedAt) / 1000));
      const score = quizSession.results.filter(Boolean).length;
      const total = quizSession.results.length;
      const summaryEntry = { score, total, results: quizSession.results, elapsedSec };
      if (!quizSession.practice) {
        quizStore.saveEntry(quizSession.dateKey, summaryEntry);
      }
      notifyNewBadges(progressStore.recordQuizResult(score, total));
      renderQuizSummary(summaryEntry, quizSession.dateKey, quizSession.practice);
      quizSession = null;
    } else {
      quizSession.idx += 1;
      quizSession.answered = false;
      renderQuizQuestion();
    }
  });
}

function renderQuizSummary(entry, dateKey, isPractice) {
  const num = getChallengeNumber(dateKey);
  const streak = quizStore.getStreak(dateKey);
  const emojis = entry.results.map(ok => (ok ? '🟩' : '🟥')).join('');
  const titleEl = $('quiz-modal-title');
  if (titleEl) {
    titleEl.textContent = isPractice ? 'Resultado (Modo Treino)' : `Desafio Diário #${num}`;
  }
  const shareText = formatQuizShareText({
    number: num,
    results: entry.results,
    elapsedSec: entry.elapsedSec,
    streak: Math.max(1, streak),
    siteUrl: window.location.href
  });

  const body = $('quiz-body');
  body.innerHTML = `
    <div class="quiz-summary">
      <div class="quiz-score">${entry.score} / ${entry.total}</div>
      <div class="quiz-emojis" aria-label="Resultado">${emojis}</div>
      <p class="quiz-meta">${iconSvg('clock', 13)} ${entry.elapsedSec}s${isPractice ? ' · Modo Treino' : ` · ${iconSvg('flame', 13)} Sequência: ${streak} ${streak === 1 ? 'dia' : 'dias'}`}</p>
      <div class="quiz-summary-actions">
        <button type="button" class="btn btn-accent" id="btn-quiz-share">Compartilhar no WhatsApp</button>
        <button type="button" class="btn" id="btn-quiz-practice">Jogar novamente (treino)</button>
      </div>
    </div>
  `;

  $('btn-quiz-share')?.addEventListener('click', async () => {
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
    if (navigator.share && !navigator.webdriver && isCoarsePointer) {
      try {
        await navigator.share({ title: `Atlas Bíblico — Desafio #${num}`, text: shareText });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Resultado copiado para colar no WhatsApp!');
    } catch (_) {
      showToast('Copie seu resultado acima para compartilhar.');
    }
  });
  $('btn-quiz-practice')?.addEventListener('click', () => openQuizModal(true));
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
  const result = createAtlasAudit(document);
  window.__ATLAS_AUDIT__ = result;

  const badge = $('audit-badge');
  if (badge) {
    badge.textContent = `Verificação de dados · ${result.passed}/${result.total}${result.ok ? '' : ' (atenção)'}`;
    badge.classList.toggle('is-warn', !result.ok);
  }
  return result;
}

function openAuditModal() {
  const res = runAtlasSelfAudit();
  const report = $('audit-report');
  report.replaceChildren(...res.checks.map((check) => {
    const row = document.createElement('div');
    row.className = 'audit-row';
    const description = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${check.id}. ${check.name}`;
    const detail = document.createElement('div');
    detail.className = 'list-item-sub';
    detail.textContent = check.detail;
    description.append(title, detail);

    const status = document.createElement('span');
    status.className = check.pass ? 'audit-ok' : 'audit-fail';
    status.textContent = check.pass ? 'OK ✓' : 'FALHA';
    row.append(description, status);
    return row;
  }));
  showOverlay('audit-modal', '#btn-close-audit', $('audit-badge'));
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
  $('panel-tabs').addEventListener('keydown', (e) => {
    const tabs = Array.from($('panel-tabs').querySelectorAll('[role="tab"]'));
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;
    else return;
    e.preventDefault();
    e.stopPropagation();
    state.panelTab = tabs[nextIndex].dataset.tab;
    syncTabButtons();
    renderAll();
    tabs[nextIndex].focus();
  });
  let sheetDrag = null;
  let sheetDragMoved = false;
  const sheetHandle = $('sheet-handle');
  const detailPanel = $('detail-panel');

  sheetHandle.addEventListener('pointerdown', (e) => {
    if (window.innerWidth > 900) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    sheetDrag = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startHeight: detailPanel.getBoundingClientRect().height,
      moved: false
    };
    sheetDragMoved = false;
    try { sheetHandle.setPointerCapture(e.pointerId); } catch (_) {}
  });

  sheetHandle.addEventListener('pointermove', (e) => {
    if (!sheetDrag || e.pointerId !== sheetDrag.pointerId) return;
    const dy = e.clientY - sheetDrag.startY;
    if (!sheetDrag.moved && Math.abs(dy) > 6) {
      sheetDrag.moved = true;
      detailPanel.classList.add('is-dragging-sheet');
    }
    if (!sheetDrag.moved) return;
    const maxH = Math.round(window.innerHeight * 0.82);
    const minH = 44;
    const nextH = Math.max(minH, Math.min(maxH, sheetDrag.startHeight - dy));
    detailPanel.style.height = `${nextH}px`;
  });

  const endSheetDrag = (e) => {
    if (!sheetDrag || e.pointerId !== sheetDrag.pointerId) return;
    const dy = e.clientY - sheetDrag.startY;
    const wasMoved = sheetDrag.moved;
    sheetDrag = null;
    detailPanel.classList.remove('is-dragging-sheet');
    detailPanel.style.height = '';
    if (!wasMoved || Math.abs(dy) <= 24) return;
    sheetDragMoved = true;
    if (dy < -24) {
      if (state.sheetMode === 'collapsed') {
        setSheetMode(Math.abs(dy) >= 120 ? 'expanded' : 'peek');
      } else {
        setSheetMode('expanded');
      }
    } else {
      if (state.sheetMode === 'expanded') {
        setSheetMode(dy >= 120 ? 'collapsed' : 'peek');
      } else {
        setSheetMode('collapsed');
      }
    }
  };
  sheetHandle.addEventListener('pointerup', endSheetDrag);
  sheetHandle.addEventListener('pointercancel', endSheetDrag);

  sheetHandle.addEventListener('click', () => {
    if (sheetDragMoved) {
      sheetDragMoved = false;
      return;
    }
    if (state.sheetMode === 'expanded') {
      setSheetMode(window.innerWidth <= 900 ? 'collapsed' : 'peek');
    } else {
      setSheetMode('expanded');
    }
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
  $('btn-filters').addEventListener('click', (e) => openDrawer(e.currentTarget));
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
  $('world-context-toggle')?.addEventListener('change', (e) => {
    state.showWorldContext = e.target.checked;
    if (!state.showWorldContext) state.selectedWorldEventId = null;
    renderAll();
    updateUrlHash();
  });
  $('char-filter-input')?.addEventListener('input', () => {
    refreshDrawerChips();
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
    state.selectedChars = new Set(testamentChars(state.testament).filter(c => c.anchor).map(c => c.id));
    refreshDrawerChips();
    renderAll();
  });
  $('btn-chars-all').addEventListener('click', () => {
    state.selectedChars = new Set(testamentChars(state.testament).map(c => c.id));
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
    if ($('legend-popover').hidden) showOverlay('legend-popover', '#btn-close-legend', $('btn-legend'));
    else closeLegend();
  });
  $('btn-close-legend').addEventListener('click', closeLegend);

  // Compartilhar cena (URL Hash + Web Share API no mobile)
  $('btn-share').addEventListener('click', async () => {
    updateUrlHash();
    const url = window.location.href;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
    if (navigator.share && !navigator.webdriver && isCoarsePointer) {
      try {
        await navigator.share({
          title: document.title,
          text: 'Confira esta cena no Atlas Cronológico & Geográfico da Bíblia',
          url
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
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
    list.innerHTML = TOURS.map(t => {
      const ill = getIllustrationForTour(t.id);
      const thumbHtml = ill
        ? `<div class="tour-thumb-wrap"><img class="tour-thumb" src="${escapeHtml(ill.file)}" alt="" loading="lazy" decoding="async" style="object-position:center ${escapeHtml(ill.focalY || '30%')}" /></div>`
        : '';
      return `
        <button type="button" class="tour-choice ${ill ? 'has-thumb' : ''}" data-tour-id="${t.id}">
          ${thumbHtml}
          <div class="tour-choice-body">
            <span class="tour-tag">${escapeHtml(t.tag || 'Roteiro')}</span>
            <strong>${escapeHtml(t.title)}</strong>
            <span>${escapeHtml(t.subtitle)}</span>
          </div>
        </button>
      `;
    }).join('');
    list.querySelectorAll('[data-tour-id]').forEach(btn => {
      btn.addEventListener('click', () => startTour(btn.dataset.tourId));
    });
    showOverlay('tours-modal', '.tour-choice', $('btn-tours'));
  });
  $('btn-close-tours').addEventListener('click', () => hideOverlay('tours-modal'));
  $('btn-close-illustration')?.addEventListener('click', () => hideOverlay('illustration-modal'));
  $('illustration-modal')?.addEventListener('click', (e) => {
    if (e.target === $('illustration-modal')) hideOverlay('illustration-modal');
  });
  $('tour-prev').addEventListener('click', () => applyTourStep((state.activeTour?.stepIdx || 0) - 1));
  $('tour-next').addEventListener('click', () => {
    if (!state.activeTour) return;
    if (state.activeTour.stepIdx >= state.activeTour.tour.steps.length - 1) {
      notifyNewBadges(progressStore.recordTourComplete(state.activeTour.tour.id));
      exitTour();
    } else applyTourStep(state.activeTour.stepIdx + 1);
  });
  $('tour-exit').addEventListener('click', exitTour);

  // Desafio Diário Bíblico
  $('btn-quiz')?.addEventListener('click', () => openQuizModal(false));
  $('btn-close-quiz')?.addEventListener('click', () => hideOverlay('quiz-modal'));

  // Tema Escuro Devocional
  $('btn-theme')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  // Modo Projeção / Telão (EBD & Culto)
  $('btn-projection')?.addEventListener('click', () => {
    setProjectionMode(!document.body.classList.contains('is-projection'));
  });
  $('btn-hide-qr')?.addEventListener('click', () => {
    projectionQrHidden = true;
    const qrBox = $('projection-qr');
    if (qrBox) qrBox.hidden = true;
  });

  // Comparador "Quem Viveu Junto?"
  $('btn-open-compare')?.addEventListener('click', (e) => openCompareModal(e.currentTarget));
  $('btn-close-compare')?.addEventListener('click', () => hideOverlay('compare-modal'));
  $('compare-char-a')?.addEventListener('change', renderCompareResult);
  $('compare-char-b')?.addEventListener('change', renderCompareResult);
  $('compare-presets')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pair]');
    if (!btn) return;
    const [a, b] = btn.dataset.pair.split(',');
    populateCompareSelects();
    $('compare-char-a').value = a;
    $('compare-char-b').value = b;
    renderCompareResult();
  });

  // Autoauditoria 9/9
  $('audit-badge').addEventListener('click', openAuditModal);
  $('btn-close-audit').addEventListener('click', () => hideOverlay('audit-modal'));

  // Gerador de Card Visual PNG (WhatsApp / Stories)
  $('btn-close-card')?.addEventListener('click', () => hideOverlay('card-modal'));
  $('card-format-seg')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    cardFormat = btn.dataset.val;
    syncSegmented('card-format-seg', cardFormat);
    renderCurrentCardPreview();
  });
  $('card-ill-seg')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    cardIncludeIll = btn.dataset.val === 'both';
    syncSegmented('card-ill-seg', cardIncludeIll ? 'both' : 'map');
    renderCurrentCardPreview();
  });
  $('btn-card-download')?.addEventListener('click', () => {
    const canvas = $('share-card-preview');
    if (!canvas) return;
    const filename = `atlas-biblico-${cardFormat === 'story' ? 'story' : 'card'}.png`;
    downloadCanvasPng(canvas, filename);
    showToast('Card PNG baixado!');
  });
  $('btn-card-share')?.addEventListener('click', async () => {
    const canvas = $('share-card-preview');
    if (!canvas) return;
    try {
      const shared = await shareCanvasPng(canvas, {
        title: currentCardPayload?.title || 'Atlas Bíblico',
        text: `${currentCardPayload?.title || 'Atlas Bíblico'} — ${window.location.href}`,
        filename: `atlas-biblico-${cardFormat === 'story' ? 'story' : 'card'}.png`
      });
      if (!shared) showToast('Card PNG baixado para compartilhar!');
    } catch (err) {
      if (err?.name !== 'AbortError') showToast('Não foi possível compartilhar a imagem.');
    }
  });

  // Seletor de tradução YouVersion
  const verSel = $('bible-version-select');
  if (verSel) {
    verSel.innerHTML = BIBLE_VERSIONS.map(v =>
      `<option value="${v.id}">${escapeHtml(v.label)}</option>`
    ).join('');
    verSel.value = bibleVersionId;
    verSel.addEventListener('change', (e) => {
      bibleVersionId = e.target.value;
      try { localStorage.setItem('atlas_bible_version', bibleVersionId); } catch (_) {}
      renderAll();
    });
  }

  // Atalhos de teclado (← →, Espaço, /, Esc em camadas)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('illustration-modal').hidden) { hideOverlay('illustration-modal'); return; }
      if (!$('compare-modal').hidden) { hideOverlay('compare-modal'); return; }
      if (!$('quiz-modal').hidden) { hideOverlay('quiz-modal'); return; }
      if (!$('card-modal').hidden) { hideOverlay('card-modal'); return; }
      if (!$('audit-modal').hidden) { hideOverlay('audit-modal'); return; }
      if (!$('tours-modal').hidden) { hideOverlay('tours-modal'); return; }
      if (!$('legend-popover').hidden) { closeLegend(); return; }
      if (!$('filter-drawer').hidden) { closeDrawer(); return; }
      if (document.body.classList.contains('is-projection')) { setProjectionMode(false); return; }
      if (state.activeTour) { exitTour(); return; }
      if (state.spotlightCharId || state.selectedEventKey) {
        state.spotlightCharId = null;
        state.selectedEventKey = null;
        renderAll();
      }
      return;
    }
    const modal = activeModal();
    if (modal && e.key === 'Tab') {
      trapModalFocus(modal, e);
      return;
    }
    if (modal || !$('legend-popover').hidden) return;
    const activeElement = document.activeElement;
    if (activeElement?.matches('INPUT, SELECT, TEXTAREA, BUTTON, A, [role="button"], [role="tab"]')) return;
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

  // Responsividade ao redimensionar tela e ResizeObserver nos estágios (corrige first-load desktop)
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      mapView?.syncViewport(state.activeCamera);
      renderAll();
    }, 120);
  });

  if (typeof ResizeObserver !== 'undefined') {
    let roRaf = null;
    const ro = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => {
        roRaf = null;
        mapView?.syncViewport(state.activeCamera);
        renderAll();
      });
    });
    const tlStage = $('timeline-stage');
    const mpStage = $('map-stage');
    if (tlStage) ro.observe(tlStage);
    if (mpStage) ro.observe(mpStage);
  }
}

function init() {
  try {
    timelineView = new TimelineView($('timeline-svg'), {
      onEventClick: (ev) => selectEventByKey(ev.key, true),
      onEncounterClick: (enc) => focusEncounter(enc),
      onPlaceClick: (placeId) => togglePlaceFilter(placeId),
      onWorldEventClick: (we) => selectWorldEvent(we)
    });

    mapView = new AtlasMapView($('map-svg'), {
      onEventClick: (ev) => selectEventByKey(ev.key, false),
      onPlaceClick: (placeId) => togglePlaceFilter(placeId)
    });

    bindEvents();
    applyTheme(getPreferredTheme(), false);
    const methodologyEl = document.querySelector('[data-methodology-text]');
    if (methodologyEl) methodologyEl.textContent = getMethodologyText();
    state.dykIdx = getDailyDykIndex();
    renderDyk();
    renderProgressPanel();
    renderEraButtons();
    refreshDrawerChips();
    syncSegmented('testament-seg', state.testament);
    syncSegmented('view-seg', state.viewMode);
    syncSegmented('scale-seg', state.scaleMode);
    syncSegmented('marker-seg', state.markerStyle);
    syncSegmented('route-seg', state.routeMode);
    syncSegmented('stepper-scope', state.stepperScope);
    syncTabButtons();
    setSheetMode(state.sheetMode);
    syncCameraButtons();

    // Restaurar cena da URL se existir; caso contrário inicia em Bíblia Completa (Âncoras)
    const restored = restoreFromUrlHash();
    if (!restored && window.innerWidth <= 900) {
      setSheetMode('collapsed');
    }
    if (!restored && window.innerWidth <= 768) {
      state.viewMode = 'map';
      state.activeCamera = 'holy_land';
      $('workspace').dataset.view = state.viewMode;
      syncSegmented('view-seg', state.viewMode);
      syncCameraButtons();
    }
    mapView.setCamera(state.activeCamera, false);
    renderAll();
    requestAnimationFrame(() => {
      mapView?.syncViewport(state.activeCamera);
      renderAll();
    });
    document.fonts?.ready?.then(() => {
      mapView?.syncViewport(state.activeCamera);
      renderAll();
    });

    // Executar autoauditoria anti-regressão 9/9 após primeira renderização
    runAtlasSelfAudit();
  } catch (err) {
    console.error('Erro na inicialização do Atlas Bíblico:', err);
    recordStartupError(err);
  }
}

document.addEventListener('DOMContentLoaded', init);
initPwa();
