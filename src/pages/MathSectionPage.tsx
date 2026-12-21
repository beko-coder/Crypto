import React, { useState } from 'react';
import {
  byteToPolynomial,
  euclideanAlgorithm,
  eulerPhi,
  extendedEuclidean,
  findPrimitiveRoots,
  gf256Add,
  gf256Inv,
  gf256Mul,
  isPrime,
  modExpWithSteps,
  modInverse,
  toHex,
} from '../utils/mathCrypto';
import { MathFormula } from '../components/MathFormula';

export const MathSectionPage: React.FC = () => {
  const [gcdA, setGcdA] = useState(42);
  const [gcdB, setGcdB] = useState(30);

  const [extA, setExtA] = useState(40);
  const [extB, setExtB] = useState(3);

  const [phiN, setPhiN] = useState(55);
  const [genP, setGenP] = useState(7);

  const [expBase, setExpBase] = useState(51447);
  const [expPow, setExpPow] = useState(21);
  const [expMod, setExpMod] = useState(17);

  const [gfA, setGfA] = useState('C2');
  const [gfB, setGfB] = useState('2F');

  const gcdRes = euclideanAlgorithm(gcdA, gcdB);
  const extRes = extendedEuclidean(extA, extB);
  const invRes = modInverse(extB, extA);
  const phiRes = eulerPhi(phiN);
  const roots = findPrimitiveRoots(genP);
  const expRes = modExpWithSteps(expBase, expPow, expMod);

  const byteA = parseInt(gfA, 16) & 0xff || 0;
  const byteB = parseInt(gfB, 16) & 0xff || 0;
  const gfSum = gf256Add(byteA, byteB);
  const gfProd = gf256Mul(byteA, byteB);
  const gfInvA = gf256Inv(byteA);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mathématiques pour la Cryptographie</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Intuition, formules exactes du cours (Chapitres 3 & 6) et calculateurs pas à pas vérifiés.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Algorithme d'Euclide */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">1. PGCD & Algorithme d’Euclide (Slides 62–64)</h2>
          <p className="text-xs text-slate-500">
            Intuition : les diviseurs communs de a et b sont exactement ceux de b et du reste r = a mod b.
          </p>
          <MathFormula latex="\gcd(a, b) = \gcd(b,\; a \bmod b)" block />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-slate-500">a</label><input type="number" value={gcdA} onChange={(e) => setGcdA(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">b</label><input type="number" value={gcdB} onChange={(e) => setGcdB(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
            {gcdRes.steps.map((s) => <div key={s.step}>{s.equation}</div>)}
            <div className="pt-1 text-emerald-400 font-bold">pgcd({gcdA}, {gcdB}) = {gcdRes.gcd}</div>
          </div>
        </section>

        {/* 2. Euclide étendu & Inverse modulaire */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">2. Euclide étendu & Inverse modulaire (Slides 66–68)</h2>
          <p className="text-xs text-slate-500">
            Trouve u, v tels que a·u + b·v = pgcd(a, b). Si pgcd = 1, b⁻¹ ≡ v (mod a).
          </p>
          <MathFormula latex="a\cdot u + b\cdot v = 1 \implies b^{-1} \equiv v \pmod a" block />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-slate-500">Module a (ex. φ(n)=40)</label><input type="number" value={extA} onChange={(e) => setExtA(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Élément b (ex. e=3)</label><input type="number" value={extB} onChange={(e) => setExtB(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
            <div>Bézout : ({extRes.u})×{extA} + ({extRes.v})×{extB} = {extRes.gcd}</div>
            {invRes.exists ? (
              <div className="text-emerald-400 font-bold">{extB}⁻¹ mod {extA} = {invRes.inverse}</div>
            ) : (
              <div className="text-rose-400">Non inversible : pgcd = {invRes.gcd} ≠ 1 (diviseur de zéro dans Z_{extA})</div>
            )}
          </div>
        </section>

        {/* 3. Indicatrice d'Euler & Z_n* */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">3. Indicatrice d’Euler φ(n) & Groupe Z_n* (Slides 69–71)</h2>
          <MathFormula latex="\varphi(p^e) = p^e - p^{e-1}, \qquad \varphi(n\cdot m) = \varphi(n)\varphi(m)" block />
          <div>
            <label className="text-xs text-slate-500">Entier n</label>
            <input type="number" min={1} max={100000} value={phiN} onChange={(e) => setPhiN(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" />
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
            <div>Premier ? <span className={isPrime(phiN) ? 'text-emerald-400' : 'text-amber-400'}>{isPrime(phiN) ? 'Oui' : 'Non'}</span></div>
            <div>Décomposition : {phiRes.factors.map((f) => `${f.prime}${f.exponent > 1 ? `^${f.exponent}` : ''}`).join(' × ') || '—'}</div>
            <div className="text-emerald-400 font-bold">φ({phiN}) = {phiRes.phi}</div>
            {phiRes.invertibleElements.length > 0 && (
              <div className="text-slate-400 break-words">Z*_{phiN} = {'{'}{phiRes.invertibleElements.join(', ')}{'}'}</div>
            )}
          </div>
        </section>

        {/* 4. Générateurs de Z_p* */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">4. Élément générateur (primitif) de Z_p* (Slide 73)</h2>
          <p className="text-xs text-slate-500">Pour p premier, Z_p* est cyclique d’ordre p - 1 et engendré par les puissances d’un générateur g.</p>
          <div>
            <label className="text-xs text-slate-500">Nombre premier p (≤ 500)</label>
            <input type="number" value={genP} onChange={(e) => setGenP(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" />
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
            {!isPrime(genP) ? (
              <div className="text-rose-400">{genP} n’est pas premier.</div>
            ) : (
              <>
                <div className="text-emerald-400">Générateurs de Z*_{genP} ({roots.length} éléments) :</div>
                <div className="text-electric-400 break-words">{roots.slice(0, 30).join(', ')}{roots.length > 30 ? '…' : ''}</div>
              </>
            )}
          </div>
        </section>

        {/* 5. Exponentiation rapide modulaire */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">5. Exponentiation rapide modulaire (Slides 74–75)</h2>
          <MathFormula latex="a^x \equiv a^{x \bmod \varphi(M)} \pmod M \quad (\gcd(a,M)=1)" block />
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs text-slate-500">Base a</label><input type="number" value={expBase} onChange={(e) => setExpBase(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Exposant x</label><input type="number" value={expPow} onChange={(e) => setExpPow(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Module M</label><input type="number" value={expMod} onChange={(e) => setExpMod(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
            <div>Base réduite : {expBase} mod {expMod} = {expRes.reducedBase} | Binaire de {expPow} : ({expRes.binaryExp})₂</div>
            {expRes.steps.map((s) => (
              <div key={s.bitIndex}>bit={s.bit} → {s.operation} = <span className="text-electric-400">{s.resultAfter}</span></div>
            ))}
            <div className="pt-1 text-emerald-400 font-bold">Résultat : {expBase}^{expPow} mod {expMod} = {expRes.result}</div>
          </div>
        </section>

        {/* 6. Corps fini GF(2^8) pour AES */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-base font-semibold">6. Corps fini GF(2⁸) pour AES (Slides 151–157)</h2>
          <MathFormula latex="P(x) = x^8 + x^4 + x^3 + x + 1" block />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-slate-500">Octet A (hex)</label><input value={gfA} onChange={(e) => setGfA(e.target.value)} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Octet B (hex)</label><input value={gfB} onChange={(e) => setGfB(e.target.value)} className="mt-1 w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="p-3.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
            <div>A(x) = {byteToPolynomial(byteA)}</div>
            <div>B(x) = {byteToPolynomial(byteB)}</div>
            <div>A ⊕ B = <strong className="text-electric-400">0x{toHex(gfSum)}</strong> ({byteToPolynomial(gfSum)})</div>
            <div>A · B mod P(x) = <strong className="text-emerald-400">0x{toHex(gfProd)}</strong> ({byteToPolynomial(gfProd)})</div>
            <div>A⁻¹ mod P(x) = <strong className="text-indigoAccent-400">0x{toHex(gfInvA)}</strong> ({byteToPolynomial(gfInvA)})</div>
          </div>
        </section>
      </div>
    </div>
  );
};
