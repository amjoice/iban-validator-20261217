import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inName = readdirSync('/input')[0];
let data = readFileSync('/input/' + inName);
const rawLen = data.length;
if (rawLen > 0 && data[rawLen - 1] !== 10) data = Buffer.concat([data, Buffer.from('\n')]);
const total = data.length;
let capacity = total + total + 64;
let result = Buffer.allocUnsafe(capacity);
let pos = 0, cursor = 0;
while (cursor < total) {
  let codeA = 88, codeB = 88, prefix = 0, broken = 0, byte, letter, digit;
  do byte = data[cursor++]; while (byte === 32);
  letter = ((byte & ~32) - 65) >>> 0;
  if (letter < 26) { codeA = letter + 65; prefix = letter + 10; } else broken = 1;
  if (!broken) {
    do byte = data[cursor++]; while (byte === 32);
    letter = ((byte & ~32) - 65) >>> 0;
    if (letter < 26) { codeB = letter + 65; prefix = prefix * 100 + (letter + 10); }
    else { broken = 1; codeA = 88; }
  }
  if (!broken) {
    do byte = data[cursor++]; while (byte === 32);
    digit = byte - 48;
    if ((digit >>> 0) < 10) prefix = prefix * 10 + digit; else broken = 1;
    if (!broken) {
      do byte = data[cursor++]; while (byte === 32);
      digit = byte - 48;
      if ((digit >>> 0) < 10) prefix = prefix * 10 + digit; else broken = 1;
    }
  }
  let ibanLen = 4, remainder = 0;
  if (!broken) {
    for (;;) {
      const ch = data[cursor++];
      const firstDigit = ch - 48;
      if ((firstDigit >>> 0) < 10) {
        const secondDigit = data[cursor] - 48;
        if ((secondDigit >>> 0) < 10) {
          cursor++;
          remainder = remainder * 100 + (firstDigit * 10 + secondDigit);
          ibanLen += 2;
        } else { remainder = remainder * 10 + firstDigit; ibanLen++; }
      } else if (ch === 32) continue;
      else {
        const letterVal = ((ch & ~32) - 65) >>> 0;
        if (letterVal < 26) { remainder = remainder * 100 + (letterVal + 10); ibanLen++; }
        else if (ch === 10) break;
        else { broken = 1; break; }
      }
      if (ibanLen > 34) { broken = 1; break; }
      if (remainder > 20000000) remainder %= 97;
    }
  }
  if (broken && data[cursor - 1] !== 10) {
    const nextNl = data.indexOf(10, cursor);
    cursor = nextNl === -1 ? total : nextNl + 1;
  }
  if (pos + 11 > capacity) {
    const grown = Buffer.allocUnsafe(capacity + capacity);
    result.copy(grown, 0, 0, pos);
    result = grown;
    capacity += capacity;
  }
  const isValid = !broken && ibanLen >= 15 && (remainder * 27 + prefix) % 97 === 1;
  result[pos] = codeA;
  result[pos + 1] = codeB;
  result[pos + 2] = 32;
  if (isValid) {
    result[pos + 3] = 86; result[pos + 4] = 65; result[pos + 5] = 76;
    result[pos + 6] = 73; result[pos + 7] = 68; result[pos + 8] = 10;
    pos += 9;
  } else {
    result[pos + 3] = 73; result[pos + 4] = 78; result[pos + 5] = 86;
    result[pos + 6] = 65; result[pos + 7] = 76; result[pos + 8] = 73;
    result[pos + 9] = 68; result[pos + 10] = 10;
    pos += 11;
  }
}
writeFileSync('/output/' + inName.slice(0, -3) + '.out', result.subarray(0, pos));
