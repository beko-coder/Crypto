import { mod, modInverse } from './mathCrypto';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const FRENCH_FREQUENCIES: Record<string, number> = {
  E: 17.1, A: 8.1, S: 7.9, I: 7.5, T: 7.2, N: 7.1, R: 6.6, U: 6.3,
  L: 5.5, O: 5.4, D: 3.7, C: 3.2, P: 3.0, M: 3.0, V: 1.6, Q: 1.4,
  F: 1.1, B: 0.9, G: 0.9, H: 0.7, J: 0.5, X: 0.4, Y: 0.3, Z: 0.1, W: 0.1, K: 0.05,
};

export function normalizeLetters(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export interface LetterStep {
  index: number;
  inputChar: string;
  inputVal: number;
  formula: string;
  outputVal: number;
  outputChar: string;
}

export function caesarCipher(text: string, shift: number, mode: 'encrypt' | 'decrypt') {
  const clean = normalizeLetters(text);
  const k = mod(Math.trunc(shift), 26);
  const steps: LetterStep[] = [];
  let output = '';
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const p = ch.charCodeAt(0) - 65;
    const outVal = mode === 'encrypt' ? mod(p + k, 26) : mod(p - k, 26);
    const outChar = ALPHABET[outVal];
    output += outChar;
    steps.push({
      index: i, inputChar: ch, inputVal: p,
      formula: mode === 'encrypt' ? `(${p} + ${k}) mod 26 = ${outVal}` : `(${p} - ${k}) mod 26 = ${outVal}`,
      outputVal: outVal, outputChar: outChar,
    });
  }
  return { output, steps };
}

export function caesarBruteForce(cipherText: string) {
  return Array.from({ length: 26 }, (_, k) => ({
    key: k,
    candidate: caesarCipher(cipherText, k, 'decrypt').output,
  }));
}

export function affineCipher(text: string, k1: number, k2: number, mode: 'encrypt' | 'decrypt') {
  const a = mod(Math.trunc(k1), 26);
  const b = mod(Math.trunc(k2), 26);
  const invRes = modInverse(a, 26);
  if (!invRes.exists || invRes.inverse === null) {
    return {
      valid: false,
      error: `Clé invalide : pgcd(${a}, 26) = ${invRes.gcd} ≠ 1. Valeurs autorisées pour k1 : 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25.`,
      output: '',
      steps: [] as LetterStep[],
    };
  }
  const aInv = invRes.inverse;
  const clean = normalizeLetters(text);
  const steps: LetterStep[] = [];
  let output = '';
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const x = ch.charCodeAt(0) - 65;
    const outVal = mode === 'encrypt' ? mod(a * x + b, 26) : mod(aInv * (x - b), 26);
    const outChar = ALPHABET[outVal];
    output += outChar;
    steps.push({
      index: i, inputChar: ch, inputVal: x,
      formula: mode === 'encrypt' ? `(${a}×${x} + ${b}) mod 26 = ${outVal}` : `${aInv}×(${x} - ${b}) mod 26 = ${outVal}`,
      outputVal: outVal, outputChar: outChar,
    });
  }
  return { valid: true, k1Inv: aInv, output, steps };
}

export interface VigenereStep extends LetterStep {
  keyChar: string;
  keyVal: number;
}

export function vigenereCipher(text: string, key: string, mode: 'encrypt' | 'decrypt') {
  const cleanText = normalizeLetters(text);
  const cleanKey = normalizeLetters(key);
  if (!cleanKey.length) {
    return { valid: false, error: 'La clé doit contenir au moins une lettre A–Z.', output: '', steps: [] as VigenereStep[] };
  }
  const steps: VigenereStep[] = [];
  let output = '';
  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const kch = cleanKey[i % cleanKey.length];
    const p = ch.charCodeAt(0) - 65;
    const k = kch.charCodeAt(0) - 65;
    const outVal = mode === 'encrypt' ? mod(p + k, 26) : mod(p - k, 26);
    const outChar = ALPHABET[outVal];
    output += outChar;
    steps.push({
      index: i, inputChar: ch, inputVal: p, keyChar: kch, keyVal: k,
      formula: mode === 'encrypt' ? `(${p} + ${k}) mod 26 = ${outVal}` : `(${p} - ${k}) mod 26 = ${outVal}`,
      outputVal: outVal, outputChar: outChar,
    });
  }
  return { valid: true, output, steps };
}

export function generateRandomKey(length: number): string {
  let out = '';
  for (let i = 0; i < Math.max(1, length); i++) out += ALPHABET[Math.floor(Math.random() * 26)];
  return out;
}

export interface PlayfairStep {
  pair: string;
  rule: 'Même ligne' | 'Même colonne' | 'Rectangle';
  coordsA: [number, number];
  coordsB: [number, number];
  outputPair: string;
}

export function buildPlayfairMatrix(key: string, excludeW = true): string[][] {
  let cleanKey = normalizeLetters(key);
  cleanKey = excludeW ? cleanKey.replace(/W/g, 'V') : cleanKey.replace(/J/g, 'I');
  const pool = excludeW ? 'ABCDEFGHIJKLMNOPQRSTUVXYZ' : 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  const seen = new Set<string>();
  const flat: string[] = [];
  for (const ch of cleanKey + pool) {
    if (!seen.has(ch)) {
      seen.add(ch);
      flat.push(ch);
    }
  }
  return Array.from({ length: 5 }, (_, r) => flat.slice(r * 5, r * 5 + 5));
}

export function playfairCipher(text: string, key: string, mode: 'encrypt' | 'decrypt', excludeW = true) {
  const matrix = buildPlayfairMatrix(key, excludeW);
  const pos = new Map<string, [number, number]>();
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) pos.set(matrix[r][c], [r, c]);

  let clean = normalizeLetters(text);
  clean = excludeW ? clean.replace(/W/g, 'V') : clean.replace(/J/g, 'I');
  const digrams: string[] = [];
  if (mode === 'encrypt') {
    let i = 0;
    while (i < clean.length) {
      const a = clean[i];
      const b = clean[i + 1];
      if (!b || a === b) {
        digrams.push(a + 'X');
        i += 1;
      } else {
        digrams.push(a + b);
        i += 2;
      }
    }
  } else {
    for (let i = 0; i + 1 < clean.length; i += 2) digrams.push(clean[i] + clean[i + 1]);
  }

  const delta = mode === 'encrypt' ? 1 : 4;
  const steps: PlayfairStep[] = [];
  let output = '';
  for (const pair of digrams) {
    const [r1, c1] = pos.get(pair[0])!;
    const [r2, c2] = pos.get(pair[1])!;
    let outA: string, outB: string;
    let rule: PlayfairStep['rule'];
    if (r1 === r2) {
      rule = 'Même ligne';
      outA = matrix[r1][(c1 + delta) % 5];
      outB = matrix[r2][(c2 + delta) % 5];
    } else if (c1 === c2) {
      rule = 'Même colonne';
      outA = matrix[(r1 + delta) % 5][c1];
      outB = matrix[(r2 + delta) % 5][c2];
    } else {
      rule = 'Rectangle';
      outA = matrix[r1][c2];
      outB = matrix[r2][c1];
    }
    output += outA + outB;
    steps.push({ pair, rule, coordsA: [r1, c1], coordsB: [r2, c2], outputPair: outA + outB });
  }
  return { matrix, digrams, output, steps };
}

export function getColumnKeyOrder(keyword: string): number[] {
  const clean = normalizeLetters(keyword);
  const indexed = clean.split('').map((ch, idx) => ({ ch, idx }));
  indexed.sort((a, b) => (a.ch === b.ch ? a.idx - b.idx : a.ch.localeCompare(b.ch)));
  const ranks = new Array<number>(clean.length);
  indexed.forEach((item, rank) => { ranks[item.idx] = rank + 1; });
  return ranks;
}

export function columnarTransposition(text: string, keywordOrCols: string, mode: 'encrypt' | 'decrypt', complex: boolean) {
  const clean = normalizeLetters(text);
  let numCols: number;
  let order: number[];
  if (complex) {
    const cleanKey = normalizeLetters(keywordOrCols) || 'CLE';
    numCols = cleanKey.length;
    order = getColumnKeyOrder(cleanKey);
  } else {
    numCols = Math.max(2, Math.min(20, parseInt(keywordOrCols, 10) || 6));
    order = Array.from({ length: numCols }, (_, i) => i + 1);
  }
  const numRows = Math.max(1, Math.ceil(clean.length / numCols));
  const paddedLen = numRows * numCols;
  const padChars = 'XYZABCDEFGHIJKLMNOPQRSTUVWXYZ';

  if (mode === 'encrypt') {
    let padded = clean;
    let pIdx = 0;
    while (padded.length < paddedLen) padded += padChars[pIdx++ % padChars.length];
    const grid = Array.from({ length: numRows }, (_, r) => padded.slice(r * numCols, (r + 1) * numCols).split(''));
    const columnReads: Array<{ rank: number; colIndex: number; content: string }> = [];
    let output = '';
    for (let rank = 1; rank <= numCols; rank++) {
      const colIndex = order.indexOf(rank);
      let colStr = '';
      for (let r = 0; r < numRows; r++) colStr += grid[r][colIndex];
      columnReads.push({ rank, colIndex, content: colStr });
      output += colStr;
    }
    return { grid, order, output, columnReads };
  } else {
    const grid = Array.from({ length: numRows }, () => new Array<string>(numCols).fill(''));
    const columnReads: Array<{ rank: number; colIndex: number; content: string }> = [];
    let cursor = 0;
    for (let rank = 1; rank <= numCols; rank++) {
      const colIndex = order.indexOf(rank);
      const chunk = clean.slice(cursor, cursor + numRows);
      cursor += numRows;
      columnReads.push({ rank, colIndex, content: chunk });
      for (let r = 0; r < numRows; r++) grid[r][colIndex] = chunk[r] || '';
    }
    return { grid, order, output: grid.map((r) => r.join('')).join(''), columnReads };
  }
}

export function frequencyAnalysis(text: string) {
  const clean = normalizeLetters(text);
  const total = clean.length;
  const map: Record<string, number> = {};
  for (const ch of ALPHABET) map[ch] = 0;
  for (const ch of clean) map[ch]++;
  let sumNi = 0;
  const counts = ALPHABET.split('').map((letter) => {
    const count = map[letter];
    sumNi += count * (count - 1);
    return {
      letter, count,
      percent: total > 0 ? Number(((count / total) * 100).toFixed(2)) : 0,
      frenchRef: FRENCH_FREQUENCIES[letter] ?? 0,
    };
  });
  const ic = total > 1 ? sumNi / (total * (total - 1)) : 0;
  return { total, counts, ic };
}

export function friedmanKeyLengthTest(cipherText: string, maxLen = 8) {
  const clean = normalizeLetters(cipherText);
  return Array.from({ length: maxLen }, (_, idx) => {
    const k = idx + 1;
    const groups = Array.from({ length: k }, () => '');
    for (let i = 0; i < clean.length; i++) groups[i % k] += clean[i];
    const groupICs = groups.map((g) => Number(frequencyAnalysis(g).ic.toFixed(5)));
    const avg = groupICs.reduce((a, b) => a + b, 0) / groupICs.length;
    return { keyLength: k, groupICs, averageIC: Number(avg.toFixed(5)) };
  });
}
