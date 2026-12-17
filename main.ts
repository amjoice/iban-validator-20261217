import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
let buf = readFileSync('/input/' + name);
const n0 = buf.length;
if (n0 > 0 && buf[n0 - 1] !== 10) buf = Buffer.concat([buf, Buffer.from('\n')]);
const n = buf.length;
let cap = n * 2 + 64;
let out = Buffer.allocUnsafe(cap);
let o = 0;
let i = 0;
while (i < n) {
  let cc0 = 88, cc1 = 88, head = 0, bad = 0, c, u, d;
  do c = buf[i++]; while (c === 32);
  u = ((c & ~32) - 65) >>> 0;
  if (u >= 26) bad = 1; else { cc0 = u + 65; head = u + 10; }
  if (!bad) {
    do c = buf[i++]; while (c === 32);
    u = ((c & ~32) - 65) >>> 0;
    if (u >= 26) { bad = 1; cc0 = 88; } else { cc1 = u + 65; head = head * 100 + u + 10; }
  }
  if (!bad) {
    do c = buf[i++]; while (c === 32);
    d = c - 48;
    if ((d >>> 0) >= 10) bad = 1; else head = head * 10 + d;
    if (!bad) {
      do c = buf[i++]; while (c === 32);
      d = c - 48;
      if ((d >>> 0) >= 10) bad = 1; else head = head * 10 + d;
    }
  }
  let len = 4, rem = 0;
  if (!bad) {
    while (true) {
      const ch = buf[i++];
      const dd = ch - 48;
      if ((dd >>> 0) < 10) {
        const d2 = buf[i] - 48;
        if ((d2 >>> 0) < 10) { i++; rem = rem * 100 + dd * 10 + d2; len += 2; }
        else { rem = rem * 10 + dd; len++; }
      } else if (ch === 32) continue;
      else {
        const uu = ((ch & ~32) - 65) >>> 0;
        if (uu < 26) { rem = rem * 100 + uu + 10; len++; }
        else if (ch === 10) break;
        else { bad = 1; break; }
      }
      if (len > 34) { bad = 1; break; }
      if (rem > 20000000) rem %= 97;
    }
  }
  if (bad && buf[i - 1] !== 10) {
    const nl = buf.indexOf(10, i);
    i = nl === -1 ? n : nl + 1;
  }
  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap *= 2;
  }
  const valid = !bad && len >= 15 && (rem * 27 + head) % 97 === 1;
  out[o] = cc0; out[o + 1] = cc1;
  if (valid) {
    out[o + 2] = 32; out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76;
    out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 2] = 32; out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86;
    out[o + 6] = 65; out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68;
    out[o + 10] = 10;
    o += 11;
  }
}
writeFileSync('/output/' + name.slice(0, -3) + '.out', out.subarray(0, o));
