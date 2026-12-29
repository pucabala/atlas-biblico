// js/timeline.js — Linha do Tempo Espaço-Temporal em SVG (eixos adaptativos, faixa de Impérios, curvas, spotlight e hit-area 44px)

import { PLACES, EMPIRES, WORLD_EVENTS } from '../data/geography.js';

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

export function formatYear(y) {
  if (y === null || y === undefined || Number.isNaN(y)) return '—';
  const r = Math.round(y);
  if (r < 0) return `${Math.abs(r)} a.C.`;
  if (r === 0) return '1 d.C.';
  return `${r} d.C.`;
}

export class TimelineView {
  constructor(svgEl, callbacks) {
    this.svg = svgEl;
    this.cb = callbacks;
    this.zoom = 1;
    this.panX = 0;
    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartPan = 0;
    this.pointers = new Map();
    this.pinchStart = null;
    this.lastRenderArgs = null;
    this.yearMapper = null;
    this.margin = { top: 52, right: 28, bottom: 26, left: 146 };
    this._bindInteractions();
  }

  _bindInteractions() {
    this.svg.addEventListener('wheel', (e) => {
      if (!this.lastRenderArgs) return;
      e.preventDefault();
      const rect = this.svg.getBoundingClientRect();
      const mx = e.clientX - rect.left - this.margin.left;
      const plotW = Math.max(200, rect.width - this.margin.left - this.margin.right);
      const oldZoom = this.zoom;
      const factor = e.deltaY < 0 ? 1.22 : 0.82;
      const newZoom = Math.min(12, Math.max(1, oldZoom * factor));
      if (newZoom === oldZoom) return;
      const ratio = (mx - this.panX) / (plotW * oldZoom);
      this.zoom = newZoom;
      this.panX = mx - ratio * (plotW * newZoom);
      this._clampPan(plotW);
      this.render(this.lastRenderArgs);
    }, { passive: false });

    this.svg.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-clickable="1"]')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { this.svg.setPointerCapture(e.pointerId); } catch (_) {}

      if (this.pointers.size === 1) {
        this.dragging = true;
        this.dragStartX = e.clientX;
        this.dragStartPan = this.panX;
        this.pinchStart = null;
        this.svg.classList.add('is-dragging');
      } else if (this.pointers.size === 2 && this.lastRenderArgs) {
        const pts = Array.from(this.pointers.values());
        const rect = this.svg.getBoundingClientRect();
        const plotW = Math.max(200, rect.width - this.margin.left - this.margin.right);
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left - this.margin.left;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this.pinchStart = {
          dist,
          zoom: this.zoom,
          ratio: (midX - this.panX) / (plotW * this.zoom)
        };
        this.dragging = false;
      }
    });

    this.svg.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId) || !this.lastRenderArgs) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const rect = this.svg.getBoundingClientRect();
      const plotW = Math.max(200, rect.width - this.margin.left - this.margin.right);

      if (this.pointers.size === 2 && this.pinchStart) {
        const pts = Array.from(this.pointers.values());
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left - this.margin.left;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const newZoom = Math.min(12, Math.max(1, this.pinchStart.zoom * (dist / this.pinchStart.dist)));
        this.zoom = newZoom;
        this.panX = midX - this.pinchStart.ratio * (plotW * newZoom);
        this._clampPan(plotW);
        this.render(this.lastRenderArgs);
      } else if (this.pointers.size === 1 && this.dragging) {
        this.panX = this.dragStartPan + (e.clientX - this.dragStartX);
        this._clampPan(plotW);
        this.render(this.lastRenderArgs);
      }
    });

    const endDrag = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinchStart = null;
      if (this.pointers.size === 1) {
        const remaining = Array.from(this.pointers.values())[0];
        this.dragging = true;
        this.dragStartX = remaining.x;
        this.dragStartPan = this.panX;
      } else if (this.pointers.size === 0) {
        this.dragging = false;
        this.svg.classList.remove('is-dragging');
      }
    };
    this.svg.addEventListener('pointerup', endDrag);
    this.svg.addEventListener('pointercancel', endDrag);
  }

  _clampPan(plotW) {
    const contentW = plotW * this.zoom;
    const minPan = Math.min(0, plotW - contentW);
    this.panX = Math.max(minPan, Math.min(0, this.panX));
  }

  resetZoom() {
    this.zoom = 1;
    this.panX = 0;
  }

  zoomBy(factor) {
    if (!this.lastRenderArgs) return;
    const rect = this.svg.getBoundingClientRect();
    const plotW = Math.max(200, rect.width - this.margin.left - this.margin.right);
    const oldZoom = this.zoom;
    const newZoom = Math.min(12, Math.max(1, oldZoom * factor));
    const center = plotW / 2;
    const ratio = (center - this.panX) / (plotW * oldZoom);
    this.zoom = newZoom;
    this.panX = center - ratio * (plotW * newZoom);
    this._clampPan(plotW);
    this.render(this.lastRenderArgs);
  }

  centerOnYear(year) {
    if (!this.yearMapper || !this.lastRenderArgs) return;
    const rect = this.svg.getBoundingClientRect();
    const plotW = Math.max(200, rect.width - this.margin.left - this.margin.right);
    const baseT = this.yearMapper.yearToNorm(year);
    const contentW = plotW * this.zoom;
    const prevPanX = this.panX;
    this.panX = plotW / 2 - baseT * contentW;
    this._clampPan(plotW);
    if (Math.abs(this.panX - prevPanX) > 0.01) {
      this.render(this.lastRenderArgs);
    }
  }

  _buildYearMapper(scaleMode, domainMin, domainMax, events) {
    const span = Math.max(1, domainMax - domainMin);
    if (scaleMode === 'chrono') {
      return {
        yearToNorm: (y) => (y - domainMin) / span,
        normToYear: (t) => domainMin + t * span,
        ticks: this._chronoTicks(domainMin, domainMax)
      };
    }
    // Escala de Eventos: expande períodos densos (27-30 d.C., 46-62 d.C.) e comprime intervalos vazios
    const rawYears = new Set([domainMin, domainMax]);
    for (const ev of events) {
      if (ev.year >= domainMin && ev.year <= domainMax) rawYears.add(ev.year);
    }
    // Pontos de ancoragem para manter o período intertestamentário legível no modo 'all'
    if (domainMin < -400 && domainMax > 0) {
      rawYears.add(-425);
      rawYears.add(-5);
    }
    const sorted = Array.from(rawYears).sort((a, b) => a - b);
    const n = sorted.length;
    if (n < 2) {
      return {
        yearToNorm: (y) => (y - domainMin) / span,
        normToYear: (t) => domainMin + t * span,
        ticks: this._chronoTicks(domainMin, domainMax)
      };
    }
    // Peso híbrido: 72% por passo de evento + 28% log-temporal (comprime o hiato de 400 anos de forma elegante)
    const cum = [0];
    for (let i = 1; i < n; i++) {
      const dy = Math.max(0.5, sorted[i] - sorted[i - 1]);
      const isIntertest = (sorted[i - 1] <= -420 && sorted[i] >= -10);
      const stepWeight = isIntertest ? 2.6 : (1 + Math.log10(1 + dy) * 0.42);
      cum.push(cum[i - 1] + stepWeight);
    }
    const total = cum[cum.length - 1] || 1;
    const norms = cum.map(v => v / total);

    const yearToNorm = (y) => {
      if (y <= sorted[0]) return 0;
      if (y >= sorted[n - 1]) return 1;
      let lo = 0, hi = n - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (sorted[mid] <= y) lo = mid;
        else hi = mid;
      }
      const d = sorted[hi] - sorted[lo] || 1;
      const frac = (y - sorted[lo]) / d;
      return norms[lo] + frac * (norms[hi] - norms[lo]);
    };

    const normToYear = (t) => {
      if (t <= 0) return sorted[0];
      if (t >= 1) return sorted[n - 1];
      let lo = 0, hi = n - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (norms[mid] <= t) lo = mid;
        else hi = mid;
      }
      const d = norms[hi] - norms[lo] || 1;
      const frac = (t - norms[lo]) / d;
      return sorted[lo] + frac * (sorted[hi] - sorted[lo]);
    };

    // Selecionar ticks bem espaçados em coordenada normalizada
    const ticks = [];
    let lastNorm = -1;
    for (let i = 0; i < n; i++) {
      if (i === 0 || i === n - 1 || norms[i] - lastNorm >= 0.085) {
        ticks.push(sorted[i]);
        lastNorm = norms[i];
      }
    }
    return { yearToNorm, normToYear, ticks };
  }

  _chronoTicks(minY, maxY) {
    const span = maxY - minY;
    const candidates = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500];
    const step = candidates.find(s => span / s <= 12) || 500;
    const first = Math.ceil(minY / step) * step;
    const out = [];
    for (let y = first; y <= maxY; y += step) out.push(y);
    return out;
  }

  render(args) {
    this.lastRenderArgs = args;
    const {
      testament, scaleMode, domainMin, domainMax,
      visibleChars, visibleEvents, visibleEncounters,
      activePlaces, placeFilter, currentYear,
      selectedEventKey, spotlightCharId, pulseKey,
      showWorldContext, selectedWorldEventId
    } = args;

    const rect = this.svg.getBoundingClientRect();
    const width = Math.max(320, rect.width || 800);
    const height = Math.max(260, rect.height || 380);
    const isNarrow = width < 560;
    const isProj = typeof document !== 'undefined' && document.body?.classList.contains('is-projection');
    this.margin.left = isProj ? (isNarrow ? 128 : 176) : (isNarrow ? 104 : 152);
    this.margin.top = 50;
    this.margin.bottom = 26;
    this.margin.right = 20;

    const plotW = Math.max(160, width - this.margin.left - this.margin.right);
    const plotH = Math.max(140, height - this.margin.top - this.margin.bottom);
    this._clampPan(plotW);

    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.innerHTML = '';

    // Defs (clipPath e hachura do período intertestamentário)
    const defs = el('defs', {}, this.svg);
    const clip = el('clipPath', { id: 'tl-plot-clip' }, defs);
    el('rect', { x: this.margin.left, y: this.margin.top - 26, width: plotW, height: plotH + 34 }, clip);

    const pat = el('pattern', { id: 'intertest-hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#b8a890', 'stroke-width': 1.4, 'stroke-opacity': 0.45 }, pat);

    const mapper = this._buildYearMapper(scaleMode, domainMin, domainMax, visibleEvents);
    this.yearMapper = mapper;
    const contentW = plotW * this.zoom;
    const xOf = (y) => this.margin.left + this.panX + mapper.yearToNorm(y) * contentW;

    // Eixo Y (de baixo para cima: índice 0 embaixo -> topo)
    const rows = activePlaces.length ? activePlaces : PLACES.slice(0, 8);
    const rowCount = rows.length;
    const yIndex = new Map(rows.map((p, i) => [p.id, i]));
    const yOf = (placeId) => {
      const idx = yIndex.get(placeId);
      if (idx === undefined) return this.margin.top + plotH / 2;
      if (rowCount === 1) return this.margin.top + plotH / 2;
      const pad = Math.min(18, plotH / (rowCount * 2.2));
      const usableH = plotH - pad * 2;
      return this.margin.top + plotH - pad - (idx / (rowCount - 1)) * usableH;
    };

    // Fundo do gráfico
    el('rect', { x: this.margin.left, y: this.margin.top, width: plotW, height: plotH, fill: 'var(--tl-bg)', rx: 6 }, this.svg);

    // Camada clipada (impérios, grade, intertestamentário, linhas, nós)
    const gPlot = el('g', { 'clip-path': 'url(#tl-plot-clip)' }, this.svg);

    // 1) Faixa passiva de Impérios no topo do Eixo X
    const gEmpires = el('g', { id: 'tl-empires-band' }, gPlot);
    for (const emp of EMPIRES) {
      if (emp.end < domainMin || emp.start > domainMax) continue;
      const x1 = Math.max(this.margin.left - 40, xOf(Math.max(emp.start, domainMin)));
      const x2 = Math.min(this.margin.left + plotW + 40, xOf(Math.min(emp.end, domainMax)));
      const w = x2 - x1;
      if (w < 2) continue;
      const gEmp = el('g', { class: 'empire-seg', 'data-clickable': '1' }, gEmpires);
      el('rect', {
        x: x1, y: this.margin.top - 24, width: w, height: 20,
        fill: emp.color, 'fill-opacity': 0.22, stroke: emp.color, 'stroke-opacity': 0.45, 'stroke-width': 0.9, rx: 4
      }, gEmp);
      el('title', {}, gEmp).textContent = `${emp.name} (${formatYear(emp.start)} – ${formatYear(emp.end)}): ${emp.desc}`;
      if (w > 44) {
        const txt = el('text', {
          x: x1 + w / 2, y: this.margin.top - 10.5,
          'text-anchor': 'middle', class: 'empire-label'
        }, gEmp);
        txt.textContent = w > 125 ? emp.name : emp.short;
      }
    }

    // 2) Faixa do Período Intertestamentário (~425 a.C. – 5 a.C.) quando em Bíblia Completa
    if (testament === 'all' && domainMin < -400 && domainMax > 0) {
      const ix1 = xOf(-425);
      const ix2 = xOf(-5);
      if (ix2 - ix1 > 4) {
        el('rect', {
          x: ix1, y: this.margin.top, width: ix2 - ix1, height: plotH,
          fill: 'url(#intertest-hatch)', stroke: '#c7b89f', 'stroke-dasharray': '4 3', 'stroke-width': 1
        }, gPlot);
        if (ix2 - ix1 > 58) {
          const itLbl = el('text', {
            x: (ix1 + ix2) / 2, y: this.margin.top + 18,
            'text-anchor': 'middle', class: 'intertest-label'
          }, gPlot);
          itLbl.textContent = (ix2 - ix1 > 135) ? 'Período Intertestamentário (~400 anos)' : '~400 anos';
        }
      }
    }

    // 3) Grade horizontal por local
    rows.forEach((p, idx) => {
      const y = yOf(p.id);
      const isFiltered = placeFilter === p.id;
      if (isFiltered) {
        const bandH = rowCount > 1 ? Math.max(16, plotH / rowCount) : plotH;
        el('rect', {
          x: this.margin.left, y: y - bandH / 2, width: plotW, height: bandH,
          fill: '#d97706', 'fill-opacity': 0.10
        }, gPlot);
      } else if (idx % 2 === 1) {
        const bandH = rowCount > 1 ? plotH / rowCount : plotH;
        el('rect', {
          x: this.margin.left, y: y - bandH / 2, width: plotW, height: bandH,
          fill: 'var(--tl-band-alt)', 'fill-opacity': 0.42
        }, gPlot);
      }
      el('line', {
        x1: this.margin.left, y1: y, x2: this.margin.left + plotW, y2: y,
        stroke: isFiltered ? '#b45309' : 'var(--tl-grid)', 'stroke-opacity': isFiltered ? 0.9 : 0.65, 'stroke-width': isFiltered ? 1.2 : 0.75
      }, gPlot);
    });

    // 4) Grade vertical de anos + rótulos X
    const gTicks = el('g', { class: 'tl-xticks' }, this.svg);
    let lastTickX = -999;
    for (const y of mapper.ticks) {
      const x = xOf(y);
      if (x < this.margin.left - 4 || x > this.margin.left + plotW + 4) continue;
      if (x - lastTickX < 54) continue;
      lastTickX = x;
      el('line', {
        x1: x, y1: this.margin.top, x2: x, y2: this.margin.top + plotH,
        stroke: 'var(--tl-grid-v)', 'stroke-opacity': 0.65, 'stroke-width': 0.75, 'stroke-dasharray': '2 3'
      }, gPlot);
      const t = el('text', {
        x, y: this.margin.top + plotH + 17,
        'text-anchor': 'middle', class: 'tl-axis-x'
      }, gTicks);
      t.textContent = formatYear(y);
    }

    // 5) Linha vertical do Scrubber Temporal (ano atual)
    if (currentYear >= domainMin && currentYear <= domainMax) {
      const cx = xOf(currentYear);
      el('line', {
        x1: cx, y1: this.margin.top - 1, x2: cx, y2: this.margin.top + plotH + 2,
        stroke: '#8c2f14', 'stroke-width': 1.5, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.82
      }, gPlot);
      el('polygon', {
        points: `${cx - 4.5},${this.margin.top - 6.5} ${cx + 4.5},${this.margin.top - 6.5} ${cx},${this.margin.top}`,
        fill: '#8c2f14'
      }, gPlot);
    }

    // 5b) Marcos opcionais de Contexto Histórico Mundial
    if (showWorldContext) {
      const gWorld = el('g', { id: 'tl-world-events' }, gPlot);
      const visibleWorld = WORLD_EVENTS.filter(we => we.year >= domainMin && we.year <= domainMax);
      const worldItems = [];
      for (const we of visibleWorld) {
        const wx = xOf(we.year);
        if (wx < this.margin.left - 8 || wx > this.margin.left + plotW + 8) continue;
        const isSel = selectedWorldEventId === we.id;
        let anchor = 'middle';
        let lx = wx;
        if (wx < this.margin.left + 44) {
          anchor = 'start';
          lx = this.margin.left + 4;
        } else if (wx > this.margin.left + plotW - 44) {
          anchor = 'end';
          lx = this.margin.left + plotW - 4;
        }
        const w = Math.max(46, String(we.short || '').length * 6.8 + 12);
        const x0 = anchor === 'start' ? lx : (anchor === 'end' ? lx - w : lx - w / 2);
        const x1 = x0 + w;
        worldItems.push({ we, wx, isSel, anchor, lx, x0, x1 });
      }

      const labeledIds = new Set();
      const placedLabelBoxes = [];
      const selectedItem = worldItems.find(item => item.isSel);
      if (selectedItem) {
        labeledIds.add(selectedItem.we.id);
        placedLabelBoxes.push({ x0: selectedItem.x0, x1: selectedItem.x1 });
      }
      for (const item of worldItems) {
        if (item.isSel) continue;
        const collides = placedLabelBoxes.some(box => !(item.x1 + 8 < box.x0 || item.x0 - 8 > box.x1));
        if (!collides) {
          labeledIds.add(item.we.id);
          placedLabelBoxes.push({ x0: item.x0, x1: item.x1 });
        }
      }

      const orderedItems = [
        ...worldItems.filter(item => !item.isSel),
        ...worldItems.filter(item => item.isSel)
      ];
      for (const { we, wx, isSel, anchor, lx } of orderedItems) {
        // Linha guia vertical discreta
        el('line', {
          x1: wx, y1: this.margin.top - 2, x2: wx, y2: this.margin.top + plotH,
          stroke: isSel ? '#b45309' : '#64748b',
          'stroke-width': isSel ? 1.5 : 0.9,
          'stroke-opacity': isSel ? 0.72 : 0.32,
          'stroke-dasharray': '2 4'
        }, gWorld);

        const gW = el('g', {
          class: `tl-world-node ${isSel ? 'is-selected' : ''}`,
          'data-clickable': '1',
          'data-world-id': we.id
        }, gWorld);
        const wy = this.margin.top - 3;
        el('circle', { cx: wx, cy: wy, r: 16, fill: 'transparent', class: 'hit-area' }, gW);
        el('polygon', {
          points: `${wx},${wy - 5.5} ${wx + 5.5},${wy} ${wx},${wy + 5.5} ${wx - 5.5},${wy}`,
          fill: isSel ? '#d97706' : '#475569',
          stroke: 'var(--tl-bg)',
          'stroke-width': 1.2
        }, gW);

        if (labeledIds.has(we.id)) {
          const lbl = el('text', {
            x: lx, y: this.margin.top + 12,
            'text-anchor': anchor,
            class: `world-label ${isSel ? 'is-selected' : ''}`
          }, gW);
          lbl.textContent = we.short;
        }
        el('title', {}, gW).textContent = `${we.title} (${we.approx ? 'c. ' : ''}${formatYear(we.year)}) — ${we.region}`;
        bindKeyboardButton(gW, `Contexto mundial: ${we.title} (${formatYear(we.year)})`, (e) => {
          e.stopPropagation();
          this.cb.onWorldEventClick?.(we);
        });
      }
    }

    // 6) Rótulos do Eixo Y (clicáveis para filtrar por cidade!)
    const gYAxis = el('g', { id: 'tl-yaxis' }, this.svg);
    for (const p of rows) {
      const y = yOf(p.id);
      const isFiltered = placeFilter === p.id;
      const gRow = el('g', {
        class: `tl-y-row ${isFiltered ? 'is-active' : ''}`,
        'data-clickable': '1',
        'data-place-id': p.id
      }, gYAxis);
      el('rect', {
        x: 4, y: y - 12, width: this.margin.left - 10, height: 24,
        fill: isFiltered ? '#fef3c7' : 'transparent', class: 'hit-area',
        stroke: isFiltered ? '#d97706' : 'none', rx: 5
      }, gRow);
      const labelTxt = el('text', {
        x: this.margin.left - 10, y: y + 4,
        'text-anchor': 'end',
        class: `tl-axis-y ${isFiltered ? 'is-active' : ''}`
      }, gRow);
      const maxChars = isNarrow ? (isProj ? 14 : 15) : (isProj ? 19 : 22);
      labelTxt.textContent = p.name.length > maxChars ? p.name.slice(0, maxChars - 1) + '…' : p.name;
      el('title', {}, gRow).textContent = `${p.label} — clique para filtrar por este local`;
      bindKeyboardButton(gRow, `${p.label} — filtrar eventos deste local`, () => this.cb.onPlaceClick(p.id));
    }

    // 7) Linhas de trajetória dos personagens
    const gLines = el('g', { id: 'tl-lines' }, gPlot);
    const eventsByChar = new Map();
    for (const ev of visibleEvents) {
      if (!eventsByChar.has(ev.charId)) eventsByChar.set(ev.charId, []);
      eventsByChar.get(ev.charId).push(ev);
    }

    for (const ch of visibleChars) {
      const evs = (eventsByChar.get(ch.id) || []).slice().sort((a, b) => a.year - b.year);
      if (evs.length < 2) continue;
      const isSpotlighted = !spotlightCharId || spotlightCharId === ch.id;
      const opacity = isSpotlighted ? 0.92 : 0.17;
      const strokeW = spotlightCharId === ch.id ? 3.2 : 2.1;

      for (let i = 1; i < evs.length; i++) {
        const a = evs[i - 1];
        const b = evs[i];
        const x1 = xOf(a.year), y1 = yOf(a.place);
        const x2 = xOf(b.year), y2 = yOf(b.place);
        const mx = (x1 + x2) / 2;
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)}, ${mx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        const isDashed = Boolean(b.dashed || b.source === 'tradition');
        el('path', {
          d, fill: 'none', stroke: ch.color, 'stroke-width': strokeW,
          'stroke-opacity': opacity, 'stroke-linecap': 'round',
          'stroke-dasharray': isDashed ? '5 4' : null
        }, gLines);
      }
    }

    // 8) Halos duplos de Encontros Históricos
    const gEnc = el('g', { id: 'tl-encounters' }, gPlot);
    for (const enc of visibleEncounters) {
      if (!yIndex.has(enc.place)) continue;
      const x = xOf(enc.year);
      const y = yOf(enc.place);
      const isDimmed = spotlightCharId && !enc.chars.includes(spotlightCharId);
      const g = el('g', {
        class: 'tl-enc-node', 'data-clickable': '1',
        opacity: isDimmed ? 0.22 : 1
      }, gEnc);
      el('circle', { cx: x, cy: y, r: 22, fill: 'transparent', class: 'hit-area' }, g);
      el('circle', { cx: x, cy: y, r: 12, fill: '#fef3c7', 'fill-opacity': 0.55, stroke: '#b45309', 'stroke-width': 1.4, 'stroke-dasharray': '2 2' }, g);
      el('circle', { cx: x, cy: y, r: 8.5, fill: '#fffbeb', stroke: '#92400e', 'stroke-width': 1.6 }, g);
      const cnt = el('text', { x, y: y + 3.2, 'text-anchor': 'middle', class: 'enc-count' }, g);
      cnt.textContent = String(enc.activeCount || enc.chars.length);
      el('title', {}, g).textContent = `${enc.title} (${formatYear(enc.year)})`;
      bindKeyboardButton(g, `${enc.title} (${formatYear(enc.year)}) — abrir encontro`, (e) => {
        e.stopPropagation();
        this.cb.onEncounterClick(enc);
      });
    }

    // 9) Nós clicáveis de eventos (com hit-area 44x44px)
    const gNodes = el('g', { id: 'tl-nodes' }, gPlot);
    for (const ev of visibleEvents) {
      if (!yIndex.has(ev.place)) continue;
      const x = xOf(ev.year);
      const y = yOf(ev.place);
      const isSelected = selectedEventKey === ev.key;
      const isPulsed = pulseKey === ev.key;
      const isDimmed = spotlightCharId && spotlightCharId !== ev.charId;

      const g = el('g', {
        class: `tl-node ${isSelected ? 'is-selected' : ''}`,
        'data-clickable': '1',
        opacity: isDimmed ? 0.17 : 1
      }, gNodes);

      // Hit-area acessível de 44x44px (r=22)
      el('circle', { cx: x, cy: y, r: 22, fill: 'transparent', class: 'hit-area' }, g);

      if (isPulsed || isSelected) {
        el('circle', {
          cx: x, cy: y, r: 12, fill: 'none',
          stroke: ev.color, 'stroke-width': 2.2,
          class: isPulsed ? 'pulse-ring' : 'selected-ring'
        }, g);
      }

      el('circle', {
        cx: x, cy: y, r: isSelected ? 6.4 : 4.6,
        fill: ev.source === 'tradition' ? 'var(--tl-bg)' : ev.color,
        stroke: ev.source === 'tradition' ? ev.color : 'var(--tl-bg)',
        'stroke-width': ev.source === 'tradition' ? 2.1 : 1.6
      }, g);

      el('title', {}, g).textContent = `${ev.charName} · ${ev.title} (${formatYear(ev.year)})`;
      bindKeyboardButton(g, `${ev.charName}: ${ev.title} (${formatYear(ev.year)})`, (e) => {
        e.stopPropagation();
        this.cb.onEventClick(ev);
      });
    }

    // Borda externa da área do gráfico
    el('rect', {
      x: this.margin.left, y: this.margin.top, width: plotW, height: plotH,
      fill: 'none', stroke: 'var(--tl-border)', 'stroke-width': 1, rx: 6, 'pointer-events': 'none'
    }, this.svg);
  }
}
