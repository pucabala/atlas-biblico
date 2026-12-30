// js/quiz-ui.js — Controlador de UI do Desafio Diário Bíblico (com mini-mapa SVG interativo A–D e miniatura Doré)

import { WORLD_LAND, WORLD_LAKES } from '../data/world-map.js';
import { lonLatToWorld } from './map.js';
import {
  QUIZ_THEMES,
  buildQuizRoomParam,
  getLocalDateKey,
  getChallengeNumber,
  generateThemedQuiz,
  formatQuizShareText
} from './daily-quiz.js';

export function renderQuizMiniMapSvg(mapChoices, escapeHtml = (s) => String(s ?? '')) {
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

export function createQuizController({
  $,
  escapeHtml,
  iconSvg,
  quizStore,
  progressStore,
  getIllustrationForEvent,
  onShowEventKey,
  showOverlay,
  hideOverlay,
  notifyNewBadges,
  showToast
}) {
  let quizSession = null;
  let activeThemeId = 'daily';
  let activeDateKey = getLocalDateKey();

  function getThemeMeta(themeId) {
    return QUIZ_THEMES.find(t => t.id === themeId) || QUIZ_THEMES[0];
  }

  function getRoomUrl(themeId, dateKey) {
    const baseUrl = window.location.href.split('#')[0];
    const token = buildQuizRoomParam(themeId, dateKey);
    return token ? `${baseUrl}#quiz=${token}` : baseUrl;
  }

  function renderThemeBar(selectedId) {
    return `
      <div class="quiz-theme-bar" role="group" aria-label="Temas do desafio">
        ${QUIZ_THEMES.map(t => `
          <button type="button" class="quiz-theme-chip ${t.id === selectedId ? 'is-active' : ''}" data-quiz-theme="${escapeHtml(t.id)}" aria-pressed="${t.id === selectedId ? 'true' : 'false'}" title="${escapeHtml(t.label)}">${escapeHtml(t.short)}</button>
        `).join('')}
      </div>
    `;
  }

  function wireThemeBar(container) {
    container.querySelectorAll('[data-quiz-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextTheme = btn.dataset.quizTheme || 'daily';
        if (nextTheme === 'daily') open(false);
        else openThemeRoom(nextTheme, activeDateKey);
      });
    });
  }

  async function copyRoomLink(themeId, dateKey) {
    const url = getRoomUrl(themeId, dateKey);
    const meta = getThemeMeta(themeId);
    const msg = themeId === 'daily'
      ? `Link do Atlas Bíblico copiado!`
      : `Link da sala «${meta.label}» copiado para o grupo!`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(msg);
    } catch (_) {
      showToast(url);
    }
  }

  function open(forcePractice = false) {
    activeThemeId = 'daily';
    activeDateKey = getLocalDateKey();
    const saved = !forcePractice ? quizStore.getEntry(activeDateKey) : null;
    if (saved) {
      renderSummary(saved, activeDateKey, false, 'daily');
      showOverlay('quiz-modal', '#btn-quiz-share', $('btn-quiz'));
      return;
    }
    const salt = forcePractice ? `practice-${Date.now()}-${Math.random()}` : '';
    quizSession = {
      themeId: 'daily',
      dateKey: activeDateKey,
      practice: forcePractice,
      questions: generateThemedQuiz('daily', activeDateKey, salt),
      idx: 0,
      results: [],
      answered: false,
      startedAt: Date.now()
    };
    renderQuestion();
    showOverlay('quiz-modal', '#quiz-body button.quiz-opt, #quiz-body button', $('btn-quiz'));
  }

  function openThemeRoom(themeId, dateKey = getLocalDateKey(), forcePractice = false) {
    const meta = getThemeMeta(themeId);
    if (meta.id === 'daily') {
      open(forcePractice);
      return;
    }
    activeThemeId = meta.id;
    activeDateKey = dateKey;
    const salt = forcePractice ? `practice-${Date.now()}-${Math.random()}` : '';
    quizSession = {
      themeId: meta.id,
      dateKey,
      practice: forcePractice,
      questions: generateThemedQuiz(meta.id, dateKey, salt),
      idx: 0,
      results: [],
      answered: false,
      startedAt: Date.now()
    };
    renderQuestion();
    showOverlay('quiz-modal', '#quiz-body button.quiz-opt, #quiz-body button', $('btn-quiz'));
  }

  function renderQuestion() {
    if (!quizSession) return;
    const body = $('quiz-body');
    const q = quizSession.questions[quizSession.idx];
    const titleEl = $('quiz-modal-title');
    const num = getChallengeNumber(quizSession.dateKey);
    const meta = getThemeMeta(quizSession.themeId);
    const isThemed = meta.id !== 'daily';
    if (titleEl) {
      if (isThemed) {
        titleEl.textContent = quizSession.practice
          ? `${meta.label} (Treino)`
          : `Desafio: ${meta.label}`;
      } else {
        titleEl.textContent = quizSession.practice
          ? 'Desafio Bíblico (Modo Treino)'
          : `Desafio Diário #${num}`;
      }
    }
    const dots = quizSession.questions.map((_, i) => {
      if (i < quizSession.results.length) return quizSession.results[i] ? '🟩' : '🟥';
      return i === quizSession.idx ? '🟨' : '⬜';
    }).join('');
    const hasMap = Array.isArray(q.mapChoices) && q.mapChoices.length > 0;
    const letters = ['A', 'B', 'C', 'D'];

    body.innerHTML = `
      ${renderThemeBar(meta.id)}
      ${isThemed && !quizSession.practice ? `
        <div class="quiz-room-bar">
          <span>Rodada de ${escapeHtml(quizSession.dateKey)} — mesmas 5 perguntas</span>
          <button type="button" class="link-btn" id="btn-quiz-room-link">Copiar link da sala</button>
        </div>
      ` : ''}
      <div class="quiz-progress">
        <span class="tour-tag">${escapeHtml(q.type)}</span>
        <span class="quiz-dots" aria-label="Progresso">${dots}</span>
        <strong>${quizSession.idx + 1} / ${quizSession.questions.length}</strong>
      </div>
      <p class="quiz-prompt">${escapeHtml(q.prompt)}</p>
      ${hasMap ? renderQuizMiniMapSvg(q.mapChoices, escapeHtml) : ''}
      <div class="quiz-options ${hasMap ? 'quiz-options-grid' : ''}">
        ${q.options.map((opt, i) => `
          <button type="button" class="quiz-opt" data-quiz-opt="${i}">${hasMap ? `<span class="quiz-opt-letter">${letters[i]}</span>` : ''}${escapeHtml(opt)}</button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback" hidden></div>
    `;

    wireThemeBar(body);
    $('btn-quiz-room-link')?.addEventListener('click', () => copyRoomLink(meta.id, quizSession.dateKey));
    body.querySelectorAll('[data-quiz-opt]').forEach(btn => {
      btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.quizOpt)));
    });
    body.querySelectorAll('[data-quiz-pin]').forEach(pin => {
      const activate = () => handleAnswer(Number(pin.dataset.quizPin));
      pin.addEventListener('click', activate);
      pin.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        activate();
      });
    });
  }

  function handleAnswer(selectedIdx) {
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
        ${fbIll ? `<img class="quiz-fb-plate${fbIll.style === 'original' ? ' is-original-art' : ''}" src="${escapeHtml(fbIll.file)}" alt="${escapeHtml(fbIll.title)}" loading="lazy" />` : ''}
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
      hideOverlay('quiz-modal', false);
      onShowEventKey?.(q.eventKey);
    });

    $('btn-quiz-next')?.addEventListener('click', () => {
      if (isLast) {
        const elapsedSec = Math.max(1, Math.round((Date.now() - quizSession.startedAt) / 1000));
        const score = quizSession.results.filter(Boolean).length;
        const total = quizSession.results.length;
        const summaryEntry = { score, total, results: quizSession.results, elapsedSec };
        if (!quizSession.practice && quizSession.themeId === 'daily') {
          quizStore.saveEntry(quizSession.dateKey, summaryEntry);
        }
        notifyNewBadges(progressStore.recordQuizResult(score, total));
        renderSummary(summaryEntry, quizSession.dateKey, quizSession.practice, quizSession.themeId);
        quizSession = null;
      } else {
        quizSession.idx += 1;
        quizSession.answered = false;
        renderQuestion();
      }
    });
  }

  function renderSummary(entry, dateKey, isPractice, themeId = 'daily') {
    const num = getChallengeNumber(dateKey);
    const meta = getThemeMeta(themeId);
    const isThemed = meta.id !== 'daily';
    const streak = quizStore.getStreak(dateKey);
    const emojis = entry.results.map(ok => (ok ? '🟩' : '🟥')).join('');
    const titleEl = $('quiz-modal-title');
    if (titleEl) {
      if (isThemed) {
        titleEl.textContent = isPractice ? `${meta.label} (Treino)` : `Resultado: ${meta.label}`;
      } else {
        titleEl.textContent = isPractice ? 'Resultado (Modo Treino)' : `Desafio Diário #${num}`;
      }
    }
    const roomUrl = isThemed && !isPractice ? getRoomUrl(meta.id, dateKey) : '';
    const shareText = formatQuizShareText({
      number: num,
      results: entry.results,
      elapsedSec: entry.elapsedSec,
      streak: Math.max(1, streak),
      siteUrl: window.location.href,
      themeId: meta.id,
      themeLabel: meta.label,
      roomUrl
    });

    const body = $('quiz-body');
    body.innerHTML = `
      ${renderThemeBar(meta.id)}
      <div class="quiz-summary">
        <div class="quiz-score">${entry.score} / ${entry.total}</div>
        <div class="quiz-emojis" aria-label="Resultado">${emojis}</div>
        <p class="quiz-meta">${iconSvg('clock', 13)} ${entry.elapsedSec}s${isThemed ? ` · ${escapeHtml(meta.label)}` : (isPractice ? ' · Modo Treino' : ` · ${iconSvg('flame', 13)} Sequência: ${streak} ${streak === 1 ? 'dia' : 'dias'}`)}</p>
        <div class="quiz-summary-actions">
          <button type="button" class="btn btn-accent" id="btn-quiz-share">Compartilhar no WhatsApp</button>
          ${isThemed && !isPractice ? '<button type="button" class="btn" id="btn-quiz-room-link">Copiar link da sala</button>' : ''}
          <button type="button" class="btn" id="btn-quiz-practice">${isThemed ? 'Nova rodada (treino)' : 'Jogar novamente (treino)'}</button>
        </div>
      </div>
    `;

    wireThemeBar(body);
    $('btn-quiz-room-link')?.addEventListener('click', () => copyRoomLink(meta.id, dateKey));
    $('btn-quiz-share')?.addEventListener('click', async () => {
      const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
      const shareTitle = isThemed ? `Atlas Bíblico — ${meta.label}` : `Atlas Bíblico — Desafio #${num}`;
      if (navigator.share && !navigator.webdriver && isCoarsePointer) {
        try {
          await navigator.share({ title: shareTitle, text: shareText });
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
    $('btn-quiz-practice')?.addEventListener('click', () => {
      if (isThemed) openThemeRoom(meta.id, dateKey, true);
      else open(true);
    });
  }

  return { open, openThemeRoom };
}
