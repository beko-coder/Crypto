export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function modBig(n: bigint, m: bigint): bigint {
  return ((n % m) + m) % m;
}

export interface EuclidStep {
  step: number;
  a: number;
  b: number;
  q: number;
  r: number;
  equation: string;
}

export function euclideanAlgorithm(aInput: number, bInput: number): {
  gcd: number;
  steps: EuclidStep[];
} {
  let a = Math.abs(Math.trunc(aInput));
  let b = Math.abs(Math.trunc(bInput));
  if (a < b) [a, b] = [b, a];
  const steps: EuclidStep[] = [];
  let step = 1;
  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    steps.push({ step, a, b, q, r, equation: `${a} = ${q} × ${b} + ${r}` });
    a = b;
    b = r;
    step++;
  }
  return { gcd: a, steps };
}

export interface ExtendedEuclidStep {
  step: number;
  a: number;
  b: number;
  q: number;
  r: number;
  u: number;
  v: number;
}

export function extendedEuclidean(aInput: number, bInput: number): {
  gcd: number;
  u: number;
  v: number;
  steps: ExtendedEuclidStep[];
} {
  let a = Math.abs(Math.trunc(aInput));
  let b = Math.abs(Math.trunc(bInput));
  let u2 = 1, u1 = 0;
  let v2 = 0, v1 = 1;
  const steps: ExtendedEuclidStep[] = [];
  let step = 1;
  while (b > 0) {
    const q = Math.floor(a / b);
    const r = a - q * b;
    const u = u2 - q * u1;
    const v = v2 - q * v1;
    steps.push({ step, a, b, q, r, u, v });
    a = b;
    b = r;
    u2 = u1;
    u1 = u;
    v2 = v1;
    v1 = v;
    step++;
  }
  return { gcd: a, u: u2, v: v2, steps };
}

export function modInverse(x: number, n: number): {
  exists: boolean;
  inverse: number | null;
  gcd: number;
  bezout: { u: number; v: number };
  steps: ExtendedEuclidStep[];
} {
  if (n <= 1) return { exists: false, inverse: null, gcd: 0, bezout: { u: 0, v: 0 }, steps: [] };
  const xNorm = mod(x, n);
  const res = extendedEuclidean(n, xNorm);
  if (res.gcd !== 1) {
    return { exists: false, inverse: null, gcd: res.gcd, bezout: { u: res.u, v: res.v }, steps: res.steps };
  }
  return {
    exists: true,
    inverse: mod(res.v, n),
    gcd: 1,
    bezout: { u: res.u, v: res.v },
    steps: res.steps,
  };
}

export function modInverseBig(a: bigint, m: bigint): bigint | null {
  let oldR = m;
  let r = modBig(a, m);
  let oldT = 0n;
  let t = 1n;
  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldT, t] = [t, oldT - q * t];
  }
  if (oldR !== 1n) return null;
  return modBig(oldT, m);
}

export interface ModExpStep {
  bitIndex: number;
  bit: string;
  operation: string;
  resultAfter: string;
}

export function modExpBig(base: bigint, exp: bigint, modulus: bigint): bigint {
  if (modulus === 1n) return 0n;
  let result = 1n;
  let b = modBig(base, modulus);
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % modulus;
    e >>= 1n;
    b = (b * b) % modulus;
  }
  return result;
}

export function modExpWithSteps(base: number, exp: number, modulus: number): {
  result: number;
  binaryExp: string;
  reducedBase: number;
  steps: ModExpStep[];
} {
  const m = BigInt(Math.max(1, Math.trunc(modulus)));
  const eVal = BigInt(Math.max(0, Math.trunc(exp)));
  const bReduced = modBig(BigInt(Math.trunc(base)), m);
  const binary = eVal.toString(2);
  let acc = 1n;
  const steps: ModExpStep[] = [];
  for (let i = 0; i < binary.length; i++) {
    const bit = binary[i];
    const squared = (acc * acc) % m;
    if (bit === '1') {
      const next = (squared * bReduced) % m;
      steps.push({
        bitIndex: i,
        bit,
        operation: `(${acc}² × ${bReduced}) mod ${m} = (${squared} × ${bReduced}) mod ${m}`,
        resultAfter: next.toString(),
      });
      acc = next;
    } else {
      steps.push({
        bitIndex: i,
        bit,
        operation: `${acc}² mod ${m}`,
        resultAfter: squared.toString(),
      });
      acc = squared;
    }
  }
  return { result: Number(acc), binaryExp: binary, reducedBase: Number(bReduced), steps };
}

export function isPrime(n: number): boolean {
  const x = Math.trunc(n);
  if (x < 2) return false;
  if (x === 2 || x === 3) return true;
  if (x % 2 === 0 || x % 3 === 0) return false;
  for (let i = 5; i * i <= x; i += 6) {
    if (x % i === 0 || x % (i + 2) === 0) return false;
  }
  return true;
}

export function primeFactors(nInput: number): Array<{ prime: number; exponent: number }> {
  let n = Math.abs(Math.trunc(nInput));
  const factors: Array<{ prime: number; exponent: number }> = [];
  if (n < 2) return factors;
  let d = 2;
  while (d * d <= n) {
    let exp = 0;
    while (n % d === 0) {
      exp++;
      n = Math.floor(n / d);
    }
    if (exp > 0) factors.push({ prime: d, exponent: exp });
    d = d === 2 ? 3 : d + 2;
  }
  if (n > 1) factors.push({ prime: n, exponent: 1 });
  return factors;
}

export function eulerPhi(nInput: number): {
  phi: number;
  factors: Array<{ prime: number; exponent: number }>;
  invertibleElements: number[];
} {
  const n = Math.trunc(nInput);
  if (n <= 0) return { phi: 0, factors: [], invertibleElements: [] };
  if (n === 1) return { phi: 1, factors: [], invertibleElements: [1] };
  const factors = primeFactors(n);
  let result = n;
  for (const { prime } of factors) result = Math.floor(result / prime) * (prime - 1);
  const invertibleElements: number[] = [];
  if (n <= 100) {
    for (let i = 1; i < n; i++) {
      if (euclideanAlgorithm(i, n).gcd === 1) invertibleElements.push(i);
    }
  }
  return { phi: result, factors, invertibleElements };
}

export function findPrimitiveRoots(p: number): number[] {
  if (!isPrime(p) || p > 500) return [];
  const phi = p - 1;
  const factors = primeFactors(phi).map((f) => f.prime);
  const roots: number[] = [];
  for (let g = 2; g < p; g++) {
    let ok = true;
    for (const q of factors) {
      if (modExpBig(BigInt(g), BigInt(phi / q), BigInt(p)) === 1n) {
        ok = false;
        break;
      }
    }
    if (ok) roots.push(g);
  }
  return roots;
}

export function gf256Add(a: number, b: number): number {
  return (a ^ b) & 0xff;
}

export function gf256Mul(aInput: number, bInput: number): number {
  let a = aInput & 0xff;
  let b = bInput & 0xff;
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if ((b & 1) !== 0) p ^= a;
    const hi = (a & 0x80) !== 0;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p & 0xff;
}

export function gf256Pow(base: number, exp: number): number {
  let res = 1;
  let b = base & 0xff;
  let e = exp;
  while (e > 0) {
    if ((e & 1) === 1) res = gf256Mul(res, b);
    b = gf256Mul(b, b);
    e >>= 1;
  }
  return res;
}

export function gf256Inv(a: number): number {
  const v = a & 0xff;
  return v === 0 ? 0 : gf256Pow(v, 254);
}

export function byteToPolynomial(byteVal: number): string {
  const v = byteVal & 0xff;
  if (v === 0) return '0';
  const terms: string[] = [];
  for (let i = 7; i >= 0; i--) {
    if ((v >> i) & 1) {
      if (i === 0) terms.push('1');
      else if (i === 1) terms.push('x');
      else terms.push(`x^${i}`);
    }
  }
  return terms.join(' + ');
}

export function toHex(byteVal: number, width = 2): string {
  return (byteVal >>> 0).toString(16).toUpperCase().padStart(width, '0');
}
