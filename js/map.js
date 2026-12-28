// js/map.js — Mapa Vetorial Editorial em SVG com projeção em pixels reais (#map-geo vs #map-overlay), curvas Bézier (Q) com halo/setas, marcadores Ícones/Iniciais/Pontos e pinch-to-zoom

import {
  SUBPLACES, GEO_LAND, GEO_ISLANDS, GEO_LAKES, GEO_RIVERS, SEA_LABELS, CAMERAS
} from '../data/geography.js';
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
    this.lastRenderArgs = null;
    this.geoBuilt = false;
    this.gGeo = null;
    this.gOverlay = null;
    this.expandedClusterKey = null;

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
    el('stop', { offset: '62%', 'stop-color': '#1a140e', 'stop-opacity': '0' }, vignette);
    el('stop', { offset: '100%', 'stop-color': '#1a140e', 'stop-opacity': '0.11' }, vignette);

    const shadow = el('filter', { id: 'marker-shadow', x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    el('feDropShadow', { dx: '0', dy: '1.4', stdDeviation: '1.6', 'flood-color': '#120d08', 'flood-opacity': '0.24' }, shadow);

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
    // Grade geográfica sutil
    const gGrid = el('g', { class: 'map-grid' }, g);
    for (let lng = -5; lng <= 65; lng += 5) {
      const [x1, y1] = lonLatToWorld(lng, 12);
      const [x2, y2] = lonLatToWorld(lng, 56);
      el('line', { x1, y1, x2, y2, stroke: 'var(--map-grid)', 'stroke-width': 0.6, 'stroke-opacity': 0.26, 'vector-effect': 'non-scaling-stroke' }, gGrid);
    }
    for (let lat = 14; lat <= 54; lat += 4) {
      const [x1, y1] = lonLatToWorld(-8, lat);
      const [x2, y2] = lonLatToWorld(68, lat);
      el('line', { x1, y1, x2, y2, stroke: 'var(--map-grid)', 'stroke-width': 0.6, 'stroke-opacity': 0.26, 'vector-effect': 'non-scaling-stroke' }, gGrid);
    }

    const polyToPath = (pts) => pts.map(([lng, lat], i) => {
      const [x, y] = lonLatToWorld(lng, lat);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';

    // Batimetria costeira dupla (aparência de prancha cartográfica impressa)
    const gHalo = el('g', { class: 'map-coast-halo' }, g);
    for (const poly of [...GEO_LAND, ...GEO_ISLANDS]) {
      const pd = polyToPath(poly);
      el('path', {
        d: pd, fill: 'none',
        stroke: 'var(--map-coast-halo)', 'stroke-width': 11, 'stroke-opacity': 0.28, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gHalo);
      el('path', {
        d: pd, fill: 'none',
        stroke: 'var(--map-coast-halo)', 'stroke-width': 4.2, 'stroke-opacity': 0.56, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gHalo);
    }

    // Massas de terra e ilhas (pergaminho editorial)
    const gLand = el('g', { class: 'map-land' }, g);
    for (const poly of [...GEO_LAND, ...GEO_ISLANDS]) {
      el('path', {
        d: polyToPath(poly), fill: 'var(--map-land)',
        stroke: 'var(--map-land-stroke)', 'stroke-width': 1.15, 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gLand);
    }

    // Lagos interiores (Mar da Galileia & Mar Morto)
    const gLakes = el('g', { class: 'map-lakes' }, g);
    for (const lake of GEO_LAKES) {
      el('path', {
        d: polyToPath(lake.coords), fill: 'var(--map-lake)',
        stroke: 'var(--map-river)', 'stroke-width': 0.9, 'vector-effect': 'non-scaling-stroke'
      }, gLakes);
    }

    // Rios bíblicos com contraste suavizado (para nunca competirem com as curvas de rotas)
    const gRivers = el('g', { class: 'map-rivers' }, g);
    for (const river of GEO_RIVERS) {
      const d = river.coords.map(([lng, lat], i) => {
        const [x, y] = lonLatToWorld(lng, lat);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ');
      el('path', {
        d, fill: 'none', stroke: 'var(--map-river)', 'stroke-width': 1.35,
        'stroke-opacity': 0.62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }, gRivers);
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

  _clampTransform() {
    const { width, height } = this._viewport();
    const fitK = Math.min((width * 0.88) / WORLD_W, (height * 0.88) / WORLD_H);
    const minK = Math.max(0.22, Math.min(0.55, fitK));
    this.k = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.k));
    const mapW = WORLD_W * this.k;
    const mapH = WORLD_H * this.k;
    const padX = Math.max(80, width * 0.25);
    const padY = Math.max(80, height * 0.25);
    this.tx = Math.min(padX, Math.max(width - mapW - padX, this.tx));
    this.ty = Math.min(padY, Math.max(height - mapH - padY, this.ty));
  }

  _applyTransformAndRedraw() {
    this._clampTransform();
    if (this.k < 1.8 && this.expandedClusterKey) this.expandedClusterKey = null;
    this.gGeo.setAttribute('transform', `translate(${this.tx.toFixed(2)}, ${this.ty.toFixed(2)}) scale(${this.k.toFixed(4)})`);
    if (this.lastRenderArgs) this._renderOverlay(this.lastRenderArgs);
  }

  _animateTo(targetTx, targetTy, targetK, duration = 360) {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    const startTx = this.tx, startTy = this.ty, startK = this.k;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      this.tx = startTx + (targetTx - startTx) * ease;
      this.ty = startTy + (targetTy - startTy) * ease;
      this.k = startK + (targetK - startK) * ease;
      this._applyTransformAndRedraw();
      if (p < 1) this.animFrame = requestAnimationFrame(step);
      else this.animFrame = null;
    };
    this.animFrame = requestAnimationFrame(step);
  }

  setCamera(cameraId, animate = true) {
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
      this.tx = targetTx;
      this.ty = targetTy;
      this.k = targetK;
      this._applyTransformAndRedraw();
    }
  }

  // Auto-pan suave ao avançar Anterior/Próximo mantendo exatamente o nível de zoom escolhido pelo usuário
  panToSubplaceKeepZoom(subplaceKey) {
    const sp = SUBPLACES[subplaceKey];
    if (!sp) return;
    const { width, height } = this._viewport();
    const [wx, wy] = lonLatToWorld(sp.lng, sp.lat);
    const targetTx = width / 2 - wx * this.k;
    const targetTy = height / 2 - wy * this.k;
    this._animateTo(targetTx, targetTy, this.k, 320);
  }

  zoomBy(factor) {
    const { width, height } = this._viewport();
    const cx = width / 2, cy = height / 2;
    const fitK = Math.min((width * 0.88) / WORLD_W, (height * 0.88) / WORLD_H);
    const minK = Math.max(0.22, Math.min(0.55, fitK));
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
      if (this.animFrame) { cancelAnimationFrame(this.animFrame); this.animFrame = null; }
      const rect = this.svg.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.2 : 0.84;
      const { width, height } = this._viewport();
      const fitK = Math.min((width * 0.88) / WORLD_W, (height * 0.88) / WORLD_H);
      const minK = Math.max(0.22, Math.min(0.55, fitK));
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
      if (this.animFrame) { cancelAnimationFrame(this.animFrame); this.animFrame = null; }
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
        const pts = Array.from(this.pointers.values());
        const rect = this.svg.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const { width, height } = this._viewport();
        const fitK = Math.min((width * 0.88) / WORLD_W, (height * 0.88) / WORLD_H);
        const minK = Math.max(0.22, Math.min(0.55, fitK));
        const newK = Math.max(minK, Math.min(MAX_MAP_ZOOM, this.pinchStart.k * (dist / this.pinchStart.dist)));
        this.k = newK;
        this.tx = midX - this.pinchStart.wx * newK;
        this.ty = midY - this.pinchStart.wy * newK;
        this._applyTransformAndRedraw();
      } else if (this.pointers.size === 1 && this.dragAnchor) {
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
      activeTour
    } = args;

    const { width, height } = this._viewport();
    const g = this.gOverlay;
    g.innerHTML = '';

    // 1) Rótulos de mares (em pixels reais, tamanho fixo)
    const gSeas = el('g', { class: 'map-sea-labels', 'pointer-events': 'none' }, g);
    for (const s of SEA_LABELS) {
      if (this.k < s.minZoom) continue;
      const [sx, sy] = this.lonLatToScreen(s.lng, s.lat);
      if (sx < -60 || sx > width + 60 || sy < -30 || sy > height + 30) continue;
      const t = el('text', { x: sx, y: sy, 'text-anchor': 'middle', class: 'sea-label' }, gSeas);
      t.textContent = s.name;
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

    // 3) Cidades com filtro anti-colisão de rótulos (em pixels reais, evitando marcadores ativos)
    const gCities = el('g', { id: 'map-cities' }, g);
    const subplaceEntries = Array.from(usedSubplaces)
      .map(key => ({ key, sp: SUBPLACES[key] }))
      .filter(item => item.sp)
      .sort((a, b) => (a.sp.priority || 3) - (b.sp.priority || 3));

    for (const { key, sp } of subplaceEntries) {
      const [sx, sy] = this.lonLatToScreen(sp.lng, sp.lat);
      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

      const isFiltered = placeFilter === sp.place;
      const gCity = el('g', {
        class: `map-city ${isFiltered ? 'is-active' : ''}`,
        'data-clickable': '1'
      }, gCities);

      // Hit-area 44x44px
      el('circle', { cx: sx, cy: sy, r: 22, fill: 'transparent', class: 'hit-area' }, gCity);
      el('circle', {
        cx: sx, cy: sy, r: isFiltered ? 5.2 : 3.5,
        fill: isFiltered ? '#d97706' : '#574c3f',
        stroke: 'var(--tl-bg)', 'stroke-width': 1.5
      }, gCity);

      // Checar colisão de bounding box do rótulo em pixels
      const shortName = sp.name.split(' (')[0];
      const estW = shortName.length * 6.4 + 10;
      const estH = 15;
      const box = { x1: sx + 7, y1: sy - 11, x2: sx + 7 + estW, y2: sy - 11 + estH };
      const collides = placedBoxes.some(b => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2));

      if (!collides || isFiltered || this.k > 4.2) {
        placedBoxes.push(box);
        const lbl = el('text', {
          x: sx + 8, y: sy + 3.5,
          class: `city-label ${isFiltered ? 'is-active' : ''}`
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
            fill: '#292118', 'fill-opacity': 0.92, stroke: '#f59e0b', 'stroke-width': 1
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
            fill: '#1f1b16', 'fill-opacity': 0.86, stroke: '#fbf7ef', 'stroke-width': 0.8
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

    // 5) Rosa dos ventos cartográfica fina de 4 pontas no canto inferior direito
    const rx = width - 30, ry = height - 30;
    const gRose = el('g', { class: 'compass-rose', 'pointer-events': 'none', opacity: 0.62 }, g);
    el('circle', { cx: rx, cy: ry, r: 14, fill: 'var(--tl-bg)', 'fill-opacity': 0.78, stroke: '#8c7d68', 'stroke-width': 0.9 }, gRose);
    el('line', { x1: rx - 9.5, y1: ry, x2: rx + 9.5, y2: ry, stroke: '#8c7d68', 'stroke-width': 0.8 }, gRose);
    el('path', { d: `M ${rx} ${ry - 10.5} L ${rx + 3} ${ry} L ${rx} ${ry - 1.8} L ${rx - 3} ${ry} Z`, fill: '#8c2f14' }, gRose);
    el('path', { d: `M ${rx} ${ry + 10.5} L ${rx + 3} ${ry} L ${rx} ${ry + 1.8} L ${rx - 3} ${ry} Z`, fill: '#8c7d68' }, gRose);
    el('circle', { cx: rx, cy: ry, r: 1.5, fill: 'var(--tl-bg)', stroke: '#8c7d68', 'stroke-width': 0.8 }, gRose);
    const nTxt = el('text', { x: rx, y: ry - 16, 'text-anchor': 'middle', class: 'compass-n' }, gRose);
    nTxt.textContent = 'N';
  }
}
