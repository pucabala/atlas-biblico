// js/compare-ui.js — Controlador de UI do comparador "Quem Viveu Junto?" (Sincronismo Bíblico)

import { CHARACTERS } from '../data/characters.js';
import { compareCharacters } from './compare.js';
import { formatYear } from './timeline.js';

export function createCompareController({ $, escapeHtml, showOverlay, hideOverlay, onApplyComparison, onOpenComparisonCard }) {
  function populateSelects() {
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

  function renderResult() {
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
          <button type="button" class="btn btn-xs" id="btn-compare-card">Gerar Card PNG</button>
          <button type="button" class="btn btn-xs btn-accent" id="btn-compare-apply">Ver os dois juntos no Mapa →</button>
        </div>
      </div>
    `;

    $('btn-compare-card')?.addEventListener('click', () => {
      hideOverlay('compare-modal', false);
      onOpenComparisonCard?.(res);
    });
    $('btn-compare-apply')?.addEventListener('click', () => {
      hideOverlay('compare-modal', false);
      onApplyComparison?.(res);
    });
  }

  function open(returnFocus = document.activeElement) {
    populateSelects();
    renderResult();
    showOverlay('compare-modal', '#compare-char-a', returnFocus);
  }

  function applyPair(charAId, charBId) {
    populateSelects();
    if ($('compare-char-a')) $('compare-char-a').value = charAId;
    if ($('compare-char-b')) $('compare-char-b').value = charBId;
    renderResult();
  }

  return { populateSelects, renderResult, open, applyPair };
}
