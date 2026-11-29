import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(scriptDir, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const targetPath = join(outputDir, "entry.png");

const image = readFileSync(sourcePath);

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, image);

const written = readFileSync(targetPath);
const sourceHash = sha256Hex(image);
const writtenHash = sha256Hex(written);
if (written.length !== image.length) {
  throw new Error(`verify failed: wrote ${written.length} bytes, expected ${image.length}`);
}
if (writtenHash !== sourceHash) {
  throw new Error(`verify failed: wrote ${writtenHash}, expected ${sourceHash}`);
}
console.log(`verified entry.png: ${image.length} bytes, sha256 ${sourceHash}`);
