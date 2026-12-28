import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { recordStartupError } from '../js/diagnostics.js';

test('startup diagnostics normalize Error values and retain an ISO timestamp', () => {
  const detail = recordStartupError(new Error('Falha simulada'));

  assert.equal(detail.name, 'Error');
  assert.equal(detail.message, 'Falha simulada');
  assert.ok(!Number.isNaN(Date.parse(detail.timestamp)));
});

test('startup diagnostic surface is present and accessible', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="startup-error"/);
  assert.match(html, /role="alert"/);
});
