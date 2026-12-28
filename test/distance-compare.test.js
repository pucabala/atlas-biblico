import test from 'node:test';
import assert from 'node:assert/strict';
import { describeBrazilianDistance } from '../js/distance-compare.js';

test('describeBrazilianDistance handles invalid and short distances', () => {
  assert.equal(describeBrazilianDistance(0), null);
  assert.equal(describeBrazilianDistance(-10), null);
  assert.equal(describeBrazilianDistance(Number.NaN), null);

  const short = describeBrazilianDistance(4);
  assert.ok(short.walkingLabel.includes('hora'));
  assert.ok(short.comparison.includes('caminhada curta'));
});

test('describeBrazilianDistance maps key biblical journey distances to Brazilian equivalents', () => {
  const nazToBet = describeBrazilianDistance(115);
  assert.ok(nazToBet.comparison.includes('Campinas'));
  assert.ok(nazToBet.walkingLabel.includes('4 dias'));

  const spRj = describeBrazilianDistance(430);
  assert.ok(spRj.comparison.includes('Rio de Janeiro'));

  const spSalvador = describeBrazilianDistance(1800);
  assert.ok(spSalvador.comparison.includes('Salvador'));

  const epic = describeBrazilianDistance(3600);
  assert.ok(epic.comparison.includes('Oiapoque'));
});
