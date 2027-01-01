import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONBOARDING_STORAGE_KEY,
  ONBOARDING_STEPS,
  isOnboardingDone,
  markOnboardingDone,
  shouldShowInitialWelcome,
  computeSpotlightPlacement
} from '../js/onboarding.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value))
  };
}

test('ONBOARDING_STEPS defines 4 well-formed guided steps', () => {
  assert.equal(ONBOARDING_STEPS.length, 4);
  for (const step of ONBOARDING_STEPS) {
    assert.ok(step.id && typeof step.id === 'string');
    assert.ok(step.selector && typeof step.selector === 'string');
    assert.ok(step.title && typeof step.title === 'string');
    assert.ok(step.body && typeof step.body === 'string');
  }
});

test('shouldShowInitialWelcome only opens on a clean first visit', () => {
  const fresh = createMemoryStorage();
  assert.equal(isOnboardingDone(fresh), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh }), true);

  assert.equal(shouldShowInitialWelcome({ storage: fresh, hasRestoredScene: true }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, hasQuizRoom: true }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, hash: '#e=paulo_1' }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, search: '?onboarding=0' }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, search: '?tour=tour_covenant_thread' }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, search: '?book=GEN' }), false);
  assert.equal(shouldShowInitialWelcome({ storage: fresh, search: '?char=paulo' }), false);

  markOnboardingDone(fresh);
  assert.equal(isOnboardingDone(fresh), true);
  assert.equal(shouldShowInitialWelcome({ storage: fresh }), false);
});

test('shouldShowInitialWelcome tolerates missing or throwing storage', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); }
  };
  assert.equal(isOnboardingDone(broken), false);
  assert.doesNotThrow(() => markOnboardingDone(broken));
  assert.equal(shouldShowInitialWelcome({ storage: broken }), true);
  assert.equal(ONBOARDING_STORAGE_KEY, 'atlas_onboarding_v1');
});

test('computeSpotlightPlacement keeps the card within viewport bounds', () => {
  const cases = [
    {
      label: 'desktop top button',
      rect: { top: 12, left: 1080, width: 92, height: 34 },
      viewport: { width: 1440, height: 900 }
    },
    {
      label: 'desktop bottom scrubber',
      rect: { top: 844, left: 0, width: 1440, height: 56 },
      viewport: { width: 1440, height: 900 }
    },
    {
      label: 'tall map stage',
      rect: { top: 96, left: 20, width: 980, height: 700 },
      viewport: { width: 1440, height: 900 }
    },
    {
      label: 'mobile narrow viewport',
      rect: { top: 680, left: 0, width: 360, height: 60 },
      viewport: { width: 360, height: 740 }
    },
    {
      label: 'missing target fallback',
      rect: null,
      viewport: { width: 390, height: 844 }
    }
  ];

  const cardSize = { width: 328, height: 196 };
  const margin = 12;

  for (const c of cases) {
    const { card, spotlight } = computeSpotlightPlacement(c.rect, c.viewport, cardSize, margin);
    assert.ok(card.left >= margin - 1, `${c.label}: card.left out of bounds (${card.left})`);
    assert.ok(card.top >= margin - 1, `${c.label}: card.top out of bounds (${card.top})`);
    assert.ok(card.left + card.width <= c.viewport.width - margin + 1, `${c.label}: card overflows right`);
    assert.ok(card.top + cardSize.height <= c.viewport.height - margin + 1, `${c.label}: card overflows bottom`);
    assert.ok(spotlight.width >= 0 && spotlight.height >= 0, `${c.label}: invalid spotlight size`);
  }
});
