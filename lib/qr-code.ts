/**
 * Pure-TypeScript ISO/IEC 18004 QR Code Matrix Generator (Byte mode, ECC Level L, Versions 1-20).
 * Runs 100% locally in-browser with zero third-party requests so private wheel entries stay private.
 */

export interface QrCodeMatrix {
  version: number;
  size: number;
  modules: boolean[][];
}

// [version, ecPerBlock, g1Count, g1Data, g2Count, g2Data, remainderBits, alignmentCenters[]]
type VersionSpec = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  readonly number[],
];

const VERSION_SPECS: readonly VersionSpec[] = [
  [1, 7, 1, 19, 0, 0, 0, []],
  [2, 10, 1, 34, 0, 0, 7, [6, 18]],
  [3, 15, 1, 55, 0, 0, 7, [6, 22]],
  [4, 20, 1, 80, 0, 0, 7, [6, 26]],
  [5, 26, 1, 108, 0, 0, 7, [6, 30]],
  [6, 18, 2, 68, 0, 0, 7, [6, 34]],
  [7, 20, 2, 78, 0, 0, 0, [6, 22, 38]],
  [8, 24, 2, 97, 0, 0, 0, [6, 24, 42]],
  [9, 30, 2, 116, 0, 0, 0, [6, 26, 46]],
  [10, 18, 2, 68, 2, 69, 0, [6, 28, 50]],
  [11, 20, 4, 81, 0, 0, 0, [6, 30, 54]],
  [12, 24, 2, 92, 2, 93, 0, [6, 32, 58]],
  [13, 26, 4, 107, 0, 0, 0, [6, 34, 62]],
  [14, 30, 3, 115, 1, 116, 3, [6, 26, 46, 66]],
  [15, 22, 5, 87, 1, 88, 3, [6, 26, 48, 70]],
  [16, 24, 5, 98, 1, 99, 3, [6, 26, 50, 74]],
  [17, 28, 1, 107, 5, 108, 3, [6, 30, 54, 78]],
  [18, 30, 5, 120, 1, 121, 3, [6, 30, 56, 82]],
  [19, 28, 3, 113, 4, 114, 3, [6, 30, 58, 86]],
  [20, 28, 3, 107, 5, 108, 3, [6, 34, 62, 90]],
];

// GF(256) lookup tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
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
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly: Uint8Array = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

function bchFormatBits(maskPattern: number): number {
  // ECC Level L = 01
  const data = (0b01 << 3) | (maskPattern & 0b111);
  let d = data << 10;
  while (getBsrBit(d) >= 11) {
    d ^= 0x537 << (getBsrBit(d) - 11);
  }
  return ((data << 10) | d) ^ 0x5412;
}

function bchVersionBits(version: number): number {
  let d = version << 12;
  while (getBsrBit(d) >= 13) {
    d ^= 0x1f25 << (getBsrBit(d) - 13);
  }
  return (version << 12) | d;
}

function getBsrBit(val: number): number {
  let bits = 0;
  let n = val;
  while (n > 0) {
    bits++;
    n >>>= 1;
  }
  return bits;
}

function pushBits(buf: number[], value: number, bitCount: number): void {
  for (let i = bitCount - 1; i >= 0; i--) {
    buf.push((value >>> i) & 1);
  }
}

function buildDataCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const [version, , g1Count, g1Data, g2Count, g2Data] = spec;
  const totalData = g1Count * g1Data + g2Count * g2Data;
  const charCountBits = version <= 9 ? 8 : 16;

  const bits: number[] = [];
  pushBits(bits, 0b0100, 4); // Byte mode
  pushBits(bits, bytes.length, charCountBits);
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bits, bytes[i], 8);
  }

  const maxBits = totalData * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(bits, 0, terminator);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = new Uint8Array(totalData);
  const byteLen = bits.length / 8;
  for (let i = 0; i < byteLen; i++) {
    let b = 0;
    for (let k = 0; k < 8; k++) {
      b = (b << 1) | bits[i * 8 + k];
    }
    codewords[i] = b;
  }

  const pads = [0xec, 0x11];
  for (let i = byteLen, p = 0; i < totalData; i++, p++) {
    codewords[i] = pads[p & 1];
  }
  return codewords;
}

function interleaveCodewords(data: Uint8Array, spec: VersionSpec): Uint8Array {
  const [, ecPerBlock, g1Count, g1Data, g2Count, g2Data, remainderBits] = spec;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let b = 0; b < g1Count; b++) {
    const blk = data.slice(offset, offset + g1Data);
    offset += g1Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEcc(blk, ecPerBlock));
  }
  for (let b = 0; b < g2Count; b++) {
    const blk = data.slice(offset, offset + g2Data);
    offset += g2Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEcc(blk, ecPerBlock));
  }

  const totalBytes = data.length + (g1Count + g2Count) * ecPerBlock;
  const resultBits = new Uint8Array(totalBytes * 8 + remainderBits);
  let bitIdx = 0;

  const writeByteBits = (byteVal: number) => {
    for (let bit = 7; bit >= 0; bit--) {
      resultBits[bitIdx++] = (byteVal >>> bit) & 1;
    }
  };

  const maxDataLen = Math.max(g1Data, g2Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b].length) writeByteBits(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      writeByteBits(ecBlocks[b][i]);
    }
  }

  return resultBits;
}

function createEmptyGrid(size: number): { modules: boolean[][]; isFunction: boolean[][] } {
  const modules = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunction = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  return { modules, isFunction };
}

function setFunctionModule(
  modules: boolean[][],
  isFunction: boolean[][],
  r: number,
  c: number,
  dark: boolean
) {
  modules[r][c] = dark;
  isFunction[r][c] = true;
}

function placeFinderAndSeparators(modules: boolean[][], isFunction: boolean[][], size: number) {
  const corners = [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ];
  for (const [top, left] of corners) {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const r = top + dy;
        const c = left + dx;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const dist = Math.max(Math.abs(dy - 3), Math.abs(dx - 3));
        const dark = dist !== 2 && dist <= 3;
        setFunctionModule(modules, isFunction, r, c, dark);
      }
    }
  }
}

function placeAlignmentPatterns(
  modules: boolean[][],
  isFunction: boolean[][],
  centers: readonly number[]
) {
  if (centers.length < 2) return;
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      const isCorner =
        (i === 0 && j === 0) ||
        (i === 0 && j === centers.length - 1) ||
        (i === centers.length - 1 && j === 0);
      if (isCorner) continue;
      const cr = centers[i];
      const cc = centers[j];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dist = Math.max(Math.abs(dy), Math.abs(dx));
          setFunctionModule(modules, isFunction, cr + dy, cc + dx, dist !== 1);
        }
      }
    }
  }
}

function placeTimingAndDarkModule(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  version: number
) {
  for (let i = 8; i < size - 8; i++) {
    const dark = (i & 1) === 0;
    if (!isFunction[6][i]) setFunctionModule(modules, isFunction, 6, i, dark);
    if (!isFunction[i][6]) setFunctionModule(modules, isFunction, i, 6, dark);
  }
  setFunctionModule(modules, isFunction, 4 * version + 9, 8, true);
}

function reserveFormatAndVersionAreas(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  version: number
) {
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setFunctionModule(modules, isFunction, 8, i, false);
      setFunctionModule(modules, isFunction, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunctionModule(modules, isFunction, 8, size - 1 - i, false);
  }
  for (let i = 0; i < 7; i++) {
    setFunctionModule(modules, isFunction, size - 1 - i, 8, false);
  }
  if (version >= 7) {
    const bits = bchVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunctionModule(modules, isFunction, r, c, dark);
      setFunctionModule(modules, isFunction, c, r, dark);
    }
  }
}

function writeFormatBits(modules: boolean[][], size: number, mask: number) {
  const bits = bchFormatBits(mask);
  for (let i = 0; i < 6; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    modules[8][i] = dark;
    modules[size - 1 - i][8] = dark;
  }
  modules[8][7] = ((bits >>> 6) & 1) === 1;
  modules[size - 7][8] = ((bits >>> 6) & 1) === 1;
  modules[8][8] = ((bits >>> 7) & 1) === 1;
  modules[8][size - 8] = ((bits >>> 7) & 1) === 1;
  modules[7][8] = ((bits >>> 8) & 1) === 1;
  modules[8][size - 7] = ((bits >>> 8) & 1) === 1;
  for (let i = 9; i < 15; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    modules[14 - i][8] = dark;
    modules[8][size - 15 + i] = dark;
  }
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function placeDataBits(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  dataBits: Uint8Array,
  mask: number
) {
  let idx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunction[r][c]) {
          let dark = idx < dataBits.length ? dataBits[idx] === 1 : false;
          if (maskCondition(mask, r, c)) dark = !dark;
          modules[r][c] = dark;
          idx++;
        }
      }
    }
    upward = !upward;
  }
}

function evaluatePenalty(modules: boolean[][], size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive same color in rows and columns
  for (let r = 0; r < size; r++) {
    let runRow = 1;
    let runCol = 1;
    for (let i = 1; i < size; i++) {
      if (modules[r][i] === modules[r][i - 1]) runRow++;
      else {
        if (runRow >= 5) penalty += 3 + (runRow - 5);
        runRow = 1;
      }
      if (modules[i][r] === modules[i - 1][r]) runCol++;
      else {
        if (runCol >= 5) penalty += 3 + (runCol - 5);
        runCol = 1;
      }
    }
    if (runRow >= 5) penalty += 3 + (runRow - 5);
    if (runCol >= 5) penalty += 3 + (runCol - 5);
  }

  // N2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = modules[r][c];
      if (
        color === modules[r][c + 1] &&
        color === modules[r + 1][c] &&
        color === modules[r + 1][c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // N4: dark module balance
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) darkCount++;
    }
  }
  const pct = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Encode any UTF-8 string (up to 859 UTF-8 bytes) into a local ISO 18004 QR Code matrix.
 * Returns null cleanly if text is empty or exceeds Version 20-L capacity.
 */
export function generateQrCodeMatrix(text: string): QrCodeMatrix | null {
  if (!text) return null;
  const bytes = new TextEncoder().encode(text);
  const spec = VERSION_SPECS.find((s) => {
    const [ver, , g1Count, g1Data, g2Count, g2Data] = s;
    const dataBytes = g1Count * g1Data + g2Count * g2Data;
    const overheadBits = 4 + (ver <= 9 ? 8 : 16);
    const maxInputBytes = Math.floor((dataBytes * 8 - overheadBits) / 8);
    return bytes.length <= maxInputBytes;
  });
  if (!spec) return null;

  const [version, , , , , , , alignCenters] = spec;
  const size = 17 + 4 * version;
  const codewords = buildDataCodewords(bytes, spec);
  const bitstream = interleaveCodewords(codewords, spec);

  let bestModules: boolean[][] | null = null;
  let bestPenalty = Infinity;

  for (let mask = 0; mask < 8; mask++) {
    const { modules, isFunction } = createEmptyGrid(size);
    placeFinderAndSeparators(modules, isFunction, size);
    placeAlignmentPatterns(modules, isFunction, alignCenters);
    placeTimingAndDarkModule(modules, isFunction, size, version);
    reserveFormatAndVersionAreas(modules, isFunction, size, version);
    placeDataBits(modules, isFunction, size, bitstream, mask);
    writeFormatBits(modules, size, mask);

    const score = evaluatePenalty(modules, size);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestModules = modules;
    }
  }

  return bestModules ? { version, size, modules: bestModules } : null;
}

/**
 * Draw a QR matrix onto an HTML5 Canvas with crisp integer module sizing and quiet zone.
 */
export function drawQrToCanvas(
  canvas: HTMLCanvasElement,
  matrix: QrCodeMatrix,
  pixelSize: number = 220
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const quiet = 4;
  const totalModules = matrix.size + quiet * 2;
  const scale = Math.max(2, Math.floor(pixelSize / totalModules));
  const actualSize = totalModules * scale;

  canvas.width = actualSize;
  canvas.height = actualSize;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, actualSize, actualSize);

  ctx.fillStyle = "#0f172a";
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) {
        ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }
}

export function downloadQrPngFromMatrix(
  matrix: QrCodeMatrix,
  fileName: string = "spinpick-wheel-qr.png"
): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    drawQrToCanvas(canvas, matrix, 512);
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = fileName.endsWith(".png") ? fileName : `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
