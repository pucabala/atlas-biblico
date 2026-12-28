// js/qr-svg.js — Gerador real de QR Code vetorial offline (ISO/IEC 18004, Byte mode, EC Level L, Versões 1–10)

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return Array.from(rem);
}

// Tabelas EC Level L (ISO/IEC 18004) para versões 1..10
// blocks: [[numBlocks, dataCodewordsPerBlock], ...]
const VERSION_SPEC = [
  null,
  { ecPerBlock: 7,  blocks: [[1, 19]], totalData: 19,  align: [] },
  { ecPerBlock: 10, blocks: [[1, 34]], totalData: 34,  align: [6, 18] },
  { ecPerBlock: 15, blocks: [[1, 55]], totalData: 55,  align: [6, 22] },
  { ecPerBlock: 20, blocks: [[1, 80]], totalData: 80,  align: [6, 26] },
  { ecPerBlock: 26, blocks: [[1, 108]], totalData: 108, align: [6, 30] },
  { ecPerBlock: 18, blocks: [[2, 68]], totalData: 136, align: [6, 34] },
  { ecPerBlock: 20, blocks: [[2, 78]], totalData: 156, align: [6, 22, 38] },
  { ecPerBlock: 24, blocks: [[2, 97]], totalData: 194, align: [6, 24, 42] },
  { ecPerBlock: 30, blocks: [[2, 116]], totalData: 232, align: [6, 26, 46] },
  { ecPerBlock: 18, blocks: [[2, 68], [2, 69]], totalData: 274, align: [6, 28, 50] }
];

function maxByteCapacity(version) {
  const lenBits = version <= 9 ? 8 : 16;
  const headerBits = 4 + lenBits;
  return Math.floor((VERSION_SPEC[version].totalData * 8 - headerBits) / 8);
}

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    if (byteLen <= maxByteCapacity(v)) return v;
  }
  return 0;
}

function utf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(String(str)));
  }
  const escaped = unescape(encodeURIComponent(String(str)));
  return Array.from(escaped, ch => ch.charCodeAt(0));
}

function computeVersionBits(version) {
  let rem = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 12);
  }
  return (version << 12) | rem;
}

function buildCodewords(bytes, version) {
  const spec = VERSION_SPEC[version];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode indicator (0100) + character count
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const totalDataBits = spec.totalData * 8;
  const termLen = Math.min(4, totalDataBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    data.push(val);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (data.length < spec.totalData) {
    data.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  // Dividir em blocos e calcular EC Reed-Solomon
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, size] of spec.blocks) {
    for (let i = 0; i < count; i++) {
      const slice = data.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEc(slice, spec.ecPerBlock));
    }
  }

  // Intercalar data codewords e EC codewords
  const out = [];
  const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const blk of ecBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  return out;
}

function sanitizeFallbackUrl(text) {
  const s = String(text || '').trim();
  const hashIdx = s.indexOf('#');
  if (hashIdx > 0) return s.slice(0, hashIdx);
  return s.slice(0, maxByteCapacity(10));
}

export function encodeQrMatrix(text) {
  let payload = String(text || '');
  let bytes = utf8Bytes(payload);
  let version = chooseVersion(bytes.length);

  if (version === 0) {
    payload = sanitizeFallbackUrl(payload);
    bytes = utf8Bytes(payload);
    version = chooseVersion(bytes.length);
    if (version === 0) {
      bytes = bytes.slice(0, maxByteCapacity(10));
      version = 10;
    }
  }

  const size = 17 + version * 4;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  const setModule = (r, c, dark, isReserved = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    modules[r][c] = Boolean(dark);
    if (isReserved) reserved[r][c] = true;
  };

  // Finder patterns (7x7) + separators
  const drawFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inOuter && (
          dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        );
        setModule(r, c, dark, true);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setModule(6, i, i % 2 === 0, true);
    setModule(i, 6, i % 2 === 0, true);
  }

  // Alignment patterns (V2–V10)
  const align = VERSION_SPEC[version].align;
  for (const ar of align) {
    for (const ac of align) {
      if (reserved[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setModule(ar + dr, ac + dc, dark, true);
        }
      }
    }
  }

  // Dark module
  setModule(size - 8, 8, true, true);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }

  // Version info (V7–V10)
  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((vBits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = i % 3;
      setModule(a, size - 11 + b, dark, true);
      setModule(size - 11 + b, a, dark, true);
    }
  }

  // Placement zig-zag
  const codewords = buildCodewords(bytes, version);
  const stream = [];
  for (const cw of codewords) {
    for (let bit = 7; bit >= 0; bit--) stream.push((cw >>> bit) & 1);
  }

  let bitIdx = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = goingUp ? (size - 1 - step) : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (reserved[r][c]) continue;
        const rawBit = bitIdx < stream.length ? stream[bitIdx++] : 0;
        const masked = ((r + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
        modules[r][c] = masked === 1;
      }
    }
    goingUp = !goingUp;
  }

  // Format information: EC Level L (01), Mask 0 (000) -> 0x77c4
  const FORMAT_L_M0 = 0x77c4;
  for (let i = 0; i < 15; i++) {
    const dark = ((FORMAT_L_M0 >>> (14 - i)) & 1) === 1;
    // Copy 1 (top-left)
    if (i < 6) setModule(8, i, dark, true);
    else if (i === 6) setModule(8, 7, dark, true);
    else if (i === 7) setModule(8, 8, dark, true);
    else if (i === 8) setModule(7, 8, dark, true);
    else setModule(14 - i, 8, dark, true);

    // Copy 2 (bottom-left & top-right)
    if (i < 7) setModule(size - 1 - i, 8, dark, true);
    else setModule(8, size - 15 + i, dark, true);
  }

  return { version, size, modules };
}

export function renderQrSvg(text, { pixelSize = 148, fg = '#251f18', bg = '#fbf7ef' } = {}) {
  const { size, modules } = encodeQrMatrix(text);
  const quiet = 2;
  const total = size + quiet * 2;
  const parts = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        parts.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges" role="img" aria-label="QR Code para abrir esta cena no celular"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${parts.join('')}" fill="${fg}"/></svg>`;
}
