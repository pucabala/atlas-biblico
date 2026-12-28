import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeQrMatrix, renderQrSvg } from '../js/qr-svg.js';

function assertFinder(modules, top, left) {
  for (let dr = 0; dr < 7; dr++) {
    for (let dc = 0; dc < 7; dc++) {
      const expected = dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
      assert.equal(modules[top + dr][left + dc], expected, `finder mismatch at (${top + dr},${left + dc})`);
    }
  }
}

test('encodeQrMatrix creates valid QR geometry and finder/timing patterns', () => {
  const qr = encodeQrMatrix('https://atlas-biblico.example/#t=nt&y=30');
  assert.ok(qr.version >= 1 && qr.version <= 10);
  assert.equal(qr.size, 17 + qr.version * 4);
  assert.equal(qr.modules.length, qr.size);

  assertFinder(qr.modules, 0, 0);
  assertFinder(qr.modules, 0, qr.size - 7);
  assertFinder(qr.modules, qr.size - 7, 0);

  for (let i = 8; i < qr.size - 8; i++) {
    assert.equal(qr.modules[6][i], i % 2 === 0, `horizontal timing at ${i}`);
    assert.equal(qr.modules[i][6], i % 2 === 0, `vertical timing at ${i}`);
  }
  assert.equal(qr.modules[qr.size - 8][8], true, 'dark module must be set');
});

test('encodeQrMatrix handles very long URLs with graceful fallback', () => {
  const longUrl = `https://atlas-biblico.example/#c=${'abraao,'.repeat(80)}`;
  const qr = encodeQrMatrix(longUrl);
  assert.ok(qr.version >= 1 && qr.version <= 10);
  assert.equal(qr.size, 17 + qr.version * 4);
});

test('renderQrSvg returns valid SVG markup with single path', () => {
  const svg = renderQrSvg('https://atlas-biblico.example/', { pixelSize: 160 });
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.includes('<path d="M'));
  assert.equal((svg.match(/<path /g) || []).length, 1);
  assert.ok(svg.includes('width="160"'));
});
