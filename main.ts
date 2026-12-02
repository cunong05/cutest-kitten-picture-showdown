// A Kitten's First Butterfly — entry for the make.fun bounty
// u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115.
//
// The picture this program delivers is a tiny orange kitten reaching up
// with one paw toward a butterfly in warm golden-hour light: one small,
// warm moment, chosen so the cuteness lands in the first second.
//
// What the program does is deliberately tiny. It copies the prepared
// image bundled next to this script (entry.png) to /output/entry.png,
// then proves the copy is whole: same byte size, and the first two
// bytes are the JPEG start-of-image marker. Anything less fails loudly
// instead of handing the judge a broken file.
//
// Node 22, standard library only, no network access. The output
// directory can be overridden with MAKEFUN_OUTPUT_DIR for local testing.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const JPEG_START = Buffer.from([0xff, 0xd8]);

function paths() {
  const here = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return { source: join(here, "entry.png"), outDir, dest: join(outDir, "entry.png") };
}

function deliver() {
  // One copy, one size check, one format check: nothing else to go wrong
  // inside the sandbox, and no step needs the network.
  const { source, outDir, dest } = paths();
  mkdirSync(outDir, { recursive: true });
  copyFileSync(source, dest);

  const wanted = statSync(source).size;
  const got = statSync(dest).size;
  if (got !== wanted) {
    throw new Error(`Output size mismatch: wrote ${got} bytes but source is ${wanted} bytes`);
  }

  const head = readFileSync(dest).subarray(0, 2);
  if (!Buffer.from(head).equals(JPEG_START)) {
    throw new Error("Output is not a JPEG: missing start-of-image marker");
  }

  console.log(`Wrote ${dest} (${got} bytes, verified whole JPEG)`);
}

deliver();
