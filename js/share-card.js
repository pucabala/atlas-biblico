// js/share-card.js — Gerador client-side de Card Visual PNG (1080×1080 e 1080×1920) para WhatsApp Status e Stories

export const CARD_THEMES = {
  light: {
    bgStart: '#fbf7ef',
    bgEnd: '#ede1ca',
    borderOuter: '#7a3b1f',
    borderInner: '#cbb795',
    ink: '#251f18',
    desc: '#43382b',
    muted: '#574a3c',
    footerMuted: '#695d4e',
    accent: '#9a3412',
    badgeBg: '#292118',
    badgeInk: '#fbf7ef',
    mapFallback: '#d6e3e8',
    mapFrame: '#b9a98e',
    distance: '#7c2d12',
    refBg: '#fef3c7',
    refStroke: '#d97706',
    refInk: '#7c2d12',
    footerLine: '#d4c3a4',
    seaLabel: '#698594',
    cityInk: '#3b3126',
    cityActive: '#9a3412',
    cityHalo: '#f7f1e3',
    tlAxisX: '#695d4e',
    tlAxisY: '#4a3f32',
    empireLabel: '#4a3d2e',
    intertestLabel: '#7c6f5d',
    worldLabel: '#334155',
    encCount: '#78350f',
    compassN: '#9a3412',
    svgVars: {
      '--tl-bg': '#fbf7ef',
      '--tl-band-alt': '#efe7d8',
      '--tl-grid': '#dfd4c1',
      '--tl-grid-v': '#e3d8c5',
      '--tl-border': '#d6c8b0',
      '--map-sea-1': '#dfe9ed',
      '--map-sea-2': '#d2e0e6',
      '--map-land': '#f3ebd9',
      '--map-land-stroke': '#b9a98e',
      '--map-coast-halo': '#bdd0d9',
      '--map-grid': '#b8cad1',
      '--map-lake': '#c8dce4',
      '--map-river': '#8fb1bf',
      '--route-halo': '#f7f1e3',
      '--city-halo': '#f7f1e3',
      '--city-ink': '#3b3126'
    }
  },
  dark: {
    bgStart: '#211c16',
    bgEnd: '#14100c',
    borderOuter: '#d97706',
    borderInner: '#4b3d2e',
    ink: '#f3ebdd',
    desc: '#e2d6c3',
    muted: '#c4b49c',
    footerMuted: '#b6a690',
    accent: '#f59e0b',
    badgeBg: '#3a2a14',
    badgeInk: '#fde68a',
    mapFallback: '#14232c',
    mapFrame: '#5f4f3c',
    distance: '#fbbf24',
    refBg: '#3a2a14',
    refStroke: '#d97706',
    refInk: '#fde68a',
    footerLine: '#43372a',
    seaLabel: '#8fb1c2',
    cityInk: '#ede3d2',
    cityActive: '#fbbf24',
    cityHalo: '#1e1914',
    tlAxisX: '#b6a690',
    tlAxisY: '#dfd2be',
    empireLabel: '#f3ebdd',
    intertestLabel: '#b6a690',
    worldLabel: '#cbd5e1',
    encCount: '#fef3c7',
    compassN: '#fbbf24',
    svgVars: {
      '--tl-bg': '#1e1914',
      '--tl-band-alt': '#28211a',
      '--tl-grid': '#3b3126',
      '--tl-grid-v': '#322a20',
      '--tl-border': '#473b2e',
      '--map-sea-1': '#182730',
      '--map-sea-2': '#121f27',
      '--map-land': '#2d261d',
      '--map-land-stroke': '#5f4f3c',
      '--map-coast-halo': '#213440',
      '--map-grid': '#344a57',
      '--map-lake': '#1e3744',
      '--map-river': '#4c7385',
      '--route-halo': '#1e1914',
      '--city-halo': '#1e1914',
      '--city-ink': '#ede3d2'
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
        'compass-n': `font-family:sans-serif;font-size:9px;font-weight:800;fill:${palette.compassN};`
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

  // Moldura externa + filete interno
  ctx.strokeStyle = palette.borderOuter;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, W - 22, H - 22);
  ctx.strokeStyle = palette.borderInner;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  const pad = 74;
  const innerW = W - pad * 2;
  let y = isStory ? 116 : 92;

  // Cabeçalho
  ctx.fillStyle = palette.accent;
  ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦ ATLAS BÍBLICO', pad, y);

  if (yearLabel) {
    const badgeText = empire ? `${yearLabel} · ${empire}` : yearLabel;
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const bw = Math.min(480, ctx.measureText(badgeText).width + 36);
    const bx = W - pad - bw;
    roundRect(ctx, bx, y - 22, bw, 44, 22);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeInk;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, bx + bw / 2, y, bw - 20);
    ctx.textAlign = 'left';
  }

  y += isStory ? 74 : 50;

  // Quadro do mapa / linha do tempo
  const imgH = isStory ? 860 : 450;
  roundRect(ctx, pad, y, innerW, imgH, 24);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = palette.mapFallback;
  ctx.fillRect(pad, y, innerW, imgH);

  const svgImg = await rasterizeSvgElement(svgEl, resolvedTheme);
  if (svgImg && svgImg.naturalWidth > 0 && svgImg.naturalHeight > 0) {
    const scale = Math.max(innerW / svgImg.naturalWidth, imgH / svgImg.naturalHeight);
    const dw = svgImg.naturalWidth * scale;
    const dh = svgImg.naturalHeight * scale;
    ctx.drawImage(svgImg, pad + (innerW - dw) / 2, y + (imgH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = palette.muted;
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Linha do Tempo & Mapa Sincronizados', W / 2, y + imgH / 2);
    ctx.textAlign = 'left';
  }
  ctx.restore();
  roundRect(ctx, pad, y, innerW, imgH, 24);
  ctx.strokeStyle = palette.mapFrame;
  ctx.lineWidth = 4;
  ctx.stroke();

  y += imgH + (isStory ? 66 : 44);

  // Personagem & Local
  if (charName || placeName) {
    ctx.beginPath();
    ctx.arc(pad + 10, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.fillStyle = palette.muted;
    ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const meta = [charName, placeName].filter(Boolean).join(' · ');
    ctx.fillText(meta, pad + 32, y, innerW - 32);
    y += isStory ? 64 : 46;
  }

  // Título
  ctx.fillStyle = palette.ink;
  ctx.font = isStory ? '700 62px Georgia, "Times New Roman", serif' : '700 48px Georgia, "Times New Roman", serif';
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
    ctx.font = isStory ? '400 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '400 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const descLines = wrapText(ctx, desc, innerW, isStory ? 4 : 3);
    for (const line of descLines) {
      ctx.fillText(line, pad, y);
      y += isStory ? 44 : 36;
    }
    y += isStory ? 20 : 12;
  }

  // Equivalência brasileira de distância
  if (distanceText) {
    ctx.fillStyle = palette.distance;
    ctx.font = isStory ? '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const dLines = wrapText(ctx, `↔ ${distanceText}`, innerW, 2);
    for (const line of dLines) {
      ctx.fillText(line, pad, y);
      y += isStory ? 34 : 28;
    }
    y += 14;
  }

  // Referência bíblica em pílula
  if (ref) {
    ctx.font = isStory ? '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' : '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    const refText = `📖 ${ref}`;
    const rw = Math.min(innerW, ctx.measureText(refText).width + 40);
    const rh = isStory ? 54 : 46;
    roundRect(ctx, pad, y, rw, rh, rh / 2);
    ctx.fillStyle = palette.refBg;
    ctx.fill();
    ctx.strokeStyle = palette.refStroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = palette.refInk;
    ctx.fillText(refText, pad + 20, y + rh / 2, rw - 40);
  }

  // Rodapé discreto
  const footY = H - 68;
  ctx.strokeStyle = palette.footerLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, footY - 32);
  ctx.lineTo(W - pad, footY - 32);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.footerMuted;
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Explore interativo · 100% gratuito e offline', pad, footY);

  ctx.fillStyle = palette.accent;
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'right';
  const displayUrl = siteUrl ? siteUrl.replace(/^https?:\/\//, '').split('#')[0] : 'Atlas Bíblico';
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
