// This repository holds one image: entry.png, the front page summing up
// Sunday 29 November 2026. This program (Node 22, standard library only)
// delivers that image to the grader's output directory.
//
// Local test:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// It must print `verified` and both runs must produce identical bytes.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const HERE = new URL('.', import.meta.url).pathname;
const SOURCE_PATH = join(HERE, 'entry.png');
const TARGET_PATH = join(OUTPUT_DIR, 'entry.png');

const source = readFileSync(SOURCE_PATH);
const { width, height } = readPngSize(source);
if (width === 0 || height === 0) {
  console.error('entry.png is not a readable PNG');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(SOURCE_PATH, TARGET_PATH);

const written = readFileSync(TARGET_PATH);
if (written.length !== source.length) {
  console.error(`ERROR: output is ${written.length} bytes, source is ${source.length}`);
  process.exit(1);
}
if (!written.equals(source)) {
  console.error('ERROR: output differs from entry.png');
  process.exit(1);
}

const bytes = statSync(TARGET_PATH).size;
console.error(`wrote ${TARGET_PATH} (${bytes} bytes, ${width}x${height})`);
console.error('verified: output is byte-identical to entry.png');
if (bytes > 1048576) console.error('WARNING: over the 1 MiB gate limit');
if (width > 1024 || height > 1024) console.error('WARNING: over 1024x1024');

// PNG dimensions live in the IHDR chunk: bytes 16-19 are the width,
// bytes 20-23 the height, both big-endian. Returns 0x0 when the header
// is not a PNG at all, so a corrupt source fails loudly above.
function readPngSize(head: Buffer): { width: number; height: number } {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ok = head.length >= 24 && magic.every((b, i) => head[i] === b);
  if (!ok) return { width: 0, height: 0 };
  const u32 = (at: number) =>
    ((head[at]! << 24) | (head[at + 1]! << 16) | (head[at + 2]! << 8) | head[at + 3]!) >>> 0;
  return { width: u32(16), height: u32(20) };
}
