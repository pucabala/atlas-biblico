// js/share-card.js — Gerador client-side de Card Visual PNG (1080×1080 e 1080×1920) para WhatsApp Status e Stories

export const CARD_THEMES = {
  light: {
    bgStart: '#faf6ee',
    bgEnd: '#efe6d5',
    borderOuter: '#8c2f14',
    borderInner: '#cfc1a8',
    ink: '#221b14',
    desc: '#3e3429',
    muted: '#635547',
    footerMuted: '#6c5f50',
    accent: '#8c2f14',
    badgeBg: '#221b14',
    badgeInk: '#faf6ee',
    mapFallback: '#d6e3e8',
    mapFrame: '#c4b49a',
    distance: '#7a2b13',
    refBg: '#f4ebd7',
    refStroke: '#c59247',
    refInk: '#6e400f',
    footerLine: '#d6c8b0',
    seaLabel: '#607c8b',
    cityInk: '#2f261d',
    cityActive: '#8c2f14',
    cityHalo: '#faf6ee',
    tlAxisX: '#6c5f50',
    tlAxisY: '#3f352a',
    empireLabel: '#3d3225',
    intertestLabel: '#786b59',
    worldLabel: '#334155',
    encCount: '#6e400f',
    compassN: '#8c2f14',
    svgVars: {
      '--tl-bg': '#faf6ee',
      '--tl-band-alt': '#ebe3d3',
      '--tl-grid': '#dcd0bc',
      '--tl-grid-v': '#e0d5c2',
      '--tl-border': '#d3c5ad',
      '--map-sea-1': '#dde7ea',
      '--map-sea-2': '#cddbe0',
      '--map-land': '#f1e9d7',
      '--map-land-stroke': '#b5a488',
      '--map-coast-halo': '#b6cbd3',
      '--map-grid': '#adc0c8',
      '--map-lake': '#c2d6de',
      '--map-river': '#84a6b5',
      '--route-halo': '#f6efe0',
      '--city-halo': '#f6efe0',
      '--city-ink': '#2f261d',
      '--map-fertile': '#cbd6b8',
      '--map-desert': '#ead8b8',
      '--map-mountain': '#cfc0a8',
      '--map-ridge': '#8a7860',
      '--map-road': '#9e6b43',
      '--map-region-ink': '#6a5a47',
      '--map-coord-ink': '#7d6f5d'
    }
  },
  dark: {
    bgStart: '#1e1915',
    bgEnd: '#13100d',
    borderOuter: '#d48824',
    borderInner: '#473a2c',
    ink: '#f1e9db',
    desc: '#e0d4c0',
    muted: '#bfa98f',
    footerMuted: '#a99984',
    accent: '#e09a36',
    badgeBg: '#2e2315',
    badgeInk: '#f4d9a6',
    mapFallback: '#13212a',
    mapFrame: '#4e4133',
    distance: '#e9b057',
    refBg: '#2d2214',
    refStroke: '#b97b25',
    refInk: '#f4d9a6',
    footerLine: '#382e24',
    seaLabel: '#88a9ba',
    cityInk: '#ede3d2',
    cityActive: '#e9b057',
    cityHalo: '#1a1612',
    tlAxisX: '#a99984',
    tlAxisY: '#ddd0bc',
    empireLabel: '#f1e9db',
    intertestLabel: '#a99984',
    worldLabel: '#cbd5e1',
    encCount: '#f4d9a6',
    compassN: '#e9b057',
    svgVars: {
      '--tl-bg': '#1a1612',
      '--tl-band-alt': '#241e18',
      '--tl-grid': '#362d23',
      '--tl-grid-v': '#2e261d',
      '--tl-border': '#43372b',
      '--map-sea-1': '#16242d',
      '--map-sea-2': '#101c24',
      '--map-land': '#2a231b',
      '--map-land-stroke': '#5a4b39',
      '--map-coast-halo': '#20333f',
      '--map-grid': '#314653',
      '--map-lake': '#1c3441',
      '--map-river': '#496f80',
      '--route-halo': '#1a1612',
      '--city-halo': '#1a1612',
      '--city-ink': '#ede3d2',
      '--map-fertile': '#273626',
      '--map-desert': '#3b2f21',
      '--map-mountain': '#41372c',
      '--map-ridge': '#87755f',
      '--map-road': '#b48450',
      '--map-region-ink': '#9c8c77',
      '--map-coord-ink': '#847563'
    }
  }
};

export function resolveSvgCssVars(xml, varsMap = {}) {
  return String(xml || '').replace(/var\(\s*(--[a-z0-9-]+)\s*\)/gi, (match, name) => {
    const val = varsMap[name];
    return val ? val : match;
  });
}

function getResolvedVars(themeName) {
  const palette = CARD_THEMES[themeName] || CARD_THEMES.light;
  const varsMap = { ...palette.svgVars };
  try {
    const domTheme = document?.documentElement?.dataset?.theme === 'dark' ? 'dark' : 'light';
    if (typeof getComputedStyle === 'function' && domTheme === themeName) {
      const cs = getComputedStyle(document.documentElement);
      for (const key of Object.keys(varsMap)) {
        const live = cs.getPropertyValue(key).trim();
        if (live) varsMap[key] = live;
      }
    }
  } catch (_) {}
  return varsMap;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) {
    const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const remaining = words.slice(used).join(' ');
    let last = remaining || current;
    while (ctx.measureText(last).width > maxWidth && last.length > 3) {
      last = `${last.slice(0, -2)}…`;
    }
    lines.push(last);
  }
  return lines.slice(0, maxLines);
}

function rasterizeSvgElement(svgEl, theme = 'light') {
  return new Promise((resolve) => {
    if (!svgEl) { resolve(null); return; }
    try {
      const palette = CARD_THEMES[theme] || CARD_THEMES.light;
      const varsMap = getResolvedVars(theme);
      const rect = svgEl.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 640));
      const h = Math.max(220, Math.round(rect.height || 400));
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(w));
      clone.setAttribute('height', String(h));

      // Inline estilos críticos para renderização fiel fora do DOM (claro/escuro)
      const textStyles = {
        'sea-label': `font-family:Georgia,serif;font-size:10.5px;letter-spacing:2px;fill:${palette.seaLabel};font-style:italic;opacity:${theme === 'dark' ? '0.85' : '0.72'};`,
        'city-label': `font-family:sans-serif;font-size:11px;font-weight:700;fill:${palette.cityInk};paint-order:stroke;stroke:${palette.cityHalo};stroke-width:3px;stroke-linejoin:round;`,
        'city-label.is-active': `font-family:sans-serif;font-size:11px;font-weight:700;fill:${palette.cityActive};paint-order:stroke;stroke:${palette.cityHalo};stroke-width:3px;stroke-linejoin:round;`,
        'marker-initials': 'font-family:sans-serif;font-size:9.5px;font-weight:800;fill:#ffffff;',
        'name-pill-text': 'font-family:sans-serif;font-size:10px;font-weight:700;fill:#fffdf8;',
        'cluster-text': 'font-family:sans-serif;font-size:10px;font-weight:800;fill:#fef3c7;',
        'tour-pin-num': 'font-family:sans-serif;font-size:9.5px;font-weight:800;fill:#fffbeb;',
        'tl-axis-x': `font-family:sans-serif;font-size:10.5px;font-weight:600;fill:${palette.tlAxisX};`,
        'tl-axis-y': `font-family:sans-serif;font-size:11px;font-weight:600;fill:${palette.tlAxisY};`,
        'empire-label': `font-family:sans-serif;font-size:10.5px;font-weight:700;fill:${palette.empireLabel};`,
        'intertest-label': `font-family:sans-serif;font-size:10.5px;font-style:italic;fill:${palette.intertestLabel};`,
        'world-label': `font-family:sans-serif;font-size:9.5px;font-weight:700;fill:${palette.worldLabel};paint-order:stroke;stroke:${varsMap['--tl-bg']};stroke-width:2.5px;`,
        'enc-count': `font-family:sans-serif;font-size:9.5px;font-weight:800;fill:${palette.encCount};`,
        'compass-n': `font-family:sans-serif;font-size:9px;font-weight:800;fill:${palette.compassN};`,
        'region-label': `font-family:Georgia,serif;font-size:9.5px;font-weight:600;letter-spacing:1.5px;fill:${varsMap['--map-region-ink']};font-style:italic;opacity:0.72;`,
        'region-label.is-macro': `font-family:Georgia,serif;font-size:10.5px;font-weight:600;letter-spacing:2px;fill:${varsMap['--map-region-ink']};font-style:italic;opacity:0.68;`,
        'city-label.is-capital': `font-family:sans-serif;font-size:11.5px;font-weight:700;fill:${palette.cityInk};paint-order:stroke;stroke:${palette.cityHalo};stroke-width:3px;stroke-linejoin:round;`,
        'map-coord-label': `font-family:sans-serif;font-size:9px;font-weight:600;fill:${varsMap['--map-coord-ink']};opacity:0.72;`,
        'map-scale-text': `font-family:sans-serif;font-size:9px;font-weight:700;fill:${palette.cityInk};opacity:0.78;paint-order:stroke;stroke:${varsMap['--tl-bg']};stroke-width:2px;`
      };
      for (const [selector, css] of Object.entries(textStyles)) {
        clone.querySelectorAll(`.${selector}`).forEach(node => {
          const prev = node.getAttribute('style') || '';
          node.setAttribute('style', `${css}${prev}`);
        });
      }

      const rawXml = new XMLSerializer().serializeToString(clone);
      const xml = resolveSvgCssVars(rawXml, varsMap);
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    } catch (_) {
      resolve(null);
    }
  });
}

export function computeCardMediaLayout(format = 'square', hasIllustration = false, innerW = 932) {
  const isStory = format === 'story';
  const imgH = isStory ? 900 : 466;
  if (!hasIllustration) {
    return {
      mode: 'map_only',
      totalH: imgH,
      map: { x: 0, y: 0, w: innerW, h: imgH },
      illustration: null
    };
  }
  if (isStory) {
    const gap = 18;
    const illH = 490;
    const mapH = imgH - illH - gap;
    return {
      mode: 'stacked',
      totalH: imgH,
      illustration: { x: 0, y: 0, w: innerW, h: illH },
      map: { x: 0, y: illH + gap, w: innerW, h: mapH }
    };
  }
  const gap = 16;
  const illW = Math.round((innerW - gap) * 0.42);
  const mapW = innerW - gap - illW;
  return {
    mode: 'split',
    totalH: imgH,
    illustration: { x: 0, y: 0, w: illW, h: imgH },
    map: { x: illW + gap, y: 0, w: mapW, h: imgH }
  };
}

function loadRasterImage(url) {
  return new Promise((resolve) => {
    if (!url) { resolve(null); return; }
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), 4000);
    try {
      const img = new Image();
      img.onload = () => { clearTimeout(timer); finish(img); };
      img.onerror = () => { clearTimeout(timer); finish(null); };
      img.src = url;
    } catch (_) {
      clearTimeout(timer);
      finish(null);
    }
  });
}

function drawCoverImage(ctx, img, x, y, w, h, focalY = 0.3) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) * Math.max(0, Math.min(1, focalY));
  ctx.drawImage(img, dx, dy, dw, dh);
}

export async function renderShareCardCanvas({
  canvas = null,
  format = 'square',
  title = 'Atlas Bíblico',
  charName = '',
  yearLabel = '',
  empire = '',
  placeName = '',
  desc = '',
  ref = '',
  distanceText = '',
  svgEl = null,
  illustrationUrl = '',
  illustrationTitle = '',
  illustrationCredit = '',
  illustrationFocalY = 0.3,
  includeIllustration = true,
  accentColor = '#9a3412',
  siteUrl = '',
  theme = ''
} = {}) {
  const resolvedTheme = (theme === 'dark' || theme === 'light')
    ? theme
    : (typeof document !== 'undefined' && document.documentElement?.dataset?.theme === 'dark' ? 'dark' : 'light');
  const palette = CARD_THEMES[resolvedTheme];
  const isStory = format === 'story';
  const W = 1080;
  const H = isStory ? 1920 : 1080;
  const out = canvas || document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  // Fundo editorial conforme tema ativo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, palette.bgStart);
  bg.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Moldura editorial fina (estética de prancha/pôster)
  ctx.strokeStyle = palette.borderInner;
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.strokeStyle = palette.borderOuter;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 30);
  ctx.lineTo(W - 30, 30);
  ctx.stroke();

  const pad = 74;
  const innerW = W - pad * 2;
  let y = isStory ? 116 : 88;

  // Emblema cartográfico autoral desenhado em Canvas + wordmark
  const cx = pad + 14;
  ctx.save();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y - 9);
  ctx.lineTo(cx, y + 9);
  ctx.moveTo(cx - 9, y);
  ctx.lineTo(cx + 9, y);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(cx, y - 7);
  ctx.lineTo(cx + 3.4, y);
  ctx.lineTo(cx, y + 7);
  ctx.lineTo(cx - 3.4, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = palette.accent;
  ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('ATLAS BÍBLICO', pad + 40, y);

  if (yearLabel) {
    const badgeText = empire ? `${yearLabel} · ${empire}` : yearLabel;
    ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const bw = Math.min(480, ctx.measureText(badgeText).width + 36);
    const bx = W - pad - bw;
    roundRect(ctx, bx, y - 20, bw, 40, 20);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeInk;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, bx + bw / 2, y, bw - 20);
    ctx.textAlign = 'left';
  }

  y += isStory ? 70 : 48;

  // Quadro visual editorial (gravura de Doré opcional + recorte do mapa/linha do tempo)
  const [svgImg, illImg] = await Promise.all([
    rasterizeSvgElement(svgEl, resolvedTheme),
    (includeIllustration && illustrationUrl) ? loadRasterImage(illustrationUrl) : Promise.resolve(null)
  ]);
  const hasIll = Boolean(illImg && illImg.naturalWidth > 0);
  const mediaLayout = computeCardMediaLayout(format, hasIll, innerW);
  const imgH = mediaLayout.totalH;

  if (mediaLayout.illustration) {
    const ib = mediaLayout.illustration;
    const ix = pad + ib.x;
    const iy = y + ib.y;
    roundRect(ctx, ix, iy, ib.w, ib.h, 16);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = resolvedTheme === 'dark' ? '#1c1713' : '#e9dfd0';
    ctx.fillRect(ix, iy, ib.w, ib.h);
    const parsedFocal = typeof illustrationFocalY === 'string'
      ? (parseFloat(illustrationFocalY) / 100)
      : Number(illustrationFocalY);
    const safeFocal = Number.isFinite(parsedFocal) ? parsedFocal : 0.3;
    ctx.filter = resolvedTheme === 'dark'
      ? 'grayscale(1) sepia(0.24) brightness(0.9) contrast(1.06)'
      : 'grayscale(1) sepia(0.18) contrast(1.04)';
    drawCoverImage(ctx, illImg, ix, iy, ib.w, ib.h, safeFocal);
    ctx.filter = 'none';
    const creditGrad = ctx.createLinearGradient(0, iy + ib.h - 56, 0, iy + ib.h);
    creditGrad.addColorStop(0, 'rgba(20, 15, 11, 0)');
    creditGrad.addColorStop(1, 'rgba(20, 15, 11, 0.74)');
    ctx.fillStyle = creditGrad;
    ctx.fillRect(ix, iy + ib.h - 56, ib.w, 56);
    ctx.fillStyle = 'rgba(248, 243, 232, 0.94)';
    ctx.font = '600 15px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(illustrationCredit || 'Gravura Clássica · Domínio Público', ix + ib.w - 14, iy + ib.h - 10, ib.w - 28);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.restore();
    roundRect(ctx, ix, iy, ib.w, ib.h, 16);
    ctx.strokeStyle = palette.mapFrame;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const mb = mediaLayout.map;
  const mx = pad + mb.x;
  const my = y + mb.y;
  roundRect(ctx, mx, my, mb.w, mb.h, hasIll ? 16 : 18);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.mapFallback;
  ctx.fillRect(mx, my, mb.w, mb.h);
  if (svgImg && svgImg.naturalWidth > 0 && svgImg.naturalHeight > 0) {
    drawCoverImage(ctx, svgImg, mx, my, mb.w, mb.h, 0.5);
  } else {
    ctx.fillStyle = palette.muted;
    ctx.font = '500 28px "Newsreader", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Linha do Tempo & Mapa Sincronizados', mx + mb.w / 2, my + mb.h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }
  ctx.restore();
  roundRect(ctx, mx, my, mb.w, mb.h, hasIll ? 16 : 18);
  ctx.strokeStyle = palette.mapFrame;
  ctx.lineWidth = 2;
  ctx.stroke();

  y += imgH + (isStory ? 62 : 42);

  // Personagem & Local (caixa alta editorial)
  if (charName || placeName) {
    ctx.beginPath();
    ctx.arc(pad + 8, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.fillStyle = palette.muted;
    ctx.font = '700 21px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const meta = [charName, placeName].filter(Boolean).join('  ·  ').toUpperCase();
    ctx.fillText(meta, pad + 26, y, innerW - 26);
    y += isStory ? 54 : 38;
  }

  // Título em serifa editorial
  ctx.fillStyle = palette.ink;
  ctx.font = isStory ? '600 64px "Newsreader", Georgia, "Times New Roman", serif' : '600 50px "Newsreader", Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'top';
  const titleLines = wrapText(ctx, title, innerW, 2);
  for (const line of titleLines) {
    ctx.fillText(line, pad, y);
    y += isStory ? 74 : 58;
  }
  y += isStory ? 18 : 10;

  // Descrição
  if (desc) {
    ctx.fillStyle = palette.desc;
    ctx.font = isStory ? '400 31px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '400 25px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const descLines = wrapText(ctx, desc, innerW, isStory ? 4 : 3);
    for (const line of descLines) {
      ctx.fillText(line, pad, y);
      y += isStory ? 44 : 35;
    }
    y += isStory ? 20 : 12;
  }

  // Equivalência brasileira de distância (com travessão editorial)
  if (distanceText) {
    ctx.fillStyle = palette.distance;
    ctx.font = isStory ? '600 25px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '600 21px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const dLines = wrapText(ctx, `— ${distanceText}`, innerW, 2);
    for (const line of dLines) {
      ctx.fillText(line, pad, y);
      y += isStory ? 34 : 28;
    }
    y += 14;
  }

  // Referência bíblica sóbria (sem emoji)
  if (ref) {
    ctx.font = isStory ? '600 24px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '600 20px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    const rw = Math.min(innerW, ctx.measureText(ref).width + 38);
    const rh = isStory ? 50 : 42;
    roundRect(ctx, pad, y, rw, rh, 8);
    ctx.fillStyle = palette.refBg;
    ctx.fill();
    ctx.strokeStyle = palette.refStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = palette.refInk;
    ctx.fillText(ref, pad + 19, y + rh / 2, rw - 38);
  }

  // Rodapé limpo (sem URL técnica local)
  const footY = H - 68;
  ctx.strokeStyle = palette.footerLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, footY - 30);
  ctx.lineTo(W - pad, footY - 30);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.footerMuted;
  ctx.font = '500 20px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Cartografia & Cronologia Bíblica', pad, footY);

  const cleanedUrl = String(siteUrl || '')
    .replace(/^https?:\/\//i, '')
    .split('#')[0]
    .split('?')[0]
    .replace(/\/index\.html$/i, '')
    .replace(/\/$/, '');
  const isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(cleanedUrl);
  const displayUrl = (!cleanedUrl || isLocalHost) ? 'Gratuito e Offline' : cleanedUrl;

  ctx.fillStyle = palette.accent;
  ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(displayUrl, W - pad, footY, 440);
  ctx.textAlign = 'left';

  return out;
}

export function downloadCanvasPng(canvas, filename = 'atlas-biblico.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function canNativeShareFiles() {
  try {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
    const probe = new File([''], 'atlas.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch (_) {
    return false;
  }
}

export function buildWhatsAppShareUrl(text, url = '') {
  const cleanText = String(text || '').trim();
  const cleanUrl = String(url || '').trim();
  const payload = cleanUrl ? `${cleanText}\n${cleanUrl}` : cleanText;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(payload)}`;
}

export async function shareCanvasPng(canvas, { title = 'Atlas Bíblico', text = '', filename = 'atlas-biblico.png' } = {}) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
    await navigator.share({ title, text, files: [file] });
    return true;
  }
  downloadCanvasPng(canvas, filename);
  return false;
}
