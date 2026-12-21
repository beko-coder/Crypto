import { euclideanAlgorithm, isPrime, modBig, modExpBig, modInverse, modInverseBig, toHex } from './mathCrypto';
import { aes128ProcessBlock } from './symmetricCiphers';

export function rsaKeyGen(p: number, q: number, e: number) {
  if (!isPrime(p) || !isPrime(q)) {
    return { valid: false, error: 'p et q doivent être deux nombres premiers.', p, q, n: 0, phi: 0, e, d: 0, bezoutInfo: '' };
  }
  if (p === q) return { valid: false, error: 'p et q doivent être distincts.', p, q, n: 0, phi: 0, e, d: 0, bezoutInfo: '' };
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  if (e <= 1 || e >= phi) return { valid: false, error: `e doit vérifier 1 < e < φ(n) = ${phi}.`, p, q, n, phi, e, d: 0, bezoutInfo: '' };
  const inv = modInverse(e, phi);
  if (!inv.exists || inv.inverse === null) {
    return { valid: false, error: `pgcd(${e}, ${phi}) = ${inv.gcd} ≠ 1.`, p, q, n, phi, e, d: 0, bezoutInfo: '' };
  }
  return {
    valid: true, p, q, n, phi, e, d: inv.inverse,
    bezoutInfo: `(${inv.bezout.u})×${phi} + (${inv.bezout.v})×${e} = 1 ⇒ d ≡ ${inv.bezout.v} ≡ ${inv.inverse} (mod ${phi})`,
  };
}

export const rsaEncrypt = (m: number, e: number, n: number) => Number(modExpBig(BigInt(m), BigInt(e), BigInt(n)));
export const rsaDecrypt = (c: number, d: number, n: number) => Number(modExpBig(BigInt(c), BigInt(d), BigInt(n)));
export const rsaSign = (m: number, d: number, n: number) => Number(modExpBig(BigInt(m), BigInt(d), BigInt(n)));
export function rsaVerify(m: number, s: number, e: number, n: number) {
  const recovered = Number(modExpBig(BigInt(s), BigInt(e), BigInt(n)));
  return { valid: recovered === ((m % n) + n) % n, recovered };
}

export function elGamalEncrypt(p: number, g: number, a: number, m: number, k: number) {
  if (!isPrime(p)) return { valid: false, error: 'p doit être premier.', A: 0, y1: 0, Ak: 0, y2: 0, lambda: 0, decrypted: 0 };
  const P = BigInt(p);
  const A = modExpBig(BigInt(g), BigInt(a), P);
  const y1 = modExpBig(BigInt(g), BigInt(k), P);
  const Ak = modExpBig(A, BigInt(k), P);
  const y2 = (BigInt(m) * Ak) % P;
  const y1a = modExpBig(y1, BigInt(a), P);
  const lambda = modInverseBig(y1a, P) ?? 0n;
  const decrypted = (y2 * lambda) % P;
  return { valid: true, A: Number(A), y1: Number(y1), Ak: Number(Ak), y2: Number(y2), lambda: Number(lambda), decrypted: Number(decrypted) };
}

export function elGamalSignAndVerify(p: number, g: number, a: number, m: number, k: number) {
  if (!isPrime(p)) {
    return { valid: false, error: 'p doit être premier.', A: 0, kInv: 0, b: 0, c: 0, verifLeft: 0, verifRight: 0, signatureValid: false };
  }
  const pMinus1 = p - 1;
  const gcdCheck = euclideanAlgorithm(k, pMinus1).gcd;
  if (gcdCheck !== 1) {
    return {
      valid: false, error: `k doit être inversible mod (p-1)=${pMinus1}, or pgcd(${k}, ${pMinus1}) = ${gcdCheck}.`,
      A: 0, kInv: 0, b: 0, c: 0, verifLeft: 0, verifRight: 0, signatureValid: false,
    };
  }
  const P = BigInt(p), PM1 = BigInt(pMinus1);
  const A = modExpBig(BigInt(g), BigInt(a), P);
  const b = modExpBig(BigInt(g), BigInt(k), P);
  const kInv = modInverseBig(BigInt(k), PM1)!;
  const c = modBig((BigInt(m) - BigInt(a) * b) * kInv, PM1);
  const verifLeft = (modExpBig(A, b, P) * modExpBig(b, c, P)) % P;
  const verifRight = modExpBig(BigInt(g), BigInt(m), P);
  return {
    valid: true, A: Number(A), kInv: Number(kInv), b: Number(b), c: Number(c),
    verifLeft: Number(verifLeft), verifRight: Number(verifRight), signatureValid: verifLeft === verifRight,
  };
}

export function diffieHellmanExchange(p: number, g: number, a: number, b: number) {
  const P = BigInt(p);
  const A = modExpBig(BigInt(g), BigInt(a), P);
  const B = modExpBig(BigInt(g), BigInt(b), P);
  const aliceSecret = modExpBig(B, BigInt(a), P);
  const bobSecret = modExpBig(A, BigInt(b), P);
  return { p, g, a, b, A: Number(A), B: Number(B), aliceSecret: Number(aliceSecret), bobSecret: Number(bobSecret), match: aliceSecret === bobSecret };
}

export interface SHA1RoundTrace {
  t: number; stage: number; W: string; K: string; A: string; B: string; C: string; D: string; E: string;
}

const rotl32 = (v: number, s: number) => ((v << s) | (v >>> (32 - s))) >>> 0;

export function sha1WithTrace(message: string) {
  const raw = Array.from(new TextEncoder().encode(message));
  const bitLen = raw.length * 8;
  const bytes = [...raw, 0x80];
  while ((bytes.length * 8) % 512 !== 448) bytes.push(0);
  const hiLen = Math.floor(bitLen / 0x100000000);
  const loLen = bitLen >>> 0;
  bytes.push((hiLen >>> 24) & 0xff, (hiLen >>> 16) & 0xff, (hiLen >>> 8) & 0xff, hiLen & 0xff);
  bytes.push((loLen >>> 24) & 0xff, (loLen >>> 16) & 0xff, (loLen >>> 8) & 0xff, loLen & 0xff);

  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const initialH = [h0,h1,h2,h3,h4].map((x) => toHex(x, 8));
  const numBlocks = bytes.length / 64;
  const firstBlockRounds: SHA1RoundTrace[] = [];

  for (let blk = 0; blk < numBlocks; blk++) {
    const W = new Array<number>(80);
    const off = blk * 64;
    for (let j = 0; j < 16; j++) {
      W[j] = ((bytes[off+j*4]<<24)|(bytes[off+j*4+1]<<16)|(bytes[off+j*4+2]<<8)|bytes[off+j*4+3]) >>> 0;
    }
    for (let j = 16; j < 80; j++) W[j] = rotl32(W[j-16] ^ W[j-14] ^ W[j-8] ^ W[j-3], 1);

    let A = h0, B = h1, C = h2, D = h3, E = h4;
    for (let t = 0; t < 80; t++) {
      let f: number, K: number, stage: number;
      if (t < 20) { f = ((B & C) | (~B & D)) >>> 0; K = 0x5a827999; stage = 1; }
      else if (t < 40) { f = (B ^ C ^ D) >>> 0; K = 0x6ed9eba1; stage = 2; }
      else if (t < 60) { f = ((B & C) | (B & D) | (C & D)) >>> 0; K = 0x8f1bbcdc; stage = 3; }
      else { f = (B ^ C ^ D) >>> 0; K = 0xca62c1d6; stage = 4; }
      const temp = (rotl32(A, 5) + f + E + K + W[t]) >>> 0;
      E = D; D = C; C = rotl32(B, 30); B = A; A = temp;
      if (blk === 0) {
        firstBlockRounds.push({
          t, stage, W: toHex(W[t], 8), K: toHex(K, 8),
          A: toHex(A, 8), B: toHex(B, 8), C: toHex(C, 8), D: toHex(D, 8), E: toHex(E, 8),
        });
      }
    }
    h0 = (h0 + A) >>> 0; h1 = (h1 + B) >>> 0; h2 = (h2 + C) >>> 0; h3 = (h3 + D) >>> 0; h4 = (h4 + E) >>> 0;
  }
  const finalH = [h0,h1,h2,h3,h4].map((x) => toHex(x, 8));
  return { digestHex: finalH.join(''), bitLength: bitLen, paddedBitLength: bytes.length * 8, numBlocks, initialH, finalH, firstBlockRounds };
}

export function cbcMacAes128(message: string, keyHex: string) {
  const raw = Array.from(new TextEncoder().encode(message));
  const padLen = 16 - (raw.length % 16);
  const padded = [...raw, ...new Array<number>(padLen).fill(padLen)];
  const cleanKey = keyHex.replace(/[^0-9a-fA-F]/g, '').padEnd(32, '0').slice(0, 32).toUpperCase();
  let prevHex = '00000000000000000000000000000000';
  const blocks: Array<{ blockIndex: number; blockHex: string; xoredHex: string; cipherHex: string }> = [];
  for (let i = 0; i < padded.length; i += 16) {
    const chunk = padded.slice(i, i + 16);
    const blockHex = chunk.map((b) => toHex(b, 2)).join('');
    let xoredHex = '';
    for (let j = 0; j < 16; j++) xoredHex += toHex(parseInt(prevHex.slice(j*2, j*2+2), 16) ^ chunk[j], 2);
    const cipherHex = aes128ProcessBlock(xoredHex, cleanKey, 'encrypt').outputHex;
    blocks.push({ blockIndex: i / 16 + 1, blockHex, xoredHex, cipherHex });
    prevHex = cipherHex;
  }
  return { macHex: prevHex, blocks };
}
