export const ONBOARDING_STORAGE_KEY = 'atlas_onboarding_v1';

export const ONBOARDING_STEPS = [
  {
    id: 'scrubber',
    selector: '.scrubber-bar',
    title: 'Controle do Tempo & Play',
    body: 'Arraste a barra dos séculos ou aperte Play para ver os personagens caminhando pelo mapa ao longo da história bíblica.'
  },
  {
    id: 'map',
    selector: '#map-stage',
    title: 'Mapa & Linha do Tempo Sincronizados',
    body: 'Clique em qualquer personagem ou cidade para abrir a ilustração da cena, ler o versículo na YouVersion e ver a distância real.'
  },
  {
    id: 'tours',
    selector: '#btn-tours',
    title: '20 Roteiros Guiados (EBD & Devocional)',
    body: 'Prefere uma história pronta? Abra Roteiros para acompanhar jornadas completas passo a passo — inclusive com versão imprimível para EBD.'
  },
  {
    id: 'filters',
    selector: '#btn-filters',
    title: 'Filtros, 66 Livros & Comparador',
    body: 'Escolha o livro da Bíblia que está lendo agora, busque qualquer passagem (atalho /) ou compare Quem viveu junto?.'
  }
];

const DEEP_LINK_QUERY_KEYS = ['tour', 'ev', 'char', 'book', 'e', 'c', 't', 'q'];

function clamp(value, min, max) {
  if (max < min) return min;
  return Math.max(min, Math.min(max, value));
}

export function isOnboardingDone(storage) {
  try {
    return storage?.getItem?.(ONBOARDING_STORAGE_KEY) === 'done';
  } catch (_) {
    return false;
  }
}

export function markOnboardingDone(storage) {
  try {
    storage?.setItem?.(ONBOARDING_STORAGE_KEY, 'done');
  } catch (_) {
    // Ignore storage errors (private browsing, blocked storage)
  }
}

export function shouldShowInitialWelcome({
  storage,
  hasRestoredScene = false,
  hasQuizRoom = false,
  hash = '',
  search = ''
} = {}) {
  if (hasRestoredScene || hasQuizRoom) return false;
  if (String(hash || '').replace(/^#/, '').trim().length > 0) return false;
  const params = new URLSearchParams(String(search || '').replace(/^\?/, ''));
  if (params.get('onboarding') === '0') return false;
  if (DEEP_LINK_QUERY_KEYS.some(key => params.has(key))) return false;
  if (isOnboardingDone(storage)) return false;
  return true;
}

export function computeSpotlightPlacement(
  targetRect,
  viewport,
  cardSize = { width: 328, height: 196 },
  margin = 12
) {
  const vw = Math.max(240, Number(viewport?.width) || 1024);
  const vh = Math.max(240, Number(viewport?.height) || 768);
  const cardW = Math.min(Number(cardSize?.width) || 328, Math.max(240, vw - margin * 2));
  const cardH = Math.min(Number(cardSize?.height) || 196, Math.max(120, vh - margin * 2));

  if (!targetRect || !(targetRect.width > 0) || !(targetRect.height > 0)) {
    return {
      spotlight: { top: 0, left: 0, width: 0, height: 0 },
      card: {
        top: clamp((vh - cardH) / 2, margin, vh - cardH - margin),
        left: clamp((vw - cardW) / 2, margin, vw - cardW - margin),
        width: cardW,
        placement: 'center'
      }
    };
  }

  const pad = 4;
  const rawTop = targetRect.top - pad;
  const rawLeft = targetRect.left - pad;
  const rawRight = targetRect.left + targetRect.width + pad;
  const rawBottom = targetRect.top + targetRect.height + pad;

  const spotTop = clamp(rawTop, 0, vh);
  const spotLeft = clamp(rawLeft, 0, vw);
  const spotRight = clamp(rawRight, spotLeft, vw);
  const spotBottom = clamp(rawBottom, spotTop, vh);
  const spotW = Math.max(0, spotRight - spotLeft);
  const spotH = Math.max(0, spotBottom - spotTop);

  let cardTop;
  let cardLeft;
  let placement;

  if (targetRect.height > vh * 0.58) {
    cardTop = clamp(vh - cardH - margin * 2, margin, vh - cardH - margin);
    cardLeft = clamp(targetRect.left + targetRect.width / 2 - cardW / 2, margin, vw - cardW - margin);
    placement = 'overlay';
  } else {
    const spaceBelow = vh - (spotBottom + margin);
    const spaceAbove = spotTop - margin;
    if (spaceBelow >= cardH) {
      cardTop = spotBottom + margin;
      placement = 'bottom';
    } else if (spaceAbove >= cardH) {
      cardTop = spotTop - margin - cardH;
      placement = 'top';
    } else {
      cardTop = clamp(spotBottom + margin, margin, vh - cardH - margin);
      placement = 'clamped';
    }
    cardLeft = clamp(spotLeft + spotW / 2 - cardW / 2, margin, vw - cardW - margin);
  }

  return {
    spotlight: {
      top: Math.round(spotTop),
      left: Math.round(spotLeft),
      width: Math.round(spotW),
      height: Math.round(spotH)
    },
    card: {
      top: Math.round(cardTop),
      left: Math.round(cardLeft),
      width: Math.round(cardW),
      placement
    }
  };
}

export function createOnboardingController({
  getEl,
  showOverlay,
  hideOverlay,
  startCovenantTour,
  openBookFilter,
  storage
}) {
  let stepIdx = 0;
  let tourOpen = false;
  let tourReturnFocus = null;
  let bound = false;

  const isWelcomeOpen = () => {
    const modal = getEl('welcome-modal');
    return Boolean(modal && !modal.hidden);
  };

  const isTourOpen = () => tourOpen;

  function renderDots() {
    const dotsEl = getEl('onboarding-dots');
    if (!dotsEl) return;
    dotsEl.innerHTML = ONBOARDING_STEPS.map((step, i) => (
      `<span class="onboarding-dot${i === stepIdx ? ' is-active' : ''}" aria-hidden="true"></span>`
    )).join('');
  }

  function reposition() {
    if (!tourOpen) return;
    const step = ONBOARDING_STEPS[stepIdx];
    const spotEl = getEl('onboarding-spotlight');
    const cardEl = getEl('onboarding-card');
    if (!step || !spotEl || !cardEl) return;

    const targetEl = document.querySelector(step.selector);
    const rect = targetEl?.getBoundingClientRect?.() || null;
    const measuredW = cardEl.offsetWidth || 328;
    const measuredH = cardEl.offsetHeight || 196;
    const viewport = { width: window.innerWidth, height: window.innerHeight };

    const layout = computeSpotlightPlacement(rect, viewport, {
      width: measuredW,
      height: measuredH
    });

    if (layout.spotlight.width > 0 && layout.spotlight.height > 0) {
      spotEl.style.display = 'block';
      spotEl.style.top = `${layout.spotlight.top}px`;
      spotEl.style.left = `${layout.spotlight.left}px`;
      spotEl.style.width = `${layout.spotlight.width}px`;
      spotEl.style.height = `${layout.spotlight.height}px`;
    } else {
      spotEl.style.display = 'none';
    }

    cardEl.style.top = `${layout.card.top}px`;
    cardEl.style.left = `${layout.card.left}px`;
    cardEl.style.width = `${layout.card.width}px`;
    cardEl.dataset.placement = layout.card.placement;
  }

  function goToStep(idx, focusNext = false) {
    stepIdx = clamp(idx, 0, ONBOARDING_STEPS.length - 1);
    const step = ONBOARDING_STEPS[stepIdx];
    const badgeEl = getEl('onboarding-step-badge');
    const titleEl = getEl('onboarding-title');
    const bodyEl = getEl('onboarding-body');
    const prevEl = getEl('onboarding-prev');
    const nextEl = getEl('onboarding-next');

    if (badgeEl) badgeEl.textContent = `${stepIdx + 1} / ${ONBOARDING_STEPS.length}`;
    if (titleEl) titleEl.textContent = step.title;
    if (bodyEl) bodyEl.textContent = step.body;
    renderDots();

    if (prevEl) prevEl.disabled = stepIdx === 0;
    if (nextEl) {
      nextEl.textContent = stepIdx === ONBOARDING_STEPS.length - 1
        ? 'Começar a explorar'
        : 'Próximo →';
    }

    reposition();
    if (focusNext) nextEl?.focus?.();
  }

  function openWelcome(returnFocus = document.activeElement) {
    if (tourOpen) endGuidedTour(false, false);
    showOverlay('welcome-modal', '#btn-welcome-tour', returnFocus);
  }

  function closeWelcome(markDone = true, restoreFocus = true) {
    if (markDone) markOnboardingDone(storage);
    hideOverlay('welcome-modal', restoreFocus);
  }

  function startGuidedTour(returnFocus = document.activeElement) {
    const layer = getEl('onboarding-tour-layer');
    if (!layer) return;
    if (isWelcomeOpen()) hideOverlay('welcome-modal', false);
    tourReturnFocus = returnFocus;
    tourOpen = true;
    layer.hidden = false;
    goToStep(0, true);
  }

  function nextStep() {
    if (!tourOpen) return;
    if (stepIdx >= ONBOARDING_STEPS.length - 1) {
      endGuidedTour(true, true);
      return;
    }
    goToStep(stepIdx + 1, false);
  }

  function prevStep() {
    if (!tourOpen || stepIdx <= 0) return;
    goToStep(stepIdx - 1, false);
  }

  function endGuidedTour(markDone = true, restoreFocus = true) {
    const layer = getEl('onboarding-tour-layer');
    if (markDone) markOnboardingDone(storage);
    tourOpen = false;
    if (layer) layer.hidden = true;
    if (restoreFocus && tourReturnFocus?.isConnected && !tourReturnFocus.closest?.('[hidden]')) {
      tourReturnFocus.focus?.();
    }
    tourReturnFocus = null;
  }

  function maybeAutoOpen(context = {}) {
    if (shouldShowInitialWelcome({ storage, ...context })) {
      openWelcome(null);
    }
  }

  function bind() {
    if (bound) return;
    bound = true;

    getEl('btn-close-welcome')?.addEventListener('click', () => closeWelcome(true, true));
    getEl('btn-welcome-explore')?.addEventListener('click', () => closeWelcome(true, true));
    getEl('welcome-modal')?.addEventListener('click', (e) => {
      if (e.target === getEl('welcome-modal')) closeWelcome(true, true);
    });

    getEl('btn-welcome-tour')?.addEventListener('click', () => {
      closeWelcome(true, false);
      startCovenantTour?.();
    });
    getEl('btn-welcome-guided')?.addEventListener('click', () => {
      const origin = getEl('btn-legend') || document.body;
      closeWelcome(true, false);
      startGuidedTour(origin);
    });
    getEl('btn-welcome-book')?.addEventListener('click', () => {
      closeWelcome(true, false);
      openBookFilter?.();
    });

    getEl('onboarding-skip')?.addEventListener('click', () => endGuidedTour(true, true));
    getEl('onboarding-prev')?.addEventListener('click', () => prevStep());
    getEl('onboarding-next')?.addEventListener('click', () => {
      if (stepIdx >= ONBOARDING_STEPS.length - 1) endGuidedTour(true, true);
      else nextStep();
    });

    window.addEventListener('resize', () => {
      if (tourOpen) reposition();
    }, { passive: true });
    window.addEventListener('scroll', () => {
      if (tourOpen) reposition();
    }, { passive: true });
  }

  return {
    bind,
    maybeAutoOpen,
    openWelcome,
    closeWelcome,
    startGuidedTour,
    goToStep,
    nextStep,
    prevStep,
    endGuidedTour,
    reposition,
    isWelcomeOpen,
    isTourOpen
  };
}
