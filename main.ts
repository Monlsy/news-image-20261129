// The front page for 29 November 2026 lives in this repository as
// entry.png. This program (Node 22, standard library only) puts that
// file where the grader looks for it, /output/entry.png, and reports
// what it did, so a bad copy shows up before submission.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE = new URL('./entry.png', import.meta.url);
const TARGET = join(OUT_DIR, 'entry.png');

if (!existsSync(SOURCE)) {
  console.error('entry.png is missing from this repository');
  process.exit(1);
}

mkdirSync(dirname(TARGET), { recursive: true });
copyFileSync(SOURCE, TARGET);

const size = statSync(TARGET).size;
const dims = pngDimensions(readFileSync(TARGET));
console.error(`wrote ${TARGET} (${size} bytes, ${dims.width}x${dims.height})`);
if (size > 1048576) console.error('WARNING: entry.png is larger than the 1 MiB gate limit');
if (dims.width > 1024 || dims.height > 1024) console.error('WARNING: entry.png is larger than 1024x1024');

// The copy must match the source byte for byte: read both back and
// compare, so a truncated or failed write is caught here, not at the gate.
const sourceBytes = readFileSync(SOURCE);
const targetBytes = readFileSync(TARGET);
if (!sourceBytes.equals(targetBytes)) {
  console.error('ERROR: the copied entry.png differs from the source');
  process.exit(1);
}
console.error('verified: the output matches the source byte for byte');

/** Width and height from the IHDR chunk at the start of a PNG file. */
function pngDimensions(head: Buffer): { width: number; height: number } {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length < 24 || !signature.every((byte, i) => head[i] === byte)) {
    return { width: 0, height: 0 };
  }
  const readU32 = (at: number): number =>
    ((head[at]! << 24) | (head[at + 1]! << 16) | (head[at + 2]! << 8) | head[at + 3]!) >>> 0;
  return { width: readU32(16), height: readU32(20) };
}
