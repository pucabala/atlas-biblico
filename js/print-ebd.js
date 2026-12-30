// js/print-ebd.js — Gerador de folha editorial imprimível (A4 / PDF) para Escola Bíblica Dominical (EBD) e células

function cleanDisplayUrl(siteUrl) {
  const cleaned = String(siteUrl || '')
    .replace(/^https?:\/\//i, '')
    .split('#')[0]
    .replace(/\/index\.html$/i, '');
  if (!cleaned || /^(localhost|127\.0\.0\.1|\[::1\])/i.test(cleaned)) {
    return 'pucabala.github.io/atlas-biblico';
  }
  return cleaned;
}

export function buildTourHandoutHtml({
  tour,
  coverIll = null,
  stepIllustrations = [],
  subplaces = {},
  placeMap = {},
  formatYear = (y) => String(y),
  qrSvg = '',
  siteUrl = '',
  escapeHtml = (s) => String(s ?? '')
}) {
  if (!tour) return '';
  const displayUrl = cleanDisplayUrl(siteUrl);
  const stepsHtml = (tour.steps || []).map((step, i) => {
    const sp = subplaces[step.subplace];
    const pl = placeMap[step.place];
    const locName = sp ? sp.name : (pl?.name || 'Terra Bíblica');
    const rawStepIll = stepIllustrations[i] || null;
    const stepIll = (rawStepIll && coverIll && rawStepIll.id === coverIll.id) ? null : rawStepIll;
    return `
      <li class="print-step">
        <div class="print-step-head">
          <strong>${escapeHtml(step.title)}</strong>
          <span>${escapeHtml(formatYear(step.year))} · ${escapeHtml(locName)}</span>
        </div>
        <div class="print-step-body">
          ${stepIll ? `<img class="print-step-thumb${stepIll.style === 'original' ? ' is-original-art' : ''}" src="${escapeHtml(stepIll.file)}" alt="${escapeHtml(stepIll.title)}" />` : ''}
          <p>${escapeHtml(step.text)}</p>
        </div>
      </li>
    `;
  }).join('');

  return `
    <article class="print-sheet">
      <header class="print-head">
        <div>
          <div class="print-eyebrow">Atlas Bíblico · Guia de Estudo (EBD &amp; Célula)</div>
          <h1>${escapeHtml(tour.title)}</h1>
          <p class="print-sub">${escapeHtml(tour.subtitle || '')}</p>
        </div>
        ${qrSvg ? `
          <div class="print-qr-box">
            <div class="print-qr-svg">${qrSvg}</div>
            <span>Abrir no mapa</span>
          </div>
        ` : ''}
      </header>
      ${coverIll ? `
        <figure class="print-cover">
          <img${coverIll.style === 'original' ? ' class="is-original-art"' : ''} src="${escapeHtml(coverIll.file)}" alt="${escapeHtml(coverIll.title)}" />
          <figcaption>${escapeHtml(coverIll.title)} — ${coverIll.style === 'original' ? 'Atlas Bíblico · Arte Original' : `${escapeHtml(coverIll.artist)}, ${coverIll.year} (${escapeHtml(coverIll.license || 'Domínio Público')})`}</figcaption>
        </figure>
      ` : ''}
      <section class="print-section">
        <h2>Roteiro passo a passo (${(tour.steps || []).length} etapas)</h2>
        <ol class="print-steps">${stepsHtml}</ol>
      </section>
      <section class="print-notes">
        <h2>Anotações da aula</h2>
        <div class="print-note-line"></div>
        <div class="print-note-line"></div>
        <div class="print-note-line"></div>
      </section>
      <footer class="print-foot">
        <span>Atlas Cronológico &amp; Geográfico da Bíblia</span>
        <span>${escapeHtml(displayUrl)}</span>
      </footer>
    </article>
  `;
}

export function buildEventHandoutHtml({
  ev,
  ch = null,
  placeName = '',
  empire = '',
  distanceSummary = '',
  ill = null,
  qrSvg = '',
  siteUrl = '',
  escapeHtml = (s) => String(s ?? ''),
  formatYear = (y) => String(y)
}) {
  if (!ev) return '';
  const displayUrl = cleanDisplayUrl(siteUrl);
  const yearText = `${ev.approx ? 'c. ' : ''}${formatYear(ev.year)}`;
  const charLabel = ch ? ch.name : (ev.charName || '');

  return `
    <article class="print-sheet">
      <header class="print-head">
        <div>
          <div class="print-eyebrow">Atlas Bíblico · Ficha de Estudo (EBD &amp; Célula)</div>
          <h1>${escapeHtml(ev.title)}</h1>
          <p class="print-sub">${escapeHtml(charLabel)}${charLabel ? ' · ' : ''}${escapeHtml(yearText)}</p>
        </div>
        ${qrSvg ? `
          <div class="print-qr-box">
            <div class="print-qr-svg">${qrSvg}</div>
            <span>Ver no mapa</span>
          </div>
        ` : ''}
      </header>
      ${ill ? `
        <figure class="print-cover">
          <img${ill.style === 'original' ? ' class="is-original-art"' : ''} src="${escapeHtml(ill.file)}" alt="${escapeHtml(ill.title)}" />
          <figcaption>${escapeHtml(ill.title)} — ${ill.style === 'original' ? 'Atlas Bíblico · Arte Original' : `${escapeHtml(ill.artist)}, ${ill.year} (${escapeHtml(ill.license || 'Domínio Público')})`}</figcaption>
        </figure>
      ` : ''}
      <section class="print-section">
        <p class="print-lead">${escapeHtml(ev.desc)}</p>
        <dl class="print-meta">
          <div><dt>Local exato</dt><dd>${escapeHtml(placeName || '—')}</dd></div>
          <div><dt>Referência bíblica</dt><dd>${escapeHtml(ev.ref || '—')}</dd></div>
          <div><dt>Império vigente</dt><dd>${escapeHtml(empire || '—')}</dd></div>
          ${distanceSummary ? `<div><dt>Deslocamento</dt><dd>${escapeHtml(distanceSummary)}</dd></div>` : ''}
          <div><dt>Fonte</dt><dd>${ev.source === 'tradition' ? 'Tradição Histórica' : 'Texto Bíblico'}</dd></div>
        </dl>
      </section>
      <section class="print-notes">
        <h2>Perguntas para discussão / anotações</h2>
        <div class="print-note-line"></div>
        <div class="print-note-line"></div>
        <div class="print-note-line"></div>
        <div class="print-note-line"></div>
      </section>
      <footer class="print-foot">
        <span>Atlas Cronológico &amp; Geográfico da Bíblia</span>
        <span>${escapeHtml(displayUrl)}</span>
      </footer>
    </article>
  `;
}

export function printHandoutInContainer(containerEl, html, printFn = () => window.print()) {
  if (!containerEl || !html) return false;
  containerEl.innerHTML = html;
  printFn();
  return true;
}
