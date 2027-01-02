// js/app.js — Orquestrador central: estado, filtros combináveis, Anterior/Próximo, Roteiros, Scrubber, Deep-Link e Autoauditoria 9/9

import {
  PLACES, PLACE_MAP, SUBPLACES, REGIONS, EMPIRES, WORLD_EVENTS, ERAS, PRESETS, CAMERAS
} from '../data/geography.js';
import {
  CHARACTERS, CHAR_MAP, ROLES, CORPUS_LIST, ENCOUNTERS, TOURS, DID_YOU_KNOW
} from '../data/characters.js';
import { getBookGuide, getBookSlug } from '../data/book-guides.js';
import { getTerritoryLayer } from '../data/territories.js';
import { BIBLICAL_FEASTS } from '../data/feasts.js';
import { TimelineView, formatYear } from './timeline.js';
import { AtlasMapView, haversineKm } from './map.js';
import { deserializeSceneHash, serializeSceneHash } from './scene-url.js';
import { createAtlasState } from './atlas-state.js';
import { ALL_EVENTS, CO_PRESENCE, BIBLE_BOOKS, BIBLE_BOOK_MAP, getFilteredData, getStepperList, matchesCharacterFilter, searchCharacters, testamentChars } from './atlas-selectors.js';
import { createAtlasAudit } from './atlas-audit.js';
import { initPwa } from './pwa.js';
import { classifyEventContent, getMethodologyText } from './content-quality.js';
import { recordStartupError } from './diagnostics.js';
import {
  BIBLE_VERSIONS, DEFAULT_BIBLE_VERSION, parseBibleRefs, matchesChapterQuery,
  normalizeSearchText, getBookDisplayName, getBookReadUrl
} from './bible-links.js';
import { describeBrazilianDistance } from './distance-compare.js';
import {
  renderShareCardCanvas, downloadCanvasPng, shareCanvasPng,
  canNativeShareFiles, buildWhatsAppShareUrl
} from './share-card.js';
import { createQuizStore, parseQuizRoomFromHash } from './daily-quiz.js';
import { createProgressStore } from './progress.js';
import { createCompareController } from './compare-ui.js';
import { createQuizController } from './quiz-ui.js';
import { createOnboardingController } from './onboarding.js';
import { buildTourHandoutHtml, buildEventHandoutHtml, printHandoutInContainer } from './print-ebd.js';
import { renderQrSvg } from './qr-svg.js';
import { iconSvg } from './icons.js';
import {
  getIllustrationForEvent, getIllustrationForTour, getIllustrationForTourStep,
  getIllustrationForWorldEvent, formatIllustrationCredit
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
  const cls = ill.style === 'original' ? ' class="is-original-art"' : '';
  const tip = ill.style === 'original' ? 'Clique para ampliar a ilustração' : 'Clique para ampliar a gravura';
  return `
    <button type="button" class="detail-plate" data-open-ill="${escapeHtml(ill.id)}" title="${tip}">
      <div class="detail-plate-media">
        <img${cls} src="${escapeHtml(ill.file)}" alt="${alt}" style="object-position:center ${escapeHtml(ill.focalY || '30%')}" />
      </div>
      <div class="detail-plate-cap">
        <em>${escapeHtml(ill.title)}</em>
        <span>${escapeHtml(formatIllustrationCredit(ill, { short: true }))}</span>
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
    img.classList.toggle('is-original-art', ill.style === 'original');
  }
  const titleEl = $('illustration-modal-title');
  if (titleEl) titleEl.textContent = contextLabel || ill.title;
  const capEl = $('illustration-modal-caption');
  if (capEl) capEl.textContent = ill.title;
  const creditEl = $('illustration-modal-credit');
  if (creditEl) creditEl.textContent = formatIllustrationCredit(ill);
  showOverlay('illustration-modal', '#btn-close-illustration', returnFocus);
}

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem('atlas_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (_) {}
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
  if (meta) meta.setAttribute('content', isDark ? '#0C1320' : '#0F5C6E');
  if (persist) {
    try { localStorage.setItem('atlas_theme', isDark ? 'dark' : 'light'); } catch (_) {}
  }
  if (document.body.classList.contains('is-projection')) renderProjectionQr();
  if (!$('card-modal')?.hidden) renderCurrentCardPreview();
}

function getPreferredTextSize() {
  try {
    return localStorage.getItem('atlas_text_size') === 'large' ? 'large' : 'normal';
  } catch (_) {
    return 'normal';
  }
}

function applyTextSize(mode, persist = false) {
  const isLarge = mode === 'large';
  if (isLarge) document.documentElement.dataset.textSize = 'large';
  else delete document.documentElement.dataset.textSize;
  const btn = $('btn-text-size');
  if (btn) {
    btn.classList.toggle('is-active', isLarge);
    btn.setAttribute('aria-pressed', String(isLarge));
    btn.title = isLarge ? 'Voltar ao tamanho normal de letra' : 'Aumentar tamanho da letra (Modo Leitura Confortável)';
    btn.setAttribute('aria-label', isLarge ? 'Desativar letra grande' : 'Ativar letra grande');
  }
  const welcomeBtn = $('btn-welcome-text-size');
  if (welcomeBtn) {
    welcomeBtn.textContent = isLarge ? 'Letra grande ativada ✓' : 'Ativar letra grande (A+)';
    welcomeBtn.setAttribute('aria-pressed', String(isLarge));
  }
  if (persist) {
    try { localStorage.setItem('atlas_text_size', isLarge ? 'large' : 'normal'); } catch (_) {}
  }
  if (mapView) {
    requestAnimationFrame(() => {
      mapView?.syncViewport(state.activeCamera);
      renderAll();
    });
  }
}

function closeMapOptions(restoreFocus = false) {
  const pop = $('map-options-popover');
  const btn = $('btn-map-options');
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  btn?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) btn?.focus?.();
}

function toggleMapOptions() {
  const pop = $('map-options-popover');
  const btn = $('btn-map-options');
  if (!pop) return;
  const willOpen = pop.hidden;
  pop.hidden = !willOpen;
  btn?.setAttribute('aria-expanded', String(willOpen));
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
    fg: isDark ? '#F1F5F9' : '#141E2B',
    bg: isDark ? '#131D2E' : '#FFFFFF'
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

function applyComparisonToMap(res) {
  const minY = Math.min(res.spanA.start, res.spanB.start);
  const maxY = Math.max(res.spanA.end, res.spanB.end);
  const pad = Math.max(10, Math.round((maxY - minY) * 0.12));
  setTestament(res.recommendedTestament, true);
  state.selectedChars = new Set([res.charA.id, res.charB.id]);
  state.bookFilter = '';
  state.eraId = '';
  state.domainMin = Math.max(-2600, minY - pad);
  state.domainMax = Math.min(100, maxY + pad);
  state.currentYear = res.focusYear;
  state.spotlightCharId = null;
  state.selectedEventKey = null;
  if (Math.max(res.distanceKm || 0, res.maxDistanceKm || 0) > 500) state.activeCamera = 'fertile';
  closeDrawer();
  timelineView.resetZoom();
  renderEraButtons();
  refreshDrawerChips();
  mapView.setCamera(state.activeCamera, true);
  syncCameraButtons();
  renderAll();
  updateUrlHash();
}

function openComparisonCard(res) {
  if (!res) return;
  applyComparisonToMap(res);
  const ill = getIllustrationForEvent({
    charId: res.charA.id,
    title: res.charA.events?.[0]?.title || ''
  });
  const placeA = res.subplaceA?.name?.split(' (')[0] || '';
  const placeB = res.subplaceB?.name?.split(' (')[0] || '';
  const yearLabel = res.contemporaries
    ? `${res.overlapYears} ${res.overlapYears === 1 ? 'ano juntos' : 'anos juntos'} · ${formatYear(res.focusYear)}`
    : `Separação de ~${res.gapYears.toLocaleString('pt-BR')} anos`;
  currentCardPayload = {
    title: `${res.charA.short} × ${res.charB.short}`,
    charName: 'Sincronismo Bíblico',
    yearLabel,
    empire: res.empireName || '',
    placeName: [placeA, placeB].filter(Boolean).join(' × '),
    desc: res.summaryText,
    ref: res.sharedEncounters?.[0]?.ref || '',
    distanceText: res.distanceBrazil?.summary || res.maxDistanceBrazil?.summary || '',
    illustrationUrl: ill?.file || '',
    illustrationTitle: ill?.title || '',
    illustrationCredit: formatIllustrationCredit(ill, { short: true }),
    illustrationFocalY: ill?.focalY || '30%',
    illustrationStyle: ill?.style || 'engraving',
    accentColor: res.charA.color || '#0F5C6E'
  };
  const illSeg = $('card-ill-seg');
  if (illSeg) illSeg.hidden = !currentCardPayload.illustrationUrl;
  syncSegmented('card-ill-seg', cardIncludeIll ? 'both' : 'map');
  syncSegmented('card-format-seg', cardFormat);
  const shareBtn = $('btn-card-share');
  if (shareBtn) shareBtn.textContent = canNativeShareFiles() ? 'WhatsApp / Stories' : 'Compartilhar imagem';
  showOverlay('card-modal', '#btn-close-card', $('btn-open-compare') || $('btn-share'));
  requestAnimationFrame(() => renderCurrentCardPreview());
}

const compareCtrl = createCompareController({
  $,
  escapeHtml,
  showOverlay,
  hideOverlay,
  onApplyComparison: applyComparisonToMap,
  onOpenComparisonCard: openComparisonCard
});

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
const quizCtrl = createQuizController({
  $,
  escapeHtml,
  iconSvg,
  quizStore,
  progressStore,
  getIllustrationForEvent,
  onShowEventKey: (eventKey) => {
    const ev = ALL_EVENTS.find(e => e.key === eventKey);
    if (ev) {
      ensureEventVisible(ev);
      refreshDrawerChips();
      triggerPulse(ev.key);
      selectEventByKey(ev.key, true);
    }
  },
  showOverlay,
  hideOverlay,
  notifyNewBadges,
  showToast
});

const openBookFilterDrawer = () => {
  openDrawer();
  setTimeout(() => {
    const sel = $('book-filter-select');
    sel?.scrollIntoView?.({ block: 'center' });
    sel?.focus();
  }, 60);
};

const onboardingCtrl = createOnboardingController({
  getEl: $,
  showOverlay,
  hideOverlay,
  storage: safeStorage,
  startCovenantTour: () => startTour('tour_covenant_thread', 0),
  openBookFilter: openBookFilterDrawer
});

function printCurrentTourHandout() {
  if (!state.activeTour?.tour) {
    showToast('Inicie um roteiro para imprimir a folha de EBD.');
    return;
  }
  updateUrlHash();
  const { tour } = state.activeTour;
  const coverIll = getIllustrationForTour(tour.id);
  const stepIllustrations = tour.steps.map((_, i) => getIllustrationForTourStep(tour, i));
  let qrSvg = '';
  try { qrSvg = renderQrSvg(window.location.href); } catch (_) {}
  const html = buildTourHandoutHtml({
    tour,
    coverIll,
    stepIllustrations,
    subplaces: SUBPLACES,
    placeMap: PLACE_MAP,
    formatYear,
    qrSvg,
    siteUrl: window.location.href,
    escapeHtml
  });
  printHandoutInContainer($('print-handout'), html);
}

function printEventHandout(ev, ch, placeName, empire, distanceSummary, ill) {
  if (!ev) return;
  updateUrlHash();
  let qrSvg = '';
  try { qrSvg = renderQrSvg(window.location.href); } catch (_) {}
  const html = buildEventHandoutHtml({
    ev,
    ch,
    placeName,
    empire,
    distanceSummary,
    ill,
    qrSvg,
    siteUrl: window.location.href,
    escapeHtml,
    formatYear
  });
  printHandoutInContainer($('print-handout'), html);
}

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
    selectedWorldEventId: state.selectedWorldEventId,
    territoryLayer: state.territoryLayer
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
    activeTour: state.activeTour,
    showWorldContext: state.showWorldContext,
    selectedWorldEventId: state.selectedWorldEventId,
    territoryLayer: state.territoryLayer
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
      el.textContent = `▲ Ler: ${we.title} (${formatYear(we.year)})`;
      return;
    }
  }
  const ev = visibleEvents.find(e => e.key === state.selectedEventKey);
  if (ev) {
    el.textContent = `▲ Ler: ${ev.charShort}: ${ev.title} (${formatYear(ev.year)})`;
  } else {
    el.textContent = `▲ Ler explicação e destaques (${visibleEvents.length})`;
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
  if (state.territoryLayer && state.territoryLayer !== 'none') {
    const tl = getTerritoryLayer(state.territoryLayer);
    if (tl) {
      tags.push({
        label: `Territórios: ${tl.shortLabel}`,
        clear: () => {
          state.territoryLayer = 'none';
          const sel = $('territory-layer-select');
          if (sel) sel.value = 'none';
        }
      });
    }
  }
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
  if (state.bookFilter) {
    tags.push({ label: `Livro: ${getBookDisplayName(state.bookFilter)}`, clear: () => { state.bookFilter = ''; syncBookSelect(); } });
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
      updateUrlHash();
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
      const bookInfo = state.bookFilter ? BIBLE_BOOK_MAP[state.bookFilter] : null;
      const bookGuide = bookInfo ? getBookGuide(bookInfo.usfm) : null;
      const testamentLabel = bookInfo
        ? `${bookInfo.testament === 'ot' ? 'Antigo Testamento' : 'Novo Testamento'} · ${bookInfo.usfm}${bookGuide?.epistleRoute ? ` · ${bookGuide.epistleRoute.from} → ${bookGuide.epistleRoute.to}` : ''}`
        : (state.testament === 'ot' ? 'Antigo Testamento' : (state.testament === 'nt' ? 'Novo Testamento' : 'Bíblia Completa'));
      const activeEra = ERAS[state.testament].find(e => e.id === state.eraId);
      const sceneTitle = bookInfo ? bookInfo.name : (activeEra ? activeEra.label : `${formatYear(state.domainMin)} — ${formatYear(state.domainMax)}`);
      const bookMetaHtml = bookInfo && bookGuide
        ? `
          <p class="book-guide-summary">${escapeHtml(bookGuide.theme)}</p>
          ${bookGuide.sections?.length ? `
            <ul class="book-guide-sections" aria-label="Estrutura do livro">
              ${bookGuide.sections.map(sec => `<li><strong>${escapeHtml(sec.range)}</strong><span>${escapeHtml(sec.title)}</span></li>`).join('')}
            </ul>
          ` : ''}
        `
        : '';
      const bookActionsHtml = bookInfo
        ? `
          <a class="btn btn-xs btn-accent" href="${escapeHtml(getBookReadUrl(bookInfo.usfm, bibleVersionId))}" target="_blank" rel="noopener noreferrer">${iconSvg('book', 13)}<span>Ler na YouVersion ↗</span></a>
          ${(bookGuide?.videos || []).map(v => `<a class="btn btn-xs" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.label)} (BibleProject) ↗</a>`).join('')}
          <a class="btn btn-xs" href="./livros/${escapeHtml(getBookSlug(bookInfo.name))}/" target="_blank" rel="noopener">Guia EBD ↗</a>
        `
        : '';
      const activeTerr = getTerritoryLayer(state.territoryLayer);
      const terrNoteHtml = activeTerr
        ? `<p class="book-guide-summary"><strong>${escapeHtml(activeTerr.label)} (${escapeHtml(activeTerr.period)}):</strong> ${escapeHtml(activeTerr.note)}</p>`
        : '';
      const introHeroFile = state.testament === 'ot'
        ? './assets/illustrations/abraham_canaan.webp'
        : './assets/illustrations/sermon_mount.webp';
      const introHeroAlt = state.testament === 'ot'
        ? 'Abraão partindo rumo à terra de Canaã'
        : 'Sermão da Montanha na Galileia';
      const introHeroHtml = bookInfo ? '' : `
          <div class="scene-intro-hero">
            <img src="${introHeroFile}" alt="${escapeHtml(introHeroAlt)}" class="scene-intro-thumb is-original-art" width="720" height="450" decoding="async" />
          </div>`;
      const introQuickActionsHtml = bookInfo ? '' : `
            <button type="button" class="btn btn-xs btn-accent" id="btn-intro-covenant">Fio da Aliança</button>
            <button type="button" class="btn btn-xs" id="btn-intro-book">66 Livros</button>
            <button type="button" class="btn btn-xs" id="btn-intro-tour">Tour rápido</button>`;
      body.innerHTML = `
        <div class="scene-intro-card${bookInfo ? ' book-guide-card' : ''}">
          ${introHeroHtml}
          <div class="scene-intro-eyebrow">${escapeHtml(testamentLabel)}</div>
          <h3 class="scene-intro-title">${escapeHtml(sceneTitle)}</h3>
          <p class="scene-intro-meta">${escapeHtml(formatYear(state.currentYear))} · ${escapeHtml(getEmpireForYear(state.currentYear))} · ${visibleChars.length} personagens · ${visibleEvents.length} marcos</p>
          ${bookMetaHtml}
          ${terrNoteHtml}
          <div class="scene-intro-actions">
            ${bookActionsHtml}
            ${introQuickActionsHtml}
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
      $('btn-intro-covenant')?.addEventListener('click', () => startTour('tour_covenant_thread', 0));
      $('btn-intro-book')?.addEventListener('click', openBookFilterDrawer);
      $('btn-intro-tour')?.addEventListener('click', () => onboardingCtrl.startGuidedTour($('btn-intro-tour')));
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

    const evIll = (state.activeTour ? getIllustrationForTourStep(state.activeTour.tour, state.activeTour.stepIdx) : null)
      || getIllustrationForEvent(ev);
    const charSlug = ch.id.replace(/_/g, '-');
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
        <button type="button" class="btn btn-xs" id="btn-print-scene">Imprimir EBD</button>
        <button type="button" class="btn btn-xs" id="btn-toggle-spotlight">
          ${state.spotlightCharId === ch.id ? 'Remover foco de ' + escapeHtml(ch.short) : 'Destacar só ' + escapeHtml(ch.short)}
        </button>
        <button type="button" class="btn btn-xs" id="btn-filter-this-place">Filtrar ${escapeHtml(place.name)}</button>
        <a class="btn btn-xs" href="./personagens/${escapeHtml(charSlug)}/" target="_blank" rel="noopener" title="Abrir página completa e imprimível de ${escapeHtml(ch.name)}">Ficha de ${escapeHtml(ch.short)} ↗</a>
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
      ${ch.nameNote || ch.aliases?.length ? `<p class="list-item-sub" style="margin:6px 0 0;"><strong>Nomes na Bíblia:</strong> ${escapeHtml(ch.nameNote || ch.aliases.join(', '))}</p>` : ''}
    `;

    if (evIll) {
      body.querySelector('[data-open-ill]')?.addEventListener('click', (e) => {
        openIllustrationLightbox(evIll, ev.title, e.currentTarget);
      });
    }
    $('btn-open-card')?.addEventListener('click', () => openCardModal(ev, distanceSummary));
    $('btn-print-scene')?.addEventListener('click', () => printEventHandout(
      ev, ch, sp ? sp.name : place.name, getEmpireForYear(ev.year), distanceSummary, evIll
    ));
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
    ${visibleEncounters.length ? visibleEncounters.map(enc => {
      const allNames = enc.chars.map(id => CHAR_MAP[id]?.short).filter(Boolean).join(', ');
      const missingCount = Math.max(0, enc.chars.length - enc.activeCount);
      const countBadge = missingCount > 0
        ? `${enc.activeCount}/${enc.chars.length} no mapa · clique para exibir todos`
        : `${enc.chars.length} presentes`;
      return `
      <button type="button" class="list-item" data-enc-id="${escapeHtml(enc.id)}">
        <div class="list-item-top">
          <span>${escapeHtml(enc.title)}</span>
          <span>${formatYear(enc.year)}</span>
        </div>
        <div class="list-item-sub">${escapeHtml(SUBPLACES[enc.subplace]?.name || '')} · ${escapeHtml(countBadge)}</div>
        <div class="list-item-sub" style="margin-top:2px;opacity:.9;">${escapeHtml(allNames)}</div>
      </button>`;
    }).join('') : '<p class="detail-desc">Ative mais personagens ou amplie o recorte para visualizar cruzamentos históricos.</p>'}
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
  if (Number.isFinite(we.lng) && Number.isFinite(we.lat)) {
    mapView.focusCoords(we.lng, we.lat, { maxK: 4.0, minK: 1.4, animate: true });
  }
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
  if (state.testament !== 'all' && state.testament !== enc.testament) {
    setTestament('all', true);
  }
  state.spotlightCharId = null;
  state.roleFilter = '';
  state.corpusFilter = '';
  if (state.bookFilter) {
    state.bookFilter = '';
    syncBookSelect();
  }
  if (state.connectionCharId) {
    state.connectionCharId = '';
    $('connection-select').value = '';
  }
  if (state.placeFilter && state.placeFilter !== enc.place) {
    state.placeFilter = '';
  }
  if (state.regionFilter && PLACE_MAP[enc.place]?.region !== state.regionFilter) {
    state.regionFilter = '';
  }
  if (enc.year < state.domainMin || enc.year > state.domainMax) {
    const baseEra = ERAS[state.testament][0];
    state.eraId = baseEra.id;
    state.domainMin = baseEra.start;
    state.domainMax = baseEra.end;
    timelineView.resetZoom();
    renderEraButtons();
  }
  for (const cid of enc.chars) {
    state.selectedChars.add(cid);
  }
  const matchEv = ALL_EVENTS.find(e => e.charId === enc.chars[0] && e.subplace === enc.subplace && Math.abs(e.year - enc.year) <= 1)
    || ALL_EVENTS.find(e => enc.chars.includes(e.charId) && e.subplace === enc.subplace && Math.abs(e.year - enc.year) <= 1)
    || ALL_EVENTS.find(e => enc.chars.includes(e.charId) && e.place === enc.place && Math.abs(e.year - enc.year) <= 2);
  const needsTradition = (matchEv && (matchEv.source === 'tradition' || matchEv.dashed))
    || enc.chars.some(cid => ALL_EVENTS.some(e => e.charId === cid && e.subplace === enc.subplace && Math.abs(e.year - enc.year) <= 1 && (e.source === 'tradition' || e.dashed)));
  if (needsTradition && !state.includeTradition) {
    state.includeTradition = true;
    $('tradition-toggle').checked = true;
  }
  state.currentYear = enc.year;
  state.panelTab = 'details';
  state.selectedWorldEventId = null;
  if (matchEv) state.selectedEventKey = matchEv.key;
  if (window.innerWidth <= 900 && state.sheetMode === 'collapsed') {
    setSheetMode('peek');
  }
  refreshDrawerChips();
  syncTabButtons();
  renderAll();
  timelineView.centerOnYear(enc.year);
  mapView.panToSubplaceKeepZoom(enc.subplace);
  updateUrlHash();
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
  if (state.bookFilter && !ev.bookUsfms?.has(state.bookFilter)) {
    state.bookFilter = '';
    syncBookSelect();
  }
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
  if (state.placeFilter) {
    mapView.focusPlace(state.placeFilter, true);
  }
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
  if (state.bookFilter && val !== 'all' && BIBLE_BOOK_MAP[state.bookFilter]?.testament !== val) {
    state.bookFilter = '';
    syncBookSelect();
  }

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
  mapView.setCamera(state.activeCamera, false);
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
    mapView.setCamera(preset.camera, false);
    syncCameraButtons();
  }
  // Ajustar scrubber para o fim do recorte do preset para exibir todos os personagens no mapa
  const evs = ALL_EVENTS.filter(e => state.selectedChars.has(e.charId) && e.year >= state.domainMin && e.year <= state.domainMax).sort((a, b) => a.year - b.year);
  if (evs.length) state.currentYear = evs[evs.length - 1].year;
  timelineView.resetZoom();
  renderEraButtons();
  refreshDrawerChips();
  renderAll();
  updateUrlHash();
}

function clearAllFilters() {
  state.includeTradition = true;
  $('tradition-toggle').checked = true;
  state.showWorldContext = false;
  state.selectedWorldEventId = null;
  const worldToggle = $('world-context-toggle');
  if (worldToggle) worldToggle.checked = false;
  state.territoryLayer = 'none';
  const terrSelect = $('territory-layer-select');
  if (terrSelect) terrSelect.value = 'none';
  const charFilterInput = $('char-filter-input');
  if (charFilterInput) charFilterInput.value = '';
  state.roleFilter = '';
  state.corpusFilter = '';
  state.regionFilter = '';
  state.placeFilter = '';
  state.bookFilter = '';
  syncBookSelect();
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
function syncFilterViewport({ expandDomain = true, adjustCamera = false } = {}) {
  let { visibleChars, visibleEvents } = getFilteredData(state);
  if (expandDomain && visibleEvents.length === 0) {
    const baseEra = ERAS[state.testament][0];
    if (state.domainMin !== baseEra.start || state.domainMax !== baseEra.end) {
      const prevEra = state.eraId;
      const prevMin = state.domainMin;
      const prevMax = state.domainMax;
      state.eraId = baseEra.id;
      state.domainMin = baseEra.start;
      state.domainMax = baseEra.end;
      const expanded = getFilteredData(state);
      if (expanded.visibleEvents.length > 0) {
        visibleChars = expanded.visibleChars;
        visibleEvents = expanded.visibleEvents;
        timelineView.resetZoom();
        renderEraButtons();
      } else {
        state.eraId = prevEra;
        state.domainMin = prevMin;
        state.domainMax = prevMax;
      }
    }
  }
  if (visibleEvents.length > 0) {
    const minEvYear = visibleEvents[0].year;
    const maxEvYear = visibleEvents[visibleEvents.length - 1].year;
    const activeAtCurrentYear = new Set(
      visibleEvents.filter(e => e.year <= state.currentYear).map(e => e.charId)
    ).size;
    if (
      state.currentYear < minEvYear ||
      state.currentYear > state.domainMax ||
      activeAtCurrentYear < Math.ceil(visibleChars.length * 0.6)
    ) {
      state.currentYear = Math.max(state.domainMin, Math.min(state.domainMax, maxEvYear));
    }
    if (adjustCamera) {
      const coords = visibleEvents.map(e => SUBPLACES[e.subplace]).filter(Boolean);
      const curCam = CAMERAS[state.activeCamera];
      const anyOutside = curCam && coords.some(c =>
        c.lng < curCam.minLng || c.lng > curCam.maxLng || c.lat < curCam.minLat || c.lat > curCam.maxLat
      );
      if (coords.length && anyOutside) {
        const lngs = coords.map(c => c.lng);
        const lats = coords.map(c => c.lat);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        const spanLng = maxLng - minLng;
        const spanLat = Math.max(...lats) - Math.min(...lats);
        const nextCam = (spanLng > 18 || spanLat > 10)
          ? 'mediterranean'
          : (maxLng > 40 || minLng < 32.5 ? 'fertile' : 'holy_land');
        if (state.activeCamera !== nextCam) {
          state.activeCamera = nextCam;
          mapView.setCamera(nextCam, false);
          syncCameraButtons();
        }
      }
    }
  }
}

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
      state.roleFilter = '';
      state.corpusFilter = '';
      state.placeFilter = '';
      state.regionFilter = '';
      state.connectionCharId = '';
      state.spotlightCharId = null;
      state.selectedEventKey = null;
      if (state.bookFilter) {
        state.bookFilter = '';
        syncBookSelect();
      }
      const connEl = $('connection-select');
      if (connEl) connEl.value = '';

      const pool = testamentChars(state.testament);
      const isFullSpan = era.id === 'all_ot' || era.id === 'all_nt' || era.id === 'all_bible';
      if (isFullSpan) {
        const hasVisible = ALL_EVENTS.some(e =>
          state.selectedChars.has(e.charId) &&
          (state.testament === 'all' || e.testament === state.testament) &&
          e.year >= era.start && e.year <= era.end
        );
        if (state.selectedChars.size === 0 || !hasVisible) {
          state.selectedChars = new Set(PRESETS[state.testament][0].chars);
        }
      } else {
        const matchEvs = (ev) => ev.year >= era.start && ev.year <= era.end;
        let eraIds = pool
          .filter(c => c.events.some(ev => matchEvs(ev) && (state.includeTradition || (ev.source !== 'tradition' && !ev.dashed))))
          .map(c => c.id);
        if (!eraIds.length) {
          eraIds = pool.filter(c => c.events.some(matchEvs)).map(c => c.id);
        }
        if (eraIds.length) state.selectedChars = new Set(eraIds);
      }

      timelineView.resetZoom();
      renderEraButtons();
      refreshDrawerChips();
      syncFilterViewport({ expandDomain: false, adjustCamera: true });
      renderAll();
      updateUrlHash();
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
  const charQuery = normalizeSearchText($('char-filter-input')?.value || '');
  charWrap.innerHTML = '';
  for (const ch of testamentChars(state.testament)) {
    if (charQuery && !matchesCharacterFilter(ch, charQuery)) {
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
      else {
        state.selectedChars.add(ch.id);
        if (state.routeMode === 'trail' && ch.events?.length) {
          const firstEv = ch.events[0];
          if (firstEv.year > state.currentYear) {
            state.currentYear = Math.min(state.domainMax, firstEv.year);
          }
        }
      }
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
        testamentChars(state.testament).filter(c => c.role === state.roleFilter).forEach(c => state.selectedChars.add(c.id));
        syncFilterViewport({ expandDomain: true, adjustCamera: true });
      }
      refreshDrawerChips();
      renderAll();
      updateUrlHash();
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
        syncFilterViewport({ expandDomain: true, adjustCamera: true });
      }
      refreshDrawerChips();
      renderAll();
      updateUrlHash();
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
      if (state.regionFilter) {
        const pool = testamentChars(state.testament);
        const currentInRegion = pool.filter(c =>
          state.selectedChars.has(c.id) &&
          c.events.some(ev => PLACE_MAP[ev.place]?.region === state.regionFilter)
        );
        if (currentInRegion.length < 2) {
          pool.filter(c => c.events.some(ev => PLACE_MAP[ev.place]?.region === state.regionFilter))
            .forEach(c => state.selectedChars.add(c.id));
        }
        syncFilterViewport({ expandDomain: true, adjustCamera: true });
      }
      refreshDrawerChips();
      renderAll();
      updateUrlHash();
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

function syncBookSelect() {
  const sel = $('book-filter-select');
  if (sel && sel.value !== (state.bookFilter || '')) sel.value = state.bookFilter || '';
  const readLink = $('book-read-link');
  if (readLink) {
    if (state.bookFilter) {
      readLink.href = getBookReadUrl(state.bookFilter, bibleVersionId);
      readLink.hidden = false;
    } else {
      readLink.hidden = true;
    }
  }
}

function populateBookSelect() {
  const sel = $('book-filter-select');
  if (!sel) return;
  const otBooks = BIBLE_BOOKS.filter(b => b.testament === 'ot');
  const ntBooks = BIBLE_BOOKS.filter(b => b.testament === 'nt');
  const renderOpts = (list) => list.map(b =>
    `<option value="${escapeHtml(b.usfm)}">${escapeHtml(b.name)} (${b.count})</option>`
  ).join('');
  sel.innerHTML = `<option value="">Todos os livros (sem filtro)</option>`
    + `<optgroup label="Antigo Testamento">${renderOpts(otBooks)}</optgroup>`
    + `<optgroup label="Novo Testamento">${renderOpts(ntBooks)}</optgroup>`;
  syncBookSelect();
}

function applyBookFilter(usfm) {
  const clean = String(usfm || '').trim().toUpperCase();
  const book = clean ? BIBLE_BOOK_MAP[clean] : null;
  if (!book) {
    state.bookFilter = '';
    syncBookSelect();
    renderAll();
    updateUrlHash();
    return;
  }
  state.bookFilter = book.usfm;
  if (state.testament !== 'all' && state.testament !== book.testament) {
    state.testament = book.testament;
    syncSegmented('testament-seg', state.testament);
  }
  state.roleFilter = '';
  state.corpusFilter = '';
  state.placeFilter = '';
  state.regionFilter = '';
  state.connectionCharId = '';
  state.spotlightCharId = null;
  state.selectedEventKey = null;
  state.selectedChars = new Set(book.charIds);
  if (state.domainMin > book.minYear || state.domainMax < book.maxYear) {
    const baseEra = ERAS[state.testament][0];
    state.eraId = baseEra.id;
    state.domainMin = Math.min(baseEra.start, book.minYear);
    state.domainMax = Math.max(baseEra.end, book.maxYear);
    timelineView.resetZoom();
    renderEraButtons();
  }
  state.currentYear = Math.max(state.domainMin, Math.min(state.domainMax, book.maxYear));
  const bookEvs = ALL_EVENTS.filter(e => e.bookUsfms?.has(book.usfm) && SUBPLACES[e.subplace]);
  if (bookEvs.length) {
    const lngs = bookEvs.map(e => SUBPLACES[e.subplace].lng);
    const lats = bookEvs.map(e => SUBPLACES[e.subplace].lat);
    const spanLng = Math.max(...lngs) - Math.min(...lngs);
    const spanLat = Math.max(...lats) - Math.min(...lats);
    if (spanLng > 18 || spanLat > 10) state.activeCamera = 'mediterranean';
    else if (Math.max(...lngs) > 40 || Math.min(...lngs) < 32.5) state.activeCamera = 'fertile';
    else state.activeCamera = 'holy_land';
  }
  closeDrawer();
  syncBookSelect();
  refreshDrawerChips();
  mapView.setCamera(state.activeCamera, true);
  syncCameraButtons();
  renderAll();
  updateUrlHash();
}

function handleOmnibox(raw) {
  const q = normalizeSearchText(raw);
  const box = $('omnibox-results');
  if (q.length < 2) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  const charHits = searchCharacters(CHARACTERS, q, 5);
  const bookHits = BIBLE_BOOKS.filter(b => normalizeSearchText(b.name).includes(q)).slice(0, 4);
  const placeHits = PLACES.filter(p => normalizeSearchText(p.name).includes(q) || normalizeSearchText(p.label).includes(q)).slice(0, 4);
  const evHits = ALL_EVENTS.filter(e =>
    normalizeSearchText(e.title).includes(q) ||
    normalizeSearchText(e.ref).includes(q) ||
    matchesChapterQuery(e.ref, raw) ||
    (e.books && e.books.some(b => normalizeSearchText(b).includes(q)))
  ).slice(0, 6);

  if (!charHits.length && !bookHits.length && !placeHits.length && !evHits.length) {
    box.hidden = false;
    box.innerHTML = '<div class="omni-group">Nenhum resultado encontrado</div>';
    return;
  }

  let html = '';
  if (charHits.length) {
    html += '<div class="omni-group">Personagens</div>';
    html += charHits.map(c => {
      const nameNorm = normalizeSearchText(c.name);
      const matchedAlias = !nameNorm.includes(q)
        ? (c.aliases || []).find(a => normalizeSearchText(a).includes(q))
        : null;
      const rightLabel = `${matchedAlias ? `também ${matchedAlias} · ` : ''}${c.testament === 'ot' ? 'AT' : 'NT'}`;
      return `<button type="button" class="omni-item" data-omni-char="${c.id}"><strong>${escapeHtml(c.name)}</strong><span>${escapeHtml(rightLabel)}</span></button>`;
    }).join('');
  }
  if (bookHits.length) {
    html += '<div class="omni-group">Livros da Bíblia</div>';
    html += bookHits.map(b => `<button type="button" class="omni-item" data-omni-book="${escapeHtml(b.usfm)}"><strong>${escapeHtml(b.name)}</strong><span>${b.count} marcos</span></button>`).join('');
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

  box.querySelectorAll('[data-omni-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyBookFilter(btn.dataset.omniBook);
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
      mapView.focusPlace(p.id, true);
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
  if (state.activeTour) {
    state.activeTour = null;
    $('tour-bar').hidden = true;
  }
  if (state.viewMode === 'timeline') setViewMode('split');
  state.bookFilter = '';
  syncBookSelect();
  state.selectedWorldEventId = null;
  state.spotlightCharId = null;
  setTestament(item.testament, true);
  state.selectedChars = new Set(item.chars);
  state.currentYear = item.year;
  state.activeCamera = item.camera;
  const ev = ALL_EVENTS.find(e => e.charId === item.selectChar && e.year === item.selectYear && (!item.selectTitle || e.title === item.selectTitle))
    || ALL_EVENTS.find(e => e.charId === item.selectChar && e.year === item.selectYear);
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
      || (!step.subplace ? ALL_EVENTS.find(e => e.charId === step.char && e.year === step.year) : null);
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
  mapView.setCamera(snap.activeCamera, false);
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
  const rawParams = new URLSearchParams(String(window.location.hash || '').replace(/^#/, ''));
  const quizRoom = parseQuizRoomFromHash(window.location.hash);
  const sceneKeys = ['t', 'v', 'scale', 's', 'y', 'min', 'max', 'era', 'c', 'trad', 'route', 'marker', 'camera', 'cam', 'e', 'p', 'place', 'book', 'role', 'corpus', 'region', 'conn', 'focus', 'world', 'terr', 'tour', 'tourStep'];
  const hasSceneParams = sceneKeys.some(k => rawParams.has(k));
  if (quizRoom && !hasSceneParams) return { restored: false, initialFocus: null, quizRoom };
  const hasExplicitCamera = rawParams.has('camera');
  const hasExplicitChars = rawParams.has('c');
  const hasExplicitYear = rawParams.has('y');
  const scene = deserializeSceneHash(window.location.hash);
  if (!scene) return { restored: false, initialFocus: null, quizRoom };

  const tour = scene.tour;
  delete scene.tour;
  Object.assign(state, scene);
  let initialFocus = null;

  if (!tour && state.selectedEventKey) {
    const ev = ALL_EVENTS.find(e => e.key === state.selectedEventKey);
    if (ev) {
      if (!hasExplicitChars) ensureEventVisible(ev);
      if (!hasExplicitYear) state.currentYear = ev.year;
      if (!hasExplicitCamera && SUBPLACES[ev.subplace]) {
        const sp = SUBPLACES[ev.subplace];
        initialFocus = { type: 'coords', lng: sp.lng, lat: sp.lat, maxK: 6.0, minK: 1.8 };
      }
    }
  } else if (!tour && state.bookFilter && BIBLE_BOOK_MAP[state.bookFilter] && !hasExplicitChars) {
    const book = BIBLE_BOOK_MAP[state.bookFilter];
    state.selectedChars = new Set(book.charIds);
    if (!hasExplicitYear) state.currentYear = Math.max(state.domainMin, Math.min(state.domainMax, book.maxYear));
  } else if (!tour && state.placeFilter) {
    if (!hasExplicitChars) {
      const present = getFilteredData(state).visibleEvents;
      if (!present.length) {
        const placeChars = ALL_EVENTS.filter(e => e.place === state.placeFilter).map(e => e.charId);
        placeChars.forEach(cid => state.selectedChars.add(cid));
      }
      if (!hasExplicitYear) {
        const evsHere = ALL_EVENTS.filter(e => e.place === state.placeFilter && state.selectedChars.has(e.charId));
        if (evsHere.length && evsHere.every(e => e.year > state.currentYear)) {
          state.currentYear = Math.max(...evsHere.map(e => e.year));
        }
      }
    }
    if (!hasExplicitCamera) {
      initialFocus = { type: 'place', placeId: state.placeFilter };
    }
  }

  $('workspace').dataset.view = state.viewMode;
  $('tradition-toggle').checked = state.includeTradition;
  if ($('world-context-toggle')) $('world-context-toggle').checked = Boolean(state.showWorldContext);
  if ($('territory-layer-select')) $('territory-layer-select').value = state.territoryLayer || 'none';
  syncSegmented('testament-seg', state.testament);
  syncSegmented('view-seg', state.viewMode);
  syncSegmented('scale-seg', state.scaleMode);
  syncSegmented('marker-seg', state.markerStyle);
  syncSegmented('route-seg', state.routeMode);
  syncSegmented('stepper-scope', state.stepperScope);
  syncTabButtons();
  renderEraButtons();
  refreshDrawerChips();
  syncBookSelect();
  syncCameraButtons();
  setSheetMode(state.sheetMode);

  if (tour) startTour(tour.id, tour.step);
  return { restored: true, initialFocus };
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

function renderFeastsModal(filter = 'all') {
  const list = $('feasts-list');
  if (!list) return;
  syncSegmented('feasts-filter-seg', filter);
  const items = BIBLICAL_FEASTS.filter((f) => {
    if (filter === 'spring') return f.season === 'spring';
    if (filter === 'autumn') return f.season === 'autumn';
    if (filter === 'pilgrimage') return f.pilgrimage;
    return true;
  });
  list.innerHTML = items.map((f) => {
    const otUrl = parseBibleRefs(f.otRef, bibleVersionId)[0]?.url || '';
    const ntUrl = parseBibleRefs(f.ntRef, bibleVersionId)[0]?.url || '';
    const badgeHtml = f.pilgrimage
      ? '<span class="feast-badge">Peregrinação · Jerusalém</span>'
      : `<span class="feast-badge" style="opacity:0.78;">${f.season === 'spring' ? 'Primavera' : 'Outono'}</span>`;
    return `
      <article class="feast-card" data-feast-id="${escapeHtml(f.id)}">
        <div class="feast-head">
          <strong>${escapeHtml(f.name)}<span class="feast-hebrew">${escapeHtml(f.hebrew)}</span></strong>
          ${badgeHtml}
        </div>
        <div class="feast-meta">${escapeHtml(f.hebrewDate)} · ${escapeHtml(f.approxSeason)}</div>
        <p><strong>Antigo Testamento:</strong> ${escapeHtml(f.otMeaning)} <em>(${escapeHtml(f.otRef)})</em></p>
        <p><strong>Conexão com Cristo / NT:</strong> ${escapeHtml(f.ntConnection)} <em>(${escapeHtml(f.ntRef)})</em></p>
        <div class="feast-actions">
          <button type="button" class="btn btn-xs btn-accent" data-feast-jump="${escapeHtml(f.id)}">Ver no mapa →</button>
          ${otUrl ? `<a class="btn btn-xs" href="${escapeHtml(otUrl)}" target="_blank" rel="noopener noreferrer">AT (YouVersion) ↗</a>` : ''}
          ${ntUrl ? `<a class="btn btn-xs" href="${escapeHtml(ntUrl)}" target="_blank" rel="noopener noreferrer">NT (YouVersion) ↗</a>` : ''}
        </div>
      </article>
    `;
  }).join('');

  list.querySelectorAll('[data-feast-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const feast = BIBLICAL_FEASTS.find(item => item.id === btn.dataset.feastJump);
      if (!feast?.jump) return;
      const ev = ALL_EVENTS.find(e =>
        e.charId === feast.jump.charId &&
        e.year === feast.jump.year &&
        (!feast.jump.titleMatch || e.title.toLowerCase().includes(feast.jump.titleMatch.toLowerCase()))
      ) || ALL_EVENTS.find(e => e.charId === feast.jump.charId && e.year === feast.jump.year);
      if (!ev) return;
      hideOverlay('feasts-modal', false);
      closeDrawer();
      ensureEventVisible(ev);
      refreshDrawerChips();
      state.panelTab = 'details';
      syncTabButtons();
      selectEventByKey(ev.key, true);
    });
  });
}

function openFeastsModal(returnFocus = document.activeElement) {
  renderFeastsModal('all');
  showOverlay('feasts-modal', '#btn-close-feasts', returnFocus);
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
      illustrationCredit: formatIllustrationCredit(ill, { short: true }),
      illustrationFocalY: ill?.focalY || '30%',
      illustrationStyle: ill?.style || 'engraving',
      accentColor: ch ? ch.color : '#0F5C6E'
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
      illustrationCredit: formatIllustrationCredit(ill, { short: true }),
      illustrationFocalY: ill?.focalY || '30%',
      illustrationStyle: ill?.style || 'engraving',
      accentColor: '#0F5C6E'
    };
  } else {
    const worldEv = state.selectedWorldEventId ? WORLD_EVENTS.find(w => w.id === state.selectedWorldEventId) : null;
    const ill = worldEv ? getIllustrationForWorldEvent(worldEv.id) : null;
    currentCardPayload = {
      title: worldEv ? worldEv.title : 'Atlas Cronológico & Geográfico da Bíblia',
      charName: worldEv ? 'Contexto Histórico Mundial' : '90 personagens · 20 roteiros',
      yearLabel: worldEv ? `${worldEv.approx ? 'c. ' : ''}${formatYear(worldEv.year)}` : formatYear(state.currentYear),
      empire: getEmpireForYear(worldEv ? worldEv.year : state.currentYear),
      placeName: worldEv ? worldEv.region : (CAMERAS[state.activeCamera]?.label || 'Mapa Bíblico'),
      desc: worldEv ? worldEv.desc : 'Explore a história bíblica sincronizando linha do tempo e mapa em tempo real.',
      ref: '',
      distanceText: '',
      illustrationUrl: ill?.file || '',
      illustrationTitle: ill?.title || '',
      illustrationCredit: formatIllustrationCredit(ill, { short: true }),
      illustrationFocalY: ill?.focalY || '30%',
      illustrationStyle: ill?.style || 'engraving',
      accentColor: '#0F5C6E'
    };
  }
  const illSeg = $('card-ill-seg');
  if (illSeg) illSeg.hidden = !currentCardPayload.illustrationUrl;
  syncSegmented('card-ill-seg', cardIncludeIll ? 'both' : 'map');
  syncSegmented('card-format-seg', cardFormat);
  const shareBtn = $('btn-card-share');
  if (shareBtn) shareBtn.textContent = canNativeShareFiles() ? 'WhatsApp / Stories' : 'Compartilhar imagem';
  showOverlay('card-modal', '#btn-close-card', $('btn-open-card') || $('btn-share'));
  renderCurrentCardPreview();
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
  $('territory-layer-select')?.addEventListener('change', (e) => {
    state.territoryLayer = e.target.value || 'none';
    if (state.territoryLayer !== 'none' && ['panoramic', 'mediterranean', 'fertile'].includes(state.activeCamera)) {
      state.activeCamera = 'holy_land';
      mapView.setCamera('holy_land', true);
      syncCameraButtons();
    }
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
      syncFilterViewport({ expandDomain: true, adjustCamera: true });
      refreshDrawerChips();
    }
    renderAll();
    updateUrlHash();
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
  $('dyk-card')?.addEventListener('click', () => {
    applyDyk();
    const ev = state.selectedEventKey ? ALL_EVENTS.find(e => e.key === state.selectedEventKey) : null;
    requestAnimationFrame(() => openCardModal(ev || null));
  });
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
        ? `<div class="tour-thumb-wrap"><img class="tour-thumb${ill.style === 'original' ? ' is-original-art' : ''}" src="${escapeHtml(ill.file)}" alt="" loading="lazy" decoding="async" style="object-position:center ${escapeHtml(ill.focalY || '30%')}" /></div>`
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
  $('btn-tour-card')?.addEventListener('click', () => openCardModal(null));
  $('btn-tour-print')?.addEventListener('click', printCurrentTourHandout);
  $('tour-exit').addEventListener('click', exitTour);

  // Desafio Diário Bíblico
  $('btn-quiz')?.addEventListener('click', () => quizCtrl.open(false));
  $('btn-close-quiz')?.addEventListener('click', () => hideOverlay('quiz-modal'));

  // Tema Escuro Devocional
  $('btn-theme')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  // Modo Leitura Confortável / Letra Grande (A+)
  const toggleTextSize = () => {
    const next = document.documentElement.dataset.textSize === 'large' ? 'normal' : 'large';
    applyTextSize(next, true);
  };
  $('btn-text-size')?.addEventListener('click', toggleTextSize);
  $('btn-welcome-text-size')?.addEventListener('click', toggleTextSize);

  // Menu recolhível de Opções do Mapa e Linha do Tempo
  $('btn-map-options')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMapOptions();
  });
  document.addEventListener('click', (e) => {
    const pop = $('map-options-popover');
    if (!pop || pop.hidden) return;
    if (e.target.closest?.('#map-options-popover') || e.target.closest?.('#btn-map-options')) return;
    closeMapOptions(false);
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
  $('btn-open-compare')?.addEventListener('click', (e) => compareCtrl.open(e.currentTarget));
  $('btn-close-compare')?.addEventListener('click', () => hideOverlay('compare-modal'));
  $('btn-open-feasts')?.addEventListener('click', (e) => openFeastsModal(e.currentTarget));
  $('btn-open-feasts-legend')?.addEventListener('click', (e) => {
    closeLegend();
    openFeastsModal(e.currentTarget);
  });
  $('btn-start-onboarding-tour')?.addEventListener('click', () => {
    hideOverlay('legend-popover', false);
    onboardingCtrl.startGuidedTour($('btn-legend'));
  });
  $('btn-reopen-welcome')?.addEventListener('click', () => {
    hideOverlay('legend-popover', false);
    onboardingCtrl.openWelcome($('btn-legend'));
  });
  onboardingCtrl.bind();
  $('btn-close-feasts')?.addEventListener('click', () => hideOverlay('feasts-modal'));
  $('feasts-modal')?.addEventListener('click', (e) => {
    if (e.target === $('feasts-modal')) hideOverlay('feasts-modal');
  });
  $('feasts-filter-seg')?.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => renderFeastsModal(btn.dataset.val || 'all'));
  });
  $('compare-char-a')?.addEventListener('change', () => compareCtrl.renderResult());
  $('compare-char-b')?.addEventListener('change', () => compareCtrl.renderResult());
  $('compare-presets')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pair]');
    if (!btn) return;
    const [a, b] = btn.dataset.pair.split(',');
    compareCtrl.applyPair(a, b);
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
  $('btn-card-whatsapp')?.addEventListener('click', () => {
    updateUrlHash();
    const title = currentCardPayload?.title || 'Atlas Bíblico';
    const text = currentCardPayload?.ref
      ? `${title} (${currentCardPayload.ref}) — Atlas Bíblico`
      : `${title} — Atlas Bíblico`;
    const waUrl = buildWhatsAppShareUrl(text, window.location.href);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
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
      syncBookSelect();
      renderAll();
    });
  }

  populateBookSelect();
  $('book-filter-select')?.addEventListener('change', (e) => applyBookFilter(e.target.value));

  // Atalhos de teclado (← →, Espaço, /, Esc em camadas)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (onboardingCtrl.isTourOpen()) { onboardingCtrl.endGuidedTour(true, true); return; }
      if (onboardingCtrl.isWelcomeOpen()) { onboardingCtrl.closeWelcome(true, true); return; }
      if (!$('illustration-modal').hidden) { hideOverlay('illustration-modal'); return; }
      if (!$('compare-modal').hidden) { hideOverlay('compare-modal'); return; }
      if (!$('feasts-modal').hidden) { hideOverlay('feasts-modal'); return; }
      if (!$('quiz-modal').hidden) { hideOverlay('quiz-modal'); return; }
      if (!$('card-modal').hidden) { hideOverlay('card-modal'); return; }
      if (!$('audit-modal').hidden) { hideOverlay('audit-modal'); return; }
      if (!$('tours-modal').hidden) { hideOverlay('tours-modal'); return; }
      if ($('map-options-popover') && !$('map-options-popover').hidden) { closeMapOptions(true); return; }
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
    applyTextSize(getPreferredTextSize(), false);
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
    const { restored, initialFocus, quizRoom } = restoreFromUrlHash();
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
    if (initialFocus?.type === 'coords') {
      mapView.focusCoords(initialFocus.lng, initialFocus.lat, { maxK: initialFocus.maxK, minK: initialFocus.minK, animate: false });
    } else if (initialFocus?.type === 'place') {
      mapView.focusPlace(initialFocus.placeId, false);
    } else {
      mapView.setCamera(state.activeCamera, false);
    }
    renderAll();
    if (quizRoom) {
      quizCtrl.openThemeRoom(quizRoom.themeId, quizRoom.dateKey);
    }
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

    // Boas-vindas editorial apenas na 1ª visita (nunca em deep-links ou salas de quiz)
    onboardingCtrl.maybeAutoOpen({
      hasRestoredScene: restored,
      hasQuizRoom: Boolean(quizRoom),
      hash: window.location.hash,
      search: window.location.search
    });
  } catch (err) {
    console.error('Erro na inicialização do Atlas Bíblico:', err);
    recordStartupError(err);
  }
}

document.addEventListener('DOMContentLoaded', init);
initPwa();
