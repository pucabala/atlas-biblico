// js/share-card.js — Gerador client-side de Card Visual PNG (1080×1080 e 1080×1920) para WhatsApp Status e Stories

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

function rasterizeSvgElement(svgEl) {
  return new Promise((resolve) => {
    if (!svgEl) { resolve(null); return; }
    try {
      const rect = svgEl.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || 640));
      const h = Math.max(220, Math.round(rect.height || 400));
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(w));
      clone.setAttribute('height', String(h));

      // Inline estilos críticos para renderização fiel fora do DOM
      const textStyles = {
        'sea-label': 'font-family:Georgia,serif;font-size:10.5px;letter-spacing:2px;fill:#698594;font-style:italic;',
        'city-label': 'font-family:sans-serif;font-size:11px;font-weight:700;fill:#3b3126;paint-order:stroke;stroke:#f7f1e3;stroke-width:3px;',
        'marker-initials': 'font-family:sans-serif;font-size:9.5px;font-weight:800;fill:#ffffff;',
        'name-pill-text': 'font-family:sans-serif;font-size:10px;font-weight:700;fill:#fffdf8;',
        'cluster-text': 'font-family:sans-serif;font-size:10px;font-weight:800;fill:#fef3c7;',
        'tour-pin-num': 'font-family:sans-serif;font-size:9.5px;font-weight:800;fill:#fffbeb;',
        'tl-axis-x': 'font-family:sans-serif;font-size:10.5px;font-weight:600;fill:#695d4e;',
        'tl-axis-y': 'font-family:sans-serif;font-size:11px;font-weight:600;fill:#4a3f32;',
        'empire-label': 'font-family:sans-serif;font-size:10.5px;font-weight:700;fill:#4a3d2e;'
      };
      for (const [cls, css] of Object.entries(textStyles)) {
        clone.querySelectorAll(`.${cls}`).forEach(node => {
          const prev = node.getAttribute('style') || '';
          node.setAttribute('style', `${css}${prev}`);
        });
      }

      const xml = new XMLSerializer().serializeToString(clone);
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
  siteUrl = ''
} = {}) {
  const isStory = format === 'story';
  const W = 1080;
  const H = isStory ? 1920 : 1080;
  const out = canvas || document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  // Fundo editorial em pergaminho
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fbf7ef');
  bg.addColorStop(1, '#ede1ca');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Moldura externa terracota + filete interno
  ctx.strokeStyle = '#7a3b1f';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, W - 22, H - 22);
  ctx.strokeStyle = '#cbb795';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  const pad = 74;
  const innerW = W - pad * 2;
  let y = isStory ? 116 : 92;

  // Cabeçalho
  ctx.fillStyle = '#9a3412';
  ctx.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦ ATLAS BÍBLICO', pad, y);

  if (yearLabel) {
    const badgeText = empire ? `${yearLabel} · ${empire}` : yearLabel;
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const bw = Math.min(480, ctx.measureText(badgeText).width + 36);
    const bx = W - pad - bw;
    roundRect(ctx, bx, y - 22, bw, 44, 22);
    ctx.fillStyle = '#292118';
    ctx.fill();
    ctx.fillStyle = '#fbf7ef';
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
  ctx.fillStyle = '#d6e3e8';
  ctx.fillRect(pad, y, innerW, imgH);

  const svgImg = await rasterizeSvgElement(svgEl);
  if (svgImg && svgImg.naturalWidth > 0 && svgImg.naturalHeight > 0) {
    const scale = Math.max(innerW / svgImg.naturalWidth, imgH / svgImg.naturalHeight);
    const dw = svgImg.naturalWidth * scale;
    const dh = svgImg.naturalHeight * scale;
    ctx.drawImage(svgImg, pad + (innerW - dw) / 2, y + (imgH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#574a3c';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Linha do Tempo & Mapa Sincronizados', W / 2, y + imgH / 2);
    ctx.textAlign = 'left';
  }
  ctx.restore();
  roundRect(ctx, pad, y, innerW, imgH, 24);
  ctx.strokeStyle = '#b9a98e';
  ctx.lineWidth = 4;
  ctx.stroke();

  y += imgH + (isStory ? 66 : 44);

  // Personagem & Local
  if (charName || placeName) {
    ctx.beginPath();
    ctx.arc(pad + 10, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.fillStyle = '#574a3c';
    ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const meta = [charName, placeName].filter(Boolean).join(' · ');
    ctx.fillText(meta, pad + 32, y, innerW - 32);
    y += isStory ? 64 : 46;
  }

  // Título
  ctx.fillStyle = '#251f18';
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
    ctx.fillStyle = '#43382b';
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
    ctx.fillStyle = '#7c2d12';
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
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#7c2d12';
    ctx.fillText(refText, pad + 20, y + rh / 2, rw - 40);
  }

  // Rodapé discreto
  const footY = H - 68;
  ctx.strokeStyle = '#d4c3a4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, footY - 32);
  ctx.lineTo(W - pad, footY - 32);
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#695d4e';
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Explore interativo · 100% gratuito e offline', pad, footY);

  ctx.fillStyle = '#9a3412';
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
