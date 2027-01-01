// js/map.js — Mapa Vetorial Editorial em SVG com projeção em pixels reais (#map-geo vs #map-overlay), curvas Bézier (Q) com halo/setas, marcadores Ícones/Iniciais/Pontos e pinch-to-zoom

import {
  PLACE_MAP, SUBPLACES, SEA_LABELS, CAMERAS, WORLD_EVENTS
} from '../data/geography.js';
import { getTerritoryLayer } from '../data/territories.js';
import {
  WORLD_LAND, WORLD_LAKES, WORLD_RIVERS,
  TERRAIN_FERTILE, TERRAIN_DESERT, TERRAIN_MOUNTAINS, MOUNTAIN_RIDGES,
  ANCIENT_ROADS, HISTORICAL_REGIONS, CAPITAL_SUBPLACES
} from '../data/world-map.js';
import { ROLE_ICONS } from '../data/characters.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  if (parent) parent.appendChild(node);
  return node;
}

function bindKeyboardButton(node, label, activate) {
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  node.setAttribute('aria-label', label);
  node.setAttribute('aria-keyshortcuts', 'Enter Space');
  node.addEventListener('click', activate);
  node.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    activate(event);
  });
}

// Distância geodésica em km (Haversine)
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Projeção equiretangular corrigida pela latitude média do Mediterrâneo (~35°N)
const WORLD_MIN_LNG = 8;
const WORLD_MAX_LNG = 52;
const WORLD_MIN_LAT = 25;
const WORLD_MAX_LAT = 45.5;
const COS_MID_LAT = Math.cos((35 * Math.PI) / 180);
const WORLD_W = 1000;
const WORLD_H = Math.round(WORLD_W * ((WORLD_MAX_LAT - WORLD_MIN_LAT) / ((WORLD_MAX_LNG - WORLD_MIN_LNG) * COS_MID_LAT)));
export const MAX_MAP_ZOOM = 240;

export function lonLatToWorld(lng, lat) {
  const wx = ((lng - WORLD_MIN_LNG) / (WORLD_MAX_LNG - WORLD_MIN_LNG)) * WORLD_W;
  const wy = ((WORLD_MAX_LAT - lat) / (WORLD_MAX_LAT - WORLD_MIN_LAT)) * WORLD_H;
  return [wx, wy];
}

// Limites estendidos do mapa real (correspondem ao BBOX de data/world-map.js)
const EXT_MIN_LNG = -24;
const EXT_MAX_LNG = 82;
const EXT_MIN_LAT = -18;
const EXT_MAX_LAT = 72;
const [EXT_X0, EXT_Y0] = lonLatToWorld(EXT_MIN_LNG, EXT_MAX_LAT);
const [EXT_X1, EXT_Y1] = lonLatToWorld(EXT_MAX_LNG, EXT_MIN_LAT);

// Curva Bézier quadrática (Q) calculada em pixels de tela com leque anti-sobreposição
export function buildCurvedPath(x1, y1, x2, y2, curveSign = 1, slotIndex = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return { d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, midX: (x1 + x2) / 2, midY: (y1 + y2) / 2, angle: 0 };

  const nx = -dy / dist;
  const ny = dx / dist;
  const baseBend = Math.min(56, Math.max(14, dist * 0.18));
  const bend = (baseBend + slotIndex * 10) * curveSign;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;

  // Ponto médio da Bézier quadrática (t = 0.5) e tangente para seta direcional
  const t = 0.55;
  const omt = 1 - t;
  const midX = omt * omt * x1 + 2 * omt * t * cx + t * t * x2;
  const midY = omt * omt * y1 + 2 * omt * t * cy + t * t * y2;
  const tx = 2 * omt * (cx - x1) + 2 * t * (x2 - cx);
  const ty = 2 * omt * (cy - y1) + 2 * t * (y2 - cy);
  const angle = Math.atan2(ty, tx) * (180 / Math.PI);

  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    cx, cy, midX, midY, angle
  };
}

export class AtlasMapView {
  constructor(svgEl, callbacks) {
    this.svg = svgEl;
    this.cb = callbacks;
    this.tx = 0;
    this.ty = 0;
    this.k = 1;
    this.animFrame = null;
    this.animTimer = null;
    this.lastRenderArgs = null;
    this.geoBuilt = false;
    this.gGeo = null;
    this.gTerritories = null;
    this._flatRingToD = null;
    this._lastTerritoryLayerId = 'none';
    this.gOverlay = null;
    this.expandedClusterKey = null;
    this.hasUserInteracted = false;
    this.lastCameraId = 'panoramic';
    this._lastViewport = { width: 0, height: 0 };
    this.pendingFocus = null;
    this.customInitialFocus = null;
    this.lastFocusedPlaceId = null;

    // Estado de pan / pinch-to-zoom
    this.pointers = new Map();
    this.dragAnchor = null;
    this.pinchStart = null;

    this._initLayers();
    this._bindInteractions();
  }

  _initLayers() {
    this.svg.innerHTML = '';
    const defs = el('defs', {}, this.svg);
    const seaGrad = el('linearGradient', { id: 'atlas-sea-grad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
    el('stop', { offset: '0%', style: 'stop-color: var(--map-sea-1)' }, seaGrad);
    el('stop', { offset: '100%', style: 'stop-color: var(--map-sea-2)' }, seaGrad);

    const vignette = el('radialGradient', { id: 'atlas-vignette', cx: '50%', cy: '50%', r: '72%' }, defs);
    el('stop', { offset: '62%', 'stop-color': '#0C1320', 'stop-opacity': '0' }, vignette);
    el('stop', { offset: '100%', 'stop-color': '#0C1320', 'stop-opacity': '0.11' }, vignette);

    const shadow = el('filter', { id: 'marker-shadow', x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    el('feDropShadow', { dx: '0', dy: '1.4', stdDeviation: '1.6', 'flood-color': '#07121E', 'flood-opacity': '0.26' }, shadow);

    const terrainBlur = el('filter', { id: 'terrain-blur', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    el('feGaussianBlur', { stdDeviation: '6.0' }, terrainBlur);

    el('rect', { x: 0, y: 0, width: '100%', height: '100%', fill: 'url(#atlas-sea-grad)' }, this.svg);

    // CAMADA 1: #map-geo — recebe translate(tx,ty) scale(k) com non-scaling-stroke
    this.gGeo = el('g', { id: 'map-geo' }, this.svg);
    this._buildGeoBase();

    // CAMADA 2: #map-overlay — SEM scale! Todos os pontos são projetados em pixels CSS reais
    this.gOverlay = el('g', { id: 'map-overlay' }, this.svg);

    // Vinheta cartográfica sutil nas bordas da prancha
    el('rect', { x: 0, y: 0, width: '100%', height: '100%', fill: 'url(#atlas-vignette)', 'pointer-events': 'none' }, this.svg);
  }

  _buildGeoBase() {
    const g = this.gGeo;
    const flatRingToD = (ring) => {
      if (!ring || ring.length < 6) return '';
      let d = '';
      for (let i = 0; i < ring.length; i += 2) {
        const [x, y] = lonLatToWorld(ring[i], ring[i + 1]);
        d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d + 'Z';
    };
    const flatLineToD = (line) => {
      if (!line || line.length < 4) return '';
      let d = '';
      for (let i = 0; i < line.length; i += 2) {
        const [x, y] = lonLatToWorld(line[i], line[i + 1]);
        d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d;
    };

    let landPathD = '';
    for (const poly of WORLD_LAND) {
      for (const ring of poly) {
        landPathD += flatRingToD(ring);
      }
    }

    // ClipPath dentro de #map-geo para escalar junto com os continentes
    const geoDefs = el('defs', {}, g);
    const landClip = el('clipPath', { id: 'map-land-clip' }, geoDefs);
    el('path', { d: landPathD, 'clip-rule': 'evenodd' }, landClip);

    // Grade geográfica sutil (5°) cobrindo todo o recorte estendido
    const gGrid = el('g', { class: 'map-grid' }, g);
    for (let lng = -20; lng <= 80; lng += 5) {
      const [x1, y1] = lonLatToWorld(lng, EXT_MIN_LAT);
      const [x2, y2] = lonLatToWorld(lng, EXT_MAX_LAT);
      el('line', { x1, y1, x2, y2, stroke: 'var(--map-grid)', 'stroke-width': 0.6, 'stroke-opacity': 0.24, 'vector-effect': 'non-scaling-stroke' }, gGrid);
    }
    for (let lat = -15; lat <= 70; lat += 5) {
      const [x1, y1] = lonLatToWorld(EXT_MIN_LNG, lat);
      const [x2, y2] = lonLatToWorld(EXT_MAX_LNG, lat);
      el('line', { x1, y1, x2, y2, stroke: 'var(--map-grid)', 'stroke-width': 0.6, 'stroke-opacity': 0.24, 'vector-effect': 'non-scaling-stroke' }, gGrid);
    }

    // Batimetria costeira em 3 faixas translúcidas (Natural Earth 1:10m)
    const gHalo = el('g', { class: 'map-coast-halo' }, g);
    for (const [sw, op] of [[15, 0.14], [7.5, 0.24], [3, 0.48]]) {
      el('path', {
        d: landPathD, fill: 'none',
        stroke: 'var(--map-coast-halo)', 'stroke-width': sw, 'stroke-opacity': op,
        'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke'
      }, gHalo);
    }

    // Massas de terra e ilhas reais (Natural Earth 1:10m)
    const gLand = el('g', { class: 'map-land' }, g);
    el('path', {
      d: landPathD, fill: 'var(--map-land)', 'fill-rule': 'evenodd', stroke: 'none'
    }, gLand);

    // Relevo físico e biomas recortados exatamente pela costa real
    const gTerrain = el('g', { class: 'map-terrain', 'clip-path': 'url(#map-land-clip)' }, g);
    for (const ring of TERRAIN_DESERT) {
      el('path', { d: flatRingToD(ring), fill: 'var(--map-desert)', 'fill-opacity': 0.62, filter: 'url(#terrain-blur)' }, gTerrain);
    }
    for (const ring of TERRAIN_FERTILE) {
      el('path', { d: flatRingToD(ring), fill: 'var(--map-fertile)', 'fill-opacity': 0.52, filter: 'url(#terrain-blur)' }, gTerrain);
    }
    for (const ring of TERRAIN_MOUNTAINS) {
      el('path', { d: flatRingToD(ring), fill: 'var(--map-mountain)', 'fill-opacity': 0.56, filter: 'url(#terrain-blur)' }, gTerrain);
    }
    for (const ridge of MOUNTAIN_RIDGES) {
      el('path', {
        d: flatLineToD(ridge), fill: 'none',
        stroke: 'var(--map-ridge)', 'stroke-width': 1.15, 'stroke-opacity': 0.42,
        'stroke-dasharray': '4 3', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke'
      }, gTerrain);
    }

    // Linha de costa nítida desenhada por cima do relevo
    el('path', {
      d: landPathD, fill: 'none',
      stroke: 'var(--map-land-stroke)', 'stroke-width': 1.0, 'stroke-linejoin': 'round',
      'vector-effect': 'non-scaling-stroke'
    }, gLand);

    // Camada opcional de territórios bíblicos (recortada pela costa real, abaixo de estradas/rios/lagos)
    this._flatRingToD = flatRingToD;
    this.gTerritories = el('g', { id: 'map-territories', 'clip-path': 'url(#map-land-clip)' }, g);

    // Estradas antigas (exibidas progressivamente conforme zoom regional)
    this.gRoads = el('g', { class: 'map-ancient-roads', 'clip-path': 'url(#map-land-clip)' }, g);
    for (const road of ANCIENT_ROADS) {
      const p = el('path', {
        d: flatLineToD(road.coords), fill: 'none',
        stroke: 'var(--map-road)', 'stroke-width': 1.15, 'stroke-opacity': 0.5,
        'stroke-dasharray': '2.5 3.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke', 'data-min-zoom': road.minZoom
      }, this.gRoads);
      el('title', {}, p).textContent = road.name;
    }

    // Rios reais (Natural Earth 1:10m + Jordão, Delta do Nilo, Yarmuk, Jaboque)
    const gRivers = el('g', { class: 'map-rivers' }, g);
    for (const river of WORLD_RIVERS) {
      el('path', {
        d: flatLineToD(river.line), fill: 'none', stroke: 'var(--map-river)', 'stroke-width': 1.25,
        'stroke-opacity': 0.68, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gRivers);
    }

    // Lagos interiores reais (Mar da Galileia, Mar Morto com Lisã, lagos da Anatólia e Egito)
    const gLakes = el('g', { class: 'map-lakes' }, g);
    for (const lake of WORLD_LAKES) {
      el('path', {
        d: flatRingToD(lake.ring), fill: 'var(--map-lake)',
        stroke: 'var(--map-river)', 'stroke-width': 0.85, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gLakes);
    }

    this.geoBuilt = true;
  }

  worldToScreen(wx, wy) {
    return [wx * this.k + this.tx, wy * this.k + this.ty];
  }

  lonLatToScreen(lng, lat) {
    const [wx, wy] = lonLatToWorld(lng, lat);
    return this.worldToScreen(wx, wy);
  }

  _viewport() {
    const rect = this.svg.getBoundingClientRect();
    return { width: Math.max(260, rect.width || 640), height: Math.max(220, rect.height || 360) };
  }

  _minZoom(width, height) {
    const coverK = Math.max(width / (EXT_X1 - EXT_X0), height / (EXT_Y1 - EXT_Y0));
    const fitK = Math.min((width * 0.88) / WORLD_W, (height * 0.88) / WORLD_H);
    return Math.max(coverK, Math.min(0.55, fitK), 0.24);
  }

  _clampTransform() {
    const { width, height } = this._viewport();
    const minK = this._minZoom(width, height);
    this.k = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.k));
    const minTx = width - EXT_X1 * this.k;
    const maxTx = -EXT_X0 * this.k;
    const minTy = height - EXT_Y1 * this.k;
    const maxTy = -EXT_Y0 * this.k;
    this.tx = minTx <= maxTx ? Math.min(maxTx, Math.max(minTx, this.tx)) : (minTx + maxTx) / 2;
    this.ty = minTy <= maxTy ? Math.min(maxTy, Math.max(minTy, this.ty)) : (minTy + maxTy) / 2;
  }

  _applyTransformAndRedraw() {
    this._clampTransform();
    if (this.k < 1.8 && this.expandedClusterKey) this.expandedClusterKey = null;
    this.gGeo.setAttribute('transform', `translate(${this.tx.toFixed(2)}, ${this.ty.toFixed(2)}) scale(${this.k.toFixed(4)})`);
    if (this.lastRenderArgs) this._renderOverlay(this.lastRenderArgs);
  }

  _cancelAnim() {
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
    if (this.animTimer) {
      clearTimeout(this.animTimer);
      this.animTimer = null;
    }
  }

  _animateTo(targetTx, targetTy, targetK, duration = 360) {
    this._cancelAnim();
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduceMotion || duration <= 0) {
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
      return;
    }
    const startTx = this.tx, startTy = this.ty, startK = this.k;
    const t0 = performance.now();
    const step = () => {
      const p = Math.max(0, Math.min(1, (performance.now() - t0) / duration));
      const ease = 1 - Math.pow(1 - p, 3);
      this.tx = startTx + (targetTx - startTx) * ease;
      this.ty = startTy + (targetTy - startTy) * ease;
      this.k = startK + (targetK - startK) * ease;
      this._applyTransformAndRedraw();
      if (p < 1) {
        this.animFrame = requestAnimationFrame(step);
      } else {
        this._cancelAnim();
      }
    };
    this.animFrame = requestAnimationFrame(step);
    this.animTimer = setTimeout(() => {
      this._cancelAnim();
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
    }, duration + 80);
  }

  setCamera(cameraId, animate = true) {
    this.lastCameraId = cameraId;
    this.pendingFocus = null;
    this.customInitialFocus = null;
    this.lastFocusedPlaceId = null;
    this.expandedClusterKey = null;
    const cam = CAMERAS[cameraId] || CAMERAS.panoramic;
    const { width, height } = this._viewport();
    const [wx1, wy1] = lonLatToWorld(cam.minLng, cam.maxLat);
    const [wx2, wy2] = lonLatToWorld(cam.maxLng, cam.minLat);
    const boxW = Math.max(1.5, wx2 - wx1);
    const boxH = Math.max(1.5, wy2 - wy1);
    const pad = 0.88;
    const targetK = Math.min((width * pad) / boxW, (height * pad) / boxH);
    const cx = (wx1 + wx2) / 2;
    const cy = (wy1 + wy2) / 2;
    const targetTx = width / 2 - cx * targetK;
    const targetTy = height / 2 - cy * targetK;
    if (animate && this.k > 0) {
      this._animateTo(targetTx, targetTy, targetK);
    } else {
      this._cancelAnim();
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
    }
  }

  syncViewport(cameraId = this.lastCameraId || 'panoramic') {
    const rect = this.svg.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 100) return false;
    if (this.pendingFocus) {
      const pf = this.pendingFocus;
      this.pendingFocus = null;
      this._lastViewport = { width: rect.width, height: rect.height };
      this.svg.setAttribute('viewBox', `0 0 ${Math.max(260, rect.width)} ${Math.max(220, rect.height)}`);
      if (pf.type === 'place') this.focusPlace(pf.placeId, false);
      else if (pf.type === 'subplace') this.panToSubplaceKeepZoom(pf.subplaceKey);
      else this.focusCoords(pf.lng, pf.lat, { maxK: pf.maxK, minK: pf.minK, animate: false });
      return true;
    }
    const dw = Math.abs(rect.width - this._lastViewport.width);
    const dh = Math.abs(rect.height - this._lastViewport.height);
    if (dw <= 3 && dh <= 3) return false;
    this._lastViewport = { width: rect.width, height: rect.height };
    this.svg.setAttribute('viewBox', `0 0 ${Math.max(260, rect.width)} ${Math.max(220, rect.height)}`);
    if (!this.hasUserInteracted) {
      if (this.customInitialFocus?.type === 'place') {
        this.focusPlace(this.customInitialFocus.placeId, false);
      } else if (this.customInitialFocus?.type === 'coords') {
        const cf = this.customInitialFocus;
        this.focusCoords(cf.lng, cf.lat, { maxK: cf.maxK, minK: cf.minK, animate: false });
      } else {
        this.setCamera(cameraId, false);
      }
    } else if (this.lastRenderArgs) {
      this._applyTransformAndRedraw();
    }
    return true;
  }

  // Enquadra qualquer coordenada (lng, lat) em nível de zoom legível (evita cair em retângulo vazio)
  focusCoords(lng, lat, { maxK = 6.0, minK = 1.6, animate = true } = {}) {
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
    const rect = this.svg.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 100) {
      this.pendingFocus = { type: 'coords', lng, lat, maxK, minK };
      return;
    }
    this.pendingFocus = null;
    this.customInitialFocus = { type: 'coords', lng, lat, maxK, minK };
    const width = Math.max(260, rect.width);
    const height = Math.max(220, rect.height);
    const targetK = Math.min(maxK, Math.max(minK, this.k || minK));
    const [wx, wy] = lonLatToWorld(lng, lat);
    const targetTx = width / 2 - wx * targetK;
    const targetTy = height / 2 - wy * targetK;
    if (animate && this.k > 0) {
      this._animateTo(targetTx, targetTy, targetK, 360);
    } else {
      this._cancelAnim();
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
    }
  }

  // Enquadra um polo canônico e seus sublocais com margem regional confortável
  focusPlace(placeId, animate = true) {
    const pl = PLACE_MAP[placeId];
    const subs = Object.values(SUBPLACES).filter(sp => sp.place === placeId);
    const pts = subs.length ? subs : (pl ? [pl] : []);
    if (!pts.length) return;
    const rect = this.svg.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 100) {
      this.pendingFocus = { type: 'place', placeId };
      return;
    }
    this.pendingFocus = null;
    this.customInitialFocus = { type: 'place', placeId };
    this.lastFocusedPlaceId = placeId;
    let minLng = Math.min(...pts.map(p => p.lng));
    let maxLng = Math.max(...pts.map(p => p.lng));
    let minLat = Math.min(...pts.map(p => p.lat));
    let maxLat = Math.max(...pts.map(p => p.lat));
    const spanLng = Math.max(2.2, (maxLng - minLng) * 1.45);
    const spanLat = Math.max(1.5, (maxLat - minLat) * 1.45);
    const cLng = (minLng + maxLng) / 2;
    const cLat = (minLat + maxLat) / 2;
    const [wx1, wy1] = lonLatToWorld(cLng - spanLng / 2, cLat + spanLat / 2);
    const [wx2, wy2] = lonLatToWorld(cLng + spanLng / 2, cLat - spanLat / 2);
    const width = Math.max(260, rect.width);
    const height = Math.max(220, rect.height);
    const rawK = Math.min((width * 0.84) / Math.max(1.5, wx2 - wx1), (height * 0.84) / Math.max(1.5, wy2 - wy1));
    const targetK = Math.max(1.4, Math.min(7.5, rawK));
    const [cx, cy] = lonLatToWorld(cLng, cLat);
    const targetTx = width / 2 - cx * targetK;
    const targetTy = height / 2 - cy * targetK;
    if (animate && this.k > 0) {
      this._animateTo(targetTx, targetTy, targetK, 380);
    } else {
      this._cancelAnim();
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
    }
  }

  // Auto-pan suave ao avançar Anterior/Próximo; recua zoom de bairro se mudar para outro polo distante
  panToSubplaceKeepZoom(subplaceKey) {
    const sp = SUBPLACES[subplaceKey];
    if (!sp) return;
    const rect = this.svg.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 100) {
      this.pendingFocus = { type: 'subplace', subplaceKey };
      return;
    }
    this.pendingFocus = null;
    const width = Math.max(260, rect.width);
    const height = Math.max(220, rect.height);
    const [curX, curY] = this.lonLatToScreen(sp.lng, sp.lat);
    const offScreenDist = Math.hypot(curX - width / 2, curY - height / 2);
    const changedPlace = this.lastFocusedPlaceId && this.lastFocusedPlaceId !== sp.place;
    this.lastFocusedPlaceId = sp.place;
    if ((changedPlace && this.k > 10) || (this.k > 12 && offScreenDist > Math.max(width, height) * 0.85)) {
      this.focusCoords(sp.lng, sp.lat, { maxK: 6.0, minK: 1.8, animate: true });
      return;
    }
    const [wx, wy] = lonLatToWorld(sp.lng, sp.lat);
    const targetTx = width / 2 - wx * this.k;
    const targetTy = height / 2 - wy * this.k;
    this._animateTo(targetTx, targetTy, this.k, 320);
  }

  zoomBy(factor) {
    this.hasUserInteracted = true;
    const { width, height } = this._viewport();
    const cx = width / 2, cy = height / 2;
    const minK = this._minZoom(width, height);
    const newK = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.k * factor));
    const wx = (cx - this.tx) / this.k;
    const wy = (cy - this.ty) / this.k;
    const targetTx = cx - wx * newK;
    const targetTy = cy - wy * newK;
    this._animateTo(targetTx, targetTy, newK, 220);
  }

  _bindInteractions() {
    // Roda do mouse para zoom centrado no cursor
    this.svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.hasUserInteracted = true;
      if (this.animFrame || this.animTimer) this._cancelAnim();
      const rect = this.svg.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.2 : 0.84;
      const { width, height } = this._viewport();
      const minK = this._minZoom(width, height);
      const newK = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.k * factor));
      const wx = (mx - this.tx) / this.k;
      const wy = (my - this.ty) / this.k;
      this.k = newK;
      this.tx = mx - wx * newK;
      this.ty = my - wy * newK;
      this._applyTransformAndRedraw();
    }, { passive: false });

    // Arrasto (1 dedo / mouse) e Pinch-to-Zoom (2 dedos)
    this.svg.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-clickable="1"]')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (this.animFrame || this.animTimer) this._cancelAnim();
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { this.svg.setPointerCapture(e.pointerId); } catch (_) {}

      if (this.pointers.size === 1) {
        this.dragAnchor = { x: e.clientX, y: e.clientY, tx: this.tx, ty: this.ty };
        this.pinchStart = null;
        this.svg.classList.add('is-dragging');
      } else if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const rect = this.svg.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this.pinchStart = {
          dist,
          k: this.k,
          wx: (midX - this.tx) / this.k,
          wy: (midY - this.ty) / this.k
        };
        this.dragAnchor = null;
      }
    });

    this.svg.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2 && this.pinchStart) {
        this.hasUserInteracted = true;
        const pts = Array.from(this.pointers.values());
        const rect = this.svg.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const { width, height } = this._viewport();
        const minK = this._minZoom(width, height);
        const newK = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.pinchStart.k * (dist / this.pinchStart.dist)));
        this.k = newK;
        this.tx = midX - this.pinchStart.wx * newK;
        this.ty = midY - this.pinchStart.wy * newK;
        this._applyTransformAndRedraw();
      } else if (this.pointers.size === 1 && this.dragAnchor) {
        this.hasUserInteracted = true;
        this.tx = this.dragAnchor.tx + (e.clientX - this.dragAnchor.x);
        this.ty = this.dragAnchor.ty + (e.clientY - this.dragAnchor.y);
        this._applyTransformAndRedraw();
      }
    });

    const release = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinchStart = null;
      if (this.pointers.size === 0) {
        this.dragAnchor = null;
        this.svg.classList.remove('is-dragging');
      }
    };
    this.svg.addEventListener('pointerup', release);
    this.svg.addEventListener('pointercancel', release);
  }

  render(args) {
    this.lastRenderArgs = args;
    const rect = this.svg.getBoundingClientRect();
    if (rect.width >= 100 && rect.height >= 100) {
      this._lastViewport = { width: rect.width, height: rect.height };
    }
    const { width, height } = this._viewport();
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.gGeo.setAttribute('transform', `translate(${this.tx.toFixed(2)}, ${this.ty.toFixed(2)}) scale(${this.k.toFixed(4)})`);
    this._renderOverlay(args);
  }

  _renderOverlay(args) {
    const {
      visibleChars, visibleEvents, currentYear,
      routeMode, markerStyle, placeFilter,
      selectedEventKey, spotlightCharId, pulseKey,
      activeTour, showWorldContext, selectedWorldEventId,
      territoryLayer = 'none'
    } = args;

    const { width, height } = this._viewport();
    const g = this.gOverlay;
    g.innerHTML = '';

    // Sincronizar polígonos da camada territorial apenas quando ela mudar
    if (this.gTerritories && territoryLayer !== this._lastTerritoryLayerId) {
      this._lastTerritoryLayerId = territoryLayer;
      this.gTerritories.innerHTML = '';
      const layer = getTerritoryLayer(territoryLayer);
      if (layer && this._flatRingToD) {
        for (const reg of layer.regions) {
          const poly = el('path', {
            d: this._flatRingToD(reg.coords),
            class: 'territory-poly',
            fill: reg.color,
            stroke: reg.stroke,
            'stroke-width': 1.35,
            'stroke-dasharray': '4.5 2.5',
            'stroke-linejoin': 'round',
            'vector-effect': 'non-scaling-stroke'
          }, this.gTerritories);
          el('title', {}, poly).textContent = `${reg.name} — ${reg.desc}`;
        }
      }
    }

    // Atualizar visibilidade das estradas antigas conforme o zoom atual
    if (this.gRoads) {
      this.gRoads.querySelectorAll('path[data-min-zoom]').forEach(node => {
        node.style.display = this.k >= Number(node.dataset.minZoom) ? '' : 'none';
      });
    }

    // 1) Rótulos de mares e regiões históricas (em pixels reais, escalonados por zoom)
    const gSeas = el('g', { class: 'map-sea-labels', 'pointer-events': 'none' }, g);
    for (const s of SEA_LABELS) {
      if (this.k < s.minZoom) continue;
      const [sx, sy] = this.lonLatToScreen(s.lng, s.lat);
      if (sx < -60 || sx > width + 60 || sy < -30 || sy > height + 30) continue;
      const t = el('text', { x: sx, y: sy, 'text-anchor': 'middle', class: 'sea-label' }, gSeas);
      t.textContent = s.name;
    }

    const activeTerritory = getTerritoryLayer(territoryLayer);
    const gRegions = el('g', { class: 'map-region-labels', 'pointer-events': 'none' }, g);
    for (const r of HISTORICAL_REGIONS) {
      if (this.k < r.minZoom || this.k > r.maxZoom) continue;
      if (activeTerritory && r.lng >= 34.0 && r.lng <= 36.8 && r.lat >= 30.2 && r.lat <= 34.0) continue;
      const [rx, ry] = this.lonLatToScreen(r.lng, r.lat);
      if (rx < -40 || rx > width + 40 || ry < 24 || ry > height - 24) continue;
      const t = el('text', {
        x: rx, y: ry, 'text-anchor': 'middle',
        class: `region-label ${r.tier === 'macro' ? 'is-macro' : ''}`
      }, gRegions);
      t.textContent = r.name;
    }

    if (activeTerritory) {
      const gTerrLabels = el('g', { class: 'map-territory-labels', 'pointer-events': 'none' }, g);
      for (const reg of activeTerritory.regions) {
        if (this.k < Math.min(reg.minZoom || 1.3, 1.3)) continue;
        const [lx, ly] = this.lonLatToScreen(reg.labelPos[0], reg.labelPos[1]);
        if (lx < -40 || lx > width + 40 || ly < 20 || ly > height - 20) continue;
        const label = el('text', {
          x: lx, y: ly, 'text-anchor': 'middle',
          class: 'territory-label',
          fill: reg.stroke
        }, gTerrLabels);
        label.textContent = reg.short || reg.name.toUpperCase();
      }
    }

    // Agrupar eventos visíveis por personagem
    const eventsByChar = new Map();
    const usedSubplaces = new Set();
    for (const ev of visibleEvents) {
      if (!eventsByChar.has(ev.charId)) eventsByChar.set(ev.charId, []);
      eventsByChar.get(ev.charId).push(ev);
      usedSubplaces.add(ev.subplace);
    }

    // 2) Rotas em Curvas Bézier (Q) em pixels reais com leque, halo duplo e setas
    const gRoutes = el('g', { id: 'map-routes' }, g);
    const pairCounter = new Map();

    for (const ch of visibleChars) {
      const allEvs = (eventsByChar.get(ch.id) || []).slice().sort((a, b) => a.year - b.year);
      if (allEvs.length < 2) continue;

      const evs = routeMode === 'trail'
        ? allEvs.filter(ev => ev.year <= currentYear)
        : allEvs;
      if (evs.length < 2) continue;

      const isSpotlighted = !spotlightCharId || spotlightCharId === ch.id;
      const opacity = isSpotlighted ? 0.90 : 0.16;
      const strokeW = spotlightCharId === ch.id ? 3.2 : 2.2;

      for (let i = 1; i < evs.length; i++) {
        const a = evs[i - 1], b = evs[i];
        if (a.subplace === b.subplace) continue;
        const spA = SUBPLACES[a.subplace];
        const spB = SUBPLACES[b.subplace];
        if (!spA || !spB) continue;

        const [x1, y1] = this.lonLatToScreen(spA.lng, spA.lat);
        const [x2, y2] = this.lonLatToScreen(spB.lng, spB.lat);
        // Culling simples fora da tela
        if (Math.max(x1, x2) < -120 || Math.min(x1, x2) > width + 120 || Math.max(y1, y2) < -120 || Math.min(y1, y2) > height + 120) continue;

        // Abertura em leque por par de cidades (incluindo ida e volta)
        const pairKey = [a.subplace, b.subplace].sort().join('|');
        const slotIndex = pairCounter.get(pairKey) || 0;
        pairCounter.set(pairKey, slotIndex + 1);
        const dirSign = a.subplace < b.subplace ? 1 : -1;
        const curveSign = (slotIndex % 2 === 0 ? 1 : -1) * dirSign;

        const { d, midX, midY, angle } = buildCurvedPath(x1, y1, x2, y2, curveSign, Math.floor(slotIndex / 2));
        const isDashed = Boolean(b.dashed || b.source === 'tradition');

        // Camada 2a: Halo claro sob a rota (separa visualmente de rios e costas)
        el('path', {
          d, fill: 'none', class: 'route-halo',
          stroke: 'var(--route-halo)', 'stroke-width': strokeW + 3.2,
          'stroke-opacity': isSpotlighted ? 0.78 : 0.14,
          'stroke-linecap': 'round'
        }, gRoutes);

        // Camada 2b: Traço colorido da curva Bézier
        el('path', {
          d, fill: 'none', class: 'route-curve',
          stroke: ch.color, 'stroke-width': strokeW,
          'stroke-opacity': opacity, 'stroke-linecap': 'round',
          'stroke-dasharray': isDashed ? '6 4' : null
        }, gRoutes);

        // Camada 2c: Ponta de seta direcional na tangente da curva
        if (Math.hypot(x2 - x1, y2 - y1) > 34) {
          el('path', {
            d: 'M -5 -3.6 L 2.5 0 L -5 3.6 Z',
            class: 'route-arrow',
            fill: ch.color, 'fill-opacity': opacity,
            stroke: 'var(--tl-bg)', 'stroke-width': 0.9,
            transform: `translate(${midX.toFixed(1)}, ${midY.toFixed(1)}) rotate(${angle.toFixed(1)})`
          }, gRoutes);
        }
      }
    }

    // Pré-calcular hubs ativos dos personagens para evitar que rótulos de cidades colidam com marcadores
    const focusedEv = selectedEventKey ? visibleEvents.find(e => e.key === selectedEventKey) : null;
    const hubs = new Map();
    for (const ch of visibleChars) {
      const evs = (eventsByChar.get(ch.id) || []).slice().sort((a, b) => a.year - b.year);
      if (!evs.length) continue;

      let activeEv = null;
      const selectedEv = evs.find(e => e.key === selectedEventKey);
      if (selectedEv && Math.round(selectedEv.year) === Math.round(currentYear)) {
        activeEv = selectedEv;
      } else if (focusedEv && Math.round(focusedEv.year) === Math.round(currentYear)) {
        activeEv = evs.find(e => e.year === focusedEv.year && e.subplace === focusedEv.subplace) || null;
      }
      if (!activeEv) {
        for (const ev of evs) {
          if (ev.year <= currentYear) activeEv = ev;
        }
        if (!activeEv && routeMode === 'full') activeEv = evs[0];
      }
      if (!activeEv) continue;

      const sp = SUBPLACES[activeEv.subplace];
      if (!sp) continue;
      if (!hubs.has(activeEv.subplace)) hubs.set(activeEv.subplace, []);
      hubs.get(activeEv.subplace).push({ ch, ev: activeEv, sp });
    }

    const placedBoxes = [];
    const maxPerHub = this.k < 2.2 ? 5 : 10;
    for (const [subKey, items] of hubs.entries()) {
      const sp = items[0].sp;
      const [hx, hy] = this.lonLatToScreen(sp.lng, sp.lat);
      if (hx < -60 || hx > width + 60 || hy < -60 || hy > height + 60) continue;
      const isExpanded = this.expandedClusterKey === subKey;
      const count = Math.min(items.length, isExpanded ? items.length : maxPerHub);
      const padR = count === 1 ? 15 : Math.min(58, 29 + count * 3.6);
      placedBoxes.push({ x1: hx - padR, y1: hy - padR, x2: hx + padR, y2: hy + padR });
    }

    // 2b) Referência topográfica local de Jerusalém em zoom extremo (ex.: Via Dolorosa / Paixão)
    if (this.k >= 25) {
      const [jx, jy] = this.lonLatToScreen(35.23, 31.78);
      if (jx >= -120 && jx <= width + 120 && jy >= -120 && jy <= height + 120) {
        const gJer = el('g', { id: 'map-jerusalem-local', 'pointer-events': 'none' }, g);
        const wallCoords = [
          [35.224, 31.785], [35.237, 31.785], [35.237, 31.773], [35.226, 31.772], [35.224, 31.785]
        ].map(([lng, lat]) => this.lonLatToScreen(lng, lat));
        const wallD = wallCoords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ') + ' Z';
        el('path', {
          d: wallD, fill: 'var(--map-road)', 'fill-opacity': 0.08,
          stroke: 'var(--map-road)', 'stroke-width': 1.4,
          'stroke-dasharray': '4 3', 'stroke-opacity': 0.55
        }, gJer);

        const kidronCoords = [
          [35.241, 31.792], [35.239, 31.783], [35.239, 31.775], [35.242, 31.766]
        ].map(([lng, lat]) => this.lonLatToScreen(lng, lat));
        const kidronD = kidronCoords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ');
        el('path', {
          d: kidronD, fill: 'none',
          stroke: 'var(--map-river)', 'stroke-width': 1.8,
          'stroke-dasharray': '3 3', 'stroke-opacity': 0.52, 'stroke-linecap': 'round'
        }, gJer);

        const localLabels = [
          { text: 'CIDADE ANTIGA · JERUSALÉM', lng: 35.2305, lat: 31.779, size: 10, opacity: 0.72 },
          { text: 'VALE DO CEDROM', lng: 35.240, lat: 31.771, size: 8.5, opacity: 0.65 },
          { text: 'MONTE DAS OLIVEIRAS', lng: 35.249, lat: 31.789, size: 9, opacity: 0.70 },
          { text: 'BETÂNIA (~4 km)', lng: 35.260, lat: 31.764, size: 8.5, opacity: 0.68 }
        ];
        for (const ll of localLabels) {
          const [lx, ly] = this.lonLatToScreen(ll.lng, ll.lat);
          if (lx < -80 || lx > width + 80 || ly < 16 || ly > height - 16) continue;
          const lbl = el('text', {
            x: lx.toFixed(1), y: ly.toFixed(1),
            'text-anchor': 'middle',
            class: 'region-label',
            style: `font-size:${ll.size}px;opacity:${ll.opacity};fill:var(--map-region-ink);letter-spacing:0.08em;`
          }, gJer);
          lbl.textContent = ll.text;
        }
      }
    }

    // 3) Cidades com filtro anti-colisão de rótulos (em pixels reais, evitando marcadores ativos)
    const gCities = el('g', { id: 'map-cities' }, g);
    const subplaceEntries = Array.from(usedSubplaces)
      .map(key => ({ key, sp: SUBPLACES[key] }))
      .filter(item => item.sp)
      .sort((a, b) => (a.sp.priority || 3) - (b.sp.priority || 3));

    // Pré-reservar pontos das cidades (evita rótulo de Corinto cobrir bolinha de Atenas, etc.)
    for (const { key, sp } of subplaceEntries) {
      const [dx, dy] = this.lonLatToScreen(sp.lng, sp.lat);
      if (dx < -40 || dx > width + 40 || dy < -40 || dy > height + 40) continue;
      const r = CAPITAL_SUBPLACES.has(key) ? 5.5 : 3.5;
      placedBoxes.push({ x1: dx - r, y1: dy - r, x2: dx + r, y2: dy + r });
    }

    for (const { key, sp } of subplaceEntries) {
      const [sx, sy] = this.lonLatToScreen(sp.lng, sp.lat);
      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

      const isFiltered = placeFilter === sp.place;
      const gCity = el('g', {
        class: `map-city ${isFiltered ? 'is-active' : ''}`,
        'data-clickable': '1'
      }, gCities);

      // Hit-area 44x44px
      const isCapital = CAPITAL_SUBPLACES.has(key);
      el('circle', { cx: sx, cy: sy, r: 22, fill: 'transparent', class: 'hit-area' }, gCity);
      if (isCapital && !isFiltered) {
        el('circle', {
          cx: sx, cy: sy, r: 4.8,
          fill: 'var(--tl-bg)', stroke: 'var(--city-ink)', 'stroke-width': 1.2
        }, gCity);
        el('circle', { cx: sx, cy: sy, r: 2.1, fill: 'var(--city-ink)' }, gCity);
      } else {
        el('circle', {
          cx: sx, cy: sy, r: isFiltered ? 5.2 : 3.0,
          fill: isFiltered ? '#D97706' : '#334155',
          stroke: 'var(--tl-bg)', 'stroke-width': 1.4
        }, gCity);
      }

      // Checar colisão de bounding box do rótulo em pixels
      const shortName = sp.name.split(' (')[0];
      const estW = shortName.length * (isCapital ? 6.8 : 6.2) + 10;
      const estH = 15;
      const box = { x1: sx + 7, y1: sy - 11, x2: sx + 7 + estW, y2: sy - 11 + estH };
      const collides = placedBoxes.some(b => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2));

      if (!collides || isFiltered || this.k > 4.2) {
        placedBoxes.push(box);
        const lbl = el('text', {
          x: sx + (isCapital ? 9 : 7), y: sy + 3.5,
          class: `city-label ${isCapital ? 'is-capital' : ''} ${isFiltered ? 'is-active' : ''}`
        }, gCity);
        lbl.textContent = shortName;
      }

      el('title', {}, gCity).textContent = `${sp.name} — clique para filtrar por esta região`;
      bindKeyboardButton(gCity, `${sp.name} — filtrar eventos deste local`, (e) => {
        e.stopPropagation();
        this.cb.onPlaceClick(sp.place);
      });
    }

    // 3b) Trilha dourada dedicada quando um Roteiro Guiado está ativo
    if (activeTour?.tour?.steps?.length) {
      const gTour = el('g', { id: 'map-tour-overlay' }, g);
      const upto = Math.min(activeTour.stepIdx, activeTour.tour.steps.length - 1);
      const steps = activeTour.tour.steps;

      for (let i = 1; i <= upto; i++) {
        const spA = SUBPLACES[steps[i - 1].subplace];
        const spB = SUBPLACES[steps[i].subplace];
        if (!spA || !spB || steps[i - 1].subplace === steps[i].subplace) continue;
        const [x1, y1] = this.lonLatToScreen(spA.lng, spA.lat);
        const [x2, y2] = this.lonLatToScreen(spB.lng, spB.lat);
        const { d, midX, midY, angle } = buildCurvedPath(x1, y1, x2, y2, i % 2 === 0 ? 1 : -1, 0);
        el('path', {
          d, fill: 'none', stroke: '#fffbeb', 'stroke-width': 6,
          'stroke-opacity': 0.85, 'stroke-linecap': 'round'
        }, gTour);
        el('path', {
          d, fill: 'none', stroke: '#b45309', 'stroke-width': 3,
          'stroke-dasharray': '7 4', 'stroke-linecap': 'round',
          class: 'tour-route-curve'
        }, gTour);
        if (Math.hypot(x2 - x1, y2 - y1) > 28) {
          el('path', {
            d: 'M -5.5 -4 L 3 0 L -5.5 4 Z',
            fill: '#b45309', stroke: '#fffbeb', 'stroke-width': 0.9,
            transform: `translate(${midX.toFixed(1)}, ${midY.toFixed(1)}) rotate(${angle.toFixed(1)})`
          }, gTour);
        }
      }

      const seenPos = new Map();
      for (let i = 0; i <= upto; i++) {
        const step = steps[i];
        const sp = SUBPLACES[step.subplace];
        if (!sp) continue;
        const [sx, sy] = this.lonLatToScreen(sp.lng, sp.lat);
        const isCurrent = i === upto;
        const count = seenPos.get(step.subplace) || 0;
        seenPos.set(step.subplace, count + 1);
        const px = sx + (count * 12);
        const py = sy - (count * 8);

        if (isCurrent) {
          el('circle', {
            cx: px, cy: py, r: 17, fill: 'none',
            stroke: '#d97706', 'stroke-width': 2.5, class: 'pulse-ring'
          }, gTour);
        }
        el('circle', {
          cx: px, cy: py, r: isCurrent ? 11.5 : 9,
          fill: isCurrent ? '#92400e' : '#f59e0b',
          stroke: '#fffbeb', 'stroke-width': 2
        }, gTour);
        const num = el('text', {
          x: px, y: py + 3.5, 'text-anchor': 'middle',
          class: 'tour-pin-num'
        }, gTour);
        num.textContent = String(i + 1);

        if (isCurrent) {
          const shortLbl = sp.name.split(' (')[0];
          const pw = shortLbl.length * 6.4 + 14;
          el('rect', {
            x: px - pw / 2, y: py - 31, width: pw, height: 16, rx: 8,
            fill: '#141E2B', 'fill-opacity': 0.92, stroke: '#F59E0B', 'stroke-width': 1
          }, gTour);
          const lbl = el('text', {
            x: px, y: py - 19.5, 'text-anchor': 'middle', class: 'name-pill-text'
          }, gTour);
          lbl.textContent = shortLbl;
        }
      }
    }

    // 4) Posição atual dos personagens no ano do Scrubber + espalhamento radial & cluster +N
    const gMarkers = el('g', { id: 'map-markers' }, g);

    for (const [subKey, items] of hubs.entries()) {
      const sp = items[0].sp;
      const [cx, cy] = this.lonLatToScreen(sp.lng, sp.lat);
      if (cx < -60 || cx > width + 60 || cy < -60 || cy > height + 60) continue;

      // Ordenar para que selecionado / spotlightado venha sempre primeiro
      items.sort((a, b) => {
        const sa = (a.ev.key === selectedEventKey ? 2 : 0) + (a.ch.id === spotlightCharId ? 1 : 0);
        const sb = (b.ev.key === selectedEventKey ? 2 : 0) + (b.ch.id === spotlightCharId ? 1 : 0);
        return sb - sa;
      });

      const isExpanded = this.expandedClusterKey === subKey;
      const visibleItems = (!isExpanded && items.length > maxPerHub) ? items.slice(0, maxPerHub - 1) : items;
      const overflowCount = items.length - visibleItems.length;
      const totalSlots = visibleItems.length + (overflowCount > 0 ? 1 : 0);
      const radiusPx = totalSlots === 1 ? 0 : Math.min(46, 17 + totalSlots * 3.6);

      // Desenhar conectores radiais quando houver mais de 1 marcador no hub
      visibleItems.forEach((item, idx) => {
        const angle = (idx / totalSlots) * Math.PI * 2 - Math.PI / 2;
        const mx = totalSlots === 1 ? cx : cx + Math.cos(angle) * radiusPx;
        const my = totalSlots === 1 ? cy : cy + Math.sin(angle) * radiusPx;

        const isSelected = item.ev.key === selectedEventKey;
        const isPulsed = item.ev.key === pulseKey;
        const isDimmed = spotlightCharId && spotlightCharId !== item.ch.id;

        if (totalSlots > 1) {
          el('line', {
            x1: cx, y1: cy, x2: mx, y2: my,
            stroke: item.ch.color, 'stroke-width': 1.2, 'stroke-opacity': isDimmed ? 0.15 : 0.55
          }, gMarkers);
        }

        const gM = el('g', {
          class: `map-marker ${isSelected ? 'is-selected' : ''}`,
          'data-clickable': '1',
          opacity: isDimmed ? 0.2 : 1
        }, gMarkers);

        // Hit-area 44x44px
        el('circle', { cx: mx, cy: my, r: 22, fill: 'transparent', class: 'hit-area' }, gM);

        if (isPulsed || isSelected) {
          el('circle', {
            cx: mx, cy: my, r: markerStyle === 'dots' ? 11 : 16,
            fill: 'none', stroke: item.ch.color, 'stroke-width': 2.2,
            class: isPulsed ? 'pulse-ring' : 'selected-ring'
          }, gM);
        }

        if (markerStyle === 'dots') {
          el('circle', { cx: mx, cy: my, r: isSelected ? 7 : 5.5, fill: item.ch.color, stroke: '#ffffff', 'stroke-width': 1.6, filter: 'url(#marker-shadow)' }, gM);
        } else if (markerStyle === 'initials') {
          el('circle', { cx: mx, cy: my, r: 11, fill: item.ch.color, stroke: '#ffffff', 'stroke-width': 1.6, filter: 'url(#marker-shadow)' }, gM);
          const txt = el('text', { x: mx, y: my + 3.5, 'text-anchor': 'middle', class: 'marker-initials' }, gM);
          txt.textContent = item.ch.initials;
        } else {
          // Padrão: Ícones vetoriais (24px fixo em pixels CSS)
          el('circle', { cx: mx, cy: my, r: 12, fill: item.ch.color, stroke: '#ffffff', 'stroke-width': 1.6, filter: 'url(#marker-shadow)' }, gM);
          const iconPath = ROLE_ICONS[item.ch.icon] || ROLE_ICONS.scroll;
          el('path', {
            d: iconPath, fill: '#ffffff',
            transform: `translate(${(mx - 6.6).toFixed(1)}, ${(my - 6.6).toFixed(1)}) scale(0.55)`
          }, gM);
        }

        // Name pill inteligente para personagem selecionado / em destaque ou quando há poucos na tela
        if (isSelected || item.ch.id === spotlightCharId || (visibleChars.length <= 5 && totalSlots <= 3)) {
          const pillText = item.ch.short;
          const pillW = pillText.length * 6.2 + 12;
          el('rect', {
            x: mx - pillW / 2, y: my - 27, width: pillW, height: 15, rx: 7.5,
            fill: '#141E2B', 'fill-opacity': 0.88, stroke: '#F7F8FA', 'stroke-width': 0.8
          }, gM);
          const pTxt = el('text', { x: mx, y: my - 16.5, 'text-anchor': 'middle', class: 'name-pill-text' }, gM);
          pTxt.textContent = pillText;
        }

        el('title', {}, gM).textContent = `${item.ch.name} em ${sp.name} (${item.ev.title})`;
        bindKeyboardButton(gM, `${item.ch.name} em ${sp.name}: ${item.ev.title}`, (e) => {
          e.stopPropagation();
          this.cb.onEventClick(item.ev);
        });
      });

      // Badge +N clicável em hubs congestionados
      if (overflowCount > 0) {
        const angle = ((totalSlots - 1) / totalSlots) * Math.PI * 2 - Math.PI / 2;
        const bx = cx + Math.cos(angle) * radiusPx;
        const by = cy + Math.sin(angle) * radiusPx;
        const gCluster = el('g', { class: 'map-cluster', 'data-clickable': '1' }, gMarkers);
        el('circle', { cx: bx, cy: by, r: 22, fill: 'transparent', class: 'hit-area' }, gCluster);
        el('circle', { cx: bx, cy: by, r: 12, fill: '#292524', stroke: '#fef3c7', 'stroke-width': 2 }, gCluster);
        const t = el('text', { x: bx, y: by + 3.6, 'text-anchor': 'middle', class: 'cluster-text' }, gCluster);
        t.textContent = `+${overflowCount}`;
        el('title', {}, gCluster).textContent = `Expandir mais ${overflowCount} personagens em ${sp.name}`;
        bindKeyboardButton(gCluster, `Expandir mais ${overflowCount} personagens em ${sp.name}`, (e) => {
          e.stopPropagation();
          this.expandedClusterKey = subKey;
          this.zoomBy(1.55);
          this._renderOverlay(this.lastRenderArgs);
        });
      }
    }

    // 4b) Pino dedicado para Marco de Contexto Histórico Mundial selecionado
    if (showWorldContext && selectedWorldEventId) {
      const we = WORLD_EVENTS.find(item => item.id === selectedWorldEventId);
      if (we && Number.isFinite(we.lng) && Number.isFinite(we.lat)) {
        const [wx, wy] = this.lonLatToScreen(we.lng, we.lat);
        const gWorldPin = el('g', { id: 'map-world-pin', 'pointer-events': 'none' }, g);
        el('circle', {
          cx: wx, cy: wy, r: 19, fill: 'none',
          stroke: '#d97706', 'stroke-width': 2.5, class: 'pulse-ring'
        }, gWorldPin);
        el('polygon', {
          points: `${wx},${wy - 11} ${wx + 11},${wy} ${wx},${wy + 11} ${wx - 11},${wy}`,
          fill: '#b45309', stroke: '#fffbeb', 'stroke-width': 2.2,
          filter: 'url(#marker-shadow)'
        }, gWorldPin);
        const pillText = we.short || we.title;
        const pillW = pillText.length * 6.4 + 16;
        el('rect', {
          x: wx - pillW / 2, y: wy - 33, width: pillW, height: 17, rx: 8.5,
          fill: '#141E2B', 'fill-opacity': 0.92, stroke: '#F59E0B', 'stroke-width': 1.1
        }, gWorldPin);
        const pTxt = el('text', { x: wx, y: wy - 21, 'text-anchor': 'middle', class: 'name-pill-text' }, gWorldPin);
        pTxt.textContent = pillText;
      }
    }

    // 5) Instrumentos cartográficos: coordenadas de borda, barra de escala dinâmica (km) e rosa dos ventos
    const gCoords = el('g', { class: 'map-coord-labels', 'pointer-events': 'none' }, g);
    for (let lat = -15; lat <= 70; lat += 5) {
      const [, sy] = this.lonLatToScreen(WORLD_MIN_LNG, lat);
      if (sy < 68 || sy > height - 48) continue;
      const cLbl = el('text', { x: 8, y: sy - 3, class: 'map-coord-label' }, gCoords);
      cLbl.textContent = lat === 0 ? '0°' : `${Math.abs(lat)}°${lat > 0 ? 'N' : 'S'}`;
    }
    for (let lng = -20; lng <= 80; lng += 5) {
      const [sx] = this.lonLatToScreen(lng, WORLD_MIN_LAT);
      if (sx < 140 || sx > width - 160) continue;
      const cLbl = el('text', { x: sx + 3, y: height - 8, class: 'map-coord-label' }, gCoords);
      cLbl.textContent = lng === 0 ? '0°' : `${Math.abs(lng)}°${lng > 0 ? 'E' : 'W'}`;
    }

    // Barra de escala dinâmica em km na latitude central visível
    const centerLat = Math.max(-15, Math.min(68, WORLD_MAX_LAT - ((height / 2 - this.ty) / this.k) * ((WORLD_MAX_LAT - WORLD_MIN_LAT) / WORLD_H)));
    const kmPerWorldUnit = (111.32 * Math.cos((centerLat * Math.PI) / 180) * (WORLD_MAX_LNG - WORLD_MIN_LNG)) / WORLD_W;
    const kmPerPx = kmPerWorldUnit / this.k;
    const targetKm = kmPerPx * 92;
    const scaleSteps = [5, 10, 20, 50, 100, 200, 500, 1000];
    const scaleKm = scaleSteps.find(s => s >= targetKm * 0.65) || 1000;
    const barPx = Math.max(36, Math.min(130, scaleKm / kmPerPx));
    const bx2 = width - 58;
    const bx1 = bx2 - barPx;
    const by = height - 20;
    if (bx1 > 130) {
      const gScale = el('g', { class: 'map-scale-bar', 'pointer-events': 'none' }, g);
      el('line', { x1: bx1, y1: by, x2: bx2, y2: by, stroke: 'var(--city-ink)', 'stroke-width': 1.4, 'stroke-opacity': 0.72 }, gScale);
      el('line', { x1: bx1, y1: by - 4, x2: bx1, y2: by + 2, stroke: 'var(--city-ink)', 'stroke-width': 1.3, 'stroke-opacity': 0.72 }, gScale);
      el('line', { x1: bx2, y1: by - 4, x2: bx2, y2: by + 2, stroke: 'var(--city-ink)', 'stroke-width': 1.3, 'stroke-opacity': 0.72 }, gScale);
      const t0 = el('text', { x: bx1, y: by - 6, 'text-anchor': 'start', class: 'map-scale-text' }, gScale);
      t0.textContent = '0';
      const t1 = el('text', { x: bx2, y: by - 6, 'text-anchor': 'end', class: 'map-scale-text' }, gScale);
      t1.textContent = `${scaleKm} km`;
    }

    const rx = width - 30, ry = height - 30;
    const gRose = el('g', { class: 'compass-rose', 'pointer-events': 'none', opacity: 0.66 }, g);
    el('circle', { cx: rx, cy: ry, r: 14, fill: 'var(--tl-bg)', 'fill-opacity': 0.82, stroke: '#64748B', 'stroke-width': 0.9 }, gRose);
    el('line', { x1: rx - 9.5, y1: ry, x2: rx + 9.5, y2: ry, stroke: '#64748B', 'stroke-width': 0.8 }, gRose);
    el('path', { d: `M ${rx} ${ry - 10.5} L ${rx + 3} ${ry} L ${rx} ${ry - 1.8} L ${rx - 3} ${ry} Z`, fill: '#0F5C6E' }, gRose);
    el('path', { d: `M ${rx} ${ry + 10.5} L ${rx + 3} ${ry} L ${rx} ${ry + 1.8} L ${rx - 3} ${ry} Z`, fill: '#64748B' }, gRose);
    el('circle', { cx: rx, cy: ry, r: 1.5, fill: 'var(--tl-bg)', stroke: '#64748B', 'stroke-width': 0.8 }, gRose);
    const nTxt = el('text', { x: rx, y: ry - 16, 'text-anchor': 'middle', class: 'compass-n' }, gRose);
    nTxt.textContent = 'N';
  }
}
