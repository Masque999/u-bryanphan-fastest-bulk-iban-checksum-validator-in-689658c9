// Fastest bulk IBAN checksum validator.
//
// One pass over the input bytes. Spaces are skipped and a-z is folded to
// A-Z as bytes arrive, so no line is ever materialised as a string.
// The checksum is the rearranged IBAN number mod 97: the body (from the
// fifth character on) is accumulated first, and the four head characters
// are folded in at the end of the line. The head expands to six decimal
// digits (two letters at two digits each, then the two check digits), so
// the whole number is body * 10^6 + head, and 10^6 mod 97 is 27.
// The running remainder is reduced whenever it passes 10^13, which
// keeps every intermediate value exact in a double (below 2^53): a
// letter step from there reaches at most about 10^15 before the next
// reduction, so the modulo is still exact and reductions are rare.
//
// As soon as a line's answer is decided -- a non-letter among the first
// two characters, a pattern violation, or a 35th character -- the rest
// of the line is skipped with Buffer.indexOf, a native memchr, instead
// of walking it byte by byte. Answers are written as bytes into a
// preallocated buffer that doubles only if a test of mostly empty lines
// makes the output longer than the input.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const names = readdirSync(inDir);
let name = names[0];
for (let k = 0; k < names.length; k++) {
  if (names[k].endsWith(".in")) {
    name = names[k];
    break;
  }
}
const buf = readFileSync(inDir + "/" + name);
const N = buf.length;

let cap = N > 1048576 ? N : 1048576;
let out = Buffer.allocUnsafe(cap);
let o = 0;
let i = 0;

while (i < N) {
  let n = 0; // non-space characters seen on this line
  let c0 = 88; // first letter, upper-cased ('X' until seen)
  let c1 = 88; // second letter
  let d2 = 0; // first check digit
  let d3 = 0; // second check digit
  let rem = 0; // body number mod 97, reduced lazily
  let bad = 0; // 1: answer is XX INVALID, 2: answer is CC INVALID

  while (i < N) {
    const b = buf[i++];
    if (b === 10) break; // LF ends the line
    if (b === 32) continue; // spaces are removed wherever they sit

    if (n === 0) {
      if (b >= 65 && b <= 90) c0 = b;
      else if (b >= 97 && b <= 122) c0 = b - 32;
      else { bad = 1; break; }
      n = 1;
      continue;
    }
    if (n === 1) {
      if (b >= 65 && b <= 90) c1 = b;
      else if (b >= 97 && b <= 122) c1 = b - 32;
      else { bad = 1; break; }
      n = 2;
      continue;
    }
    if (n === 2 || n === 3) {
      if (b < 48 || b > 57) { bad = 2; break; }
      if (n === 2) d2 = b - 48;
      else d3 = b - 48;
      n++;
      continue;
    }
    // Body character: a digit contributes one decimal digit, a letter
    // contributes its two-digit value (A=10 .. Z=35).
    if (b >= 48 && b <= 57) rem = rem * 10 + (b - 48);
    else if (b >= 65 && b <= 90) rem = rem * 100 + (b - 55);
    else if (b >= 97 && b <= 122) rem = rem * 100 + (b - 87);
    else { bad = 2; break; }
    if (rem > 10000000000000) rem %= 97;
    n++;
    if (n > 34) { bad = 2; break; }
  }

  if (bad !== 0) {
    // The answer is already decided; skip to just past the newline.
    const nl = buf.indexOf(10, i);
    i = nl === -1 ? N : nl + 1;
  }

  const head = ((c0 - 55) * 100 + (c1 - 55)) * 100 + d2 * 10 + d3;
  const valid =
    bad === 0 && n >= 15 && (rem * 27 + head) % 97 === 1;

  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap *= 2;
  }
  if (bad === 1 || n < 2) {
    out[o++] = 88; // X
    out[o++] = 88; // X
  } else {
    out[o++] = c0;
    out[o++] = c1;
  }
  out[o++] = 32; // space
  if (valid) {
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  } else {
    out[o++] = 73; // I
    out[o++] = 78; // N
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  }
  out[o++] = 10; // LF
}

const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
mkdirSync(outDir, { recursive: true });
const outPath = outDir + "/" + outName;
writeFileSync(outPath, out.subarray(0, o));
// Read the answer back and check its length, so a short write is loud.
if (readFileSync(outPath).length !== o) {
  throw new Error("output length mismatch");
}
