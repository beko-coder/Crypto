import { euclideanAlgorithm, modExpBig } from './mathCrypto';

export interface BBSStep {
  i: number;
  xi: string;
  bit: number;
}

export function runBBS(p: number, q: number, seed: number, numBits: number) {
  if (p % 4 !== 3 || q % 4 !== 3) {
    return {
      valid: false,
      error: 'Pour BBS, p et q doivent être premiers et congrus à 3 modulo 4 (ex. p=11, q=19).',
      n: p * q, x0: 0, bits: '', steps: [] as BBSStep[],
    };
  }
  const n = p * q;
  if (euclideanAlgorithm(seed, n).gcd !== 1) {
    return { valid: false, error: `pgcd(${seed}, ${n}) ≠ 1.`, n, x0: 0, bits: '', steps: [] as BBSStep[] };
  }
  const bigN = BigInt(n);
  let x = modExpBig(BigInt(seed), 2n, bigN);
  const x0 = Number(x);
  const steps: BBSStep[] = [];
  let bits = '';
  const count = Math.max(1, Math.min(64, Math.trunc(numBits)));
  for (let i = 1; i <= count; i++) {
    x = (x * x) % bigN;
    const bit = Number(x & 1n);
    bits += String(bit);
    steps.push({ i, xi: x.toString(), bit });
  }
  return { valid: true, n, x0, bits, steps };
}

export interface LFSRStep {
  clk: number;
  state: number[];
  outputBit: number;
  feedbackBit: number;
}

export function runLFSR(initialState: number[], feedbackCoeffs: number[], maxSteps = 32) {
  const m = initialState.length;
  const maxTheoreticalPeriod = Math.pow(2, m) - 1;
  let state = initialState.map((b) => (b ? 1 : 0));
  const coeffs = feedbackCoeffs.map((b) => (b ? 1 : 0));
  const initKey = state.join('');
  const steps: LFSRStep[] = [];
  let outputSequence = '';
  let period = 0;
  const limit = Math.max(maxSteps, Math.min(64, maxTheoreticalPeriod + 2));

  for (let clk = 0; clk < limit; clk++) {
    const outputBit = state[m - 1];
    let fb = 0;
    for (let idx = 0; idx < m; idx++) fb ^= coeffs[idx] & state[idx];
    steps.push({ clk, state: [...state], outputBit, feedbackBit: fb });
    outputSequence += String(outputBit);
    state = [fb, ...state.slice(0, m - 1)];
    if (period === 0 && state.join('') === initKey) period = clk + 1;
    if (period > 0 && clk >= Math.max(period + 1, maxSteps - 1)) break;
  }

  const polyTerms: string[] = [`x^${m}`];
  for (let idx = 0; idx < m; idx++) {
    const power = m - 1 - idx;
    if (coeffs[idx] === 1) {
      if (power === 0) polyTerms.push('1');
      else if (power === 1) polyTerms.push('x');
      else polyTerms.push(`x^${power}`);
    }
  }
  return { steps, outputSequence, period: period || steps.length, maxTheoreticalPeriod, polynomial: polyTerms.join(' + ') };
}

export type BlockMode = 'ECB' | 'CBC' | 'CFB' | 'OFB' | 'CTR';

export interface ModeBlockStep {
  blockIndex: number;
  inputBlock: number;
  intermediate: string;
  outputBlock: number;
  formula: string;
}

function toyBlockEncrypt(block: number, key: number): number {
  const x = (block ^ key) & 0xff;
  const rot = ((x << 3) | (x >>> 5)) & 0xff;
  return (rot * 17 + 43) & 0xff;
}

function toyBlockDecrypt(block: number, key: number): number {
  const unAff = (((block - 43) & 0xff) * 241) & 0xff;
  const unRot = ((unAff >>> 3) | (unAff << 5)) & 0xff;
  return (unRot ^ key) & 0xff;
}

export function simulateBlockMode(
  blocks: number[],
  key: number,
  ivOrCounter: number,
  mode: BlockMode,
  direction: 'encrypt' | 'decrypt'
) {
  const k = key & 0xff;
  const iv = ivOrCounter & 0xff;
  const outputBlocks: number[] = [];
  const steps: ModeBlockStep[] = [];
  const hex = (v: number) => '0x' + (v & 0xff).toString(16).toUpperCase().padStart(2, '0');
  let prevCipher = iv;
  let prevZ = iv;

  blocks.forEach((blk, i) => {
    const b = blk & 0xff;
    let out = 0, intermediate = '', formula = '';
    if (mode === 'ECB') {
      out = direction === 'encrypt' ? toyBlockEncrypt(b, k) : toyBlockDecrypt(b, k);
      intermediate = `${direction === 'encrypt' ? 'E_k' : 'D_k'}(${hex(b)})`;
      formula = direction === 'encrypt' ? `c_${i} = E_k(m_${i})` : `m_${i} = D_k(c_${i})`;
    } else if (mode === 'CBC') {
      if (direction === 'encrypt') {
        const xored = b ^ prevCipher;
        out = toyBlockEncrypt(xored, k);
        intermediate = `m_${i} ⊕ ${i === 0 ? 'IV' : `c_${i - 1}`} = ${hex(xored)}`;
        formula = `c_${i} = E_k(m_${i} ⊕ ${i === 0 ? 'IV' : `c_${i - 1}`})`;
        prevCipher = out;
      } else {
        const dec = toyBlockDecrypt(b, k);
        out = dec ^ prevCipher;
        intermediate = `D_k(c_${i}) = ${hex(dec)}`;
        formula = `m_${i} = ${i === 0 ? 'IV' : `c_${i - 1}`} ⊕ D_k(c_${i})`;
        prevCipher = b;
      }
    } else if (mode === 'CFB') {
      const ks = toyBlockEncrypt(prevCipher, k);
      out = b ^ ks;
      intermediate = `E_k(${i === 0 ? 'IV' : `c_${i - 1}`}) = ${hex(ks)}`;
      formula = direction === 'encrypt' ? `c_${i} = m_${i} ⊕ E_k(${i === 0 ? 'IV' : `c_${i - 1}`})` : `m_${i} = c_${i} ⊕ E_k(${i === 0 ? 'IV' : `c_${i - 1}`})`;
      prevCipher = direction === 'encrypt' ? out : b;
    } else if (mode === 'OFB') {
      const z = toyBlockEncrypt(prevZ, k);
      out = b ^ z;
      intermediate = `z_${i} = E_k(${i === 0 ? 'IV' : `z_${i - 1}`}) = ${hex(z)}`;
      formula = direction === 'encrypt' ? `c_${i} = m_${i} ⊕ z_${i}` : `m_${i} = c_${i} ⊕ z_${i}`;
      prevZ = z;
    } else {
      const ctr = (iv + 1 + i) & 0xff;
      const z = toyBlockEncrypt(ctr, k);
      out = b ^ z;
      intermediate = `E_k(T+${i + 1}=${hex(ctr)}) = ${hex(z)}`;
      formula = direction === 'encrypt' ? `c_${i} = m_${i} ⊕ E_k(T+${i + 1})` : `m_${i} = c_${i} ⊕ E_k(T+${i + 1})`;
    }
    outputBlocks.push(out);
    steps.push({ blockIndex: i, inputBlock: b, intermediate, outputBlock: out, formula });
  });
  return { outputBlocks, steps };
}
