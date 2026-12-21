import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  affineCipher,
  caesarBruteForce,
  caesarCipher,
  columnarTransposition,
  frequencyAnalysis,
  friedmanKeyLengthTest,
  generateRandomKey,
  playfairCipher,
  vigenereCipher,
} from '../utils/classicalCiphers';
import { BlockMode, runBBS, runLFSR, simulateBlockMode } from '../utils/streamAndModes';
import { aes128ProcessBlock, bytesToStateMatrix, desProcessBlock } from '../utils/symmetricCiphers';
import {
  cbcMacAes128,
  diffieHellmanExchange,
  elGamalEncrypt,
  elGamalSignAndVerify,
  rsaDecrypt,
  rsaEncrypt,
  rsaKeyGen,
  rsaSign,
  rsaVerify,
  sha1WithTrace,
} from '../utils/asymmetricAndHash';
import { toHex } from '../utils/mathCrypto';
import { useLearning } from '../context/LearningContext';

export type LabToolId =
  | 'caesar'
  | 'affine'
  | 'vigenere'
  | 'playfair'
  | 'transposition'
  | 'frequency'
  | 'lfsr'
  | 'modes'
  | 'des'
  | 'aes'
  | 'rsa'
  | 'dh'
  | 'signatures'
  | 'sha1'
  | 'cbcmac';

const LAB_TOOLS: Array<{ id: LabToolId; label: string; group: string }> = [
  { id: 'caesar', label: 'César (+ Force brute)', group: 'Classiques' },
  { id: 'affine', label: 'Chiffre Affine', group: 'Classiques' },
  { id: 'vigenere', label: 'Vigenère & Vernam', group: 'Classiques' },
  { id: 'playfair', label: 'Playfair (5×5)', group: 'Classiques' },
  { id: 'transposition', label: 'Transposition Colonnes', group: 'Classiques' },
  { id: 'frequency', label: 'Fréquences & Friedman', group: 'Cryptanalyse' },
  { id: 'lfsr', label: 'LFSR & BBS (Flot)', group: 'Symétrique' },
  { id: 'modes', label: 'Modes ECB/CBC/CFB/OFB/CTR', group: 'Symétrique' },
  { id: 'des', label: 'DES (64 bits, 16 tours)', group: 'Symétrique' },
  { id: 'aes', label: 'AES-128 (Matrice 4×4)', group: 'Symétrique' },
  { id: 'rsa', label: 'RSA (Clés, Enc/Dec)', group: 'Asymétrique' },
  { id: 'dh', label: 'Diffie-Hellman & ElGamal', group: 'Asymétrique' },
  { id: 'signatures', label: 'Signatures RSA & ElGamal', group: 'Intégrité' },
  { id: 'sha1', label: 'SHA-1 (80 tours)', group: 'Intégrité' },
  { id: 'cbcmac', label: 'CBC-MAC (AES-128)', group: 'Intégrité' },
];

export const CryptoLabPage: React.FC<{ initialTool?: string }> = ({ initialTool }) => {
  const { logActivity } = useLearning();
  const [tool, setTool] = useState<LabToolId>((initialTool as LabToolId) || 'caesar');

  useEffect(() => {
    if (initialTool && LAB_TOOLS.some((t) => t.id === initialTool)) {
      setTool(initialTool as LabToolId);
    }
  }, [initialTool]);

  // États des outils (initialisés avec les exemples authentiques du cours !)
  const [caesarText, setCaesarText] = useState('bonjour tout le monde');
  const [caesarKey, setCaesarKey] = useState(3);
  const [caesarMode, setCaesarMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [showBrute, setShowBrute] = useState(false);

  const [affText, setAffText] = useState('HGAHYRAEFTGAGRHDGAGMOEHIYRAAOTZGAGJGKFDGAZGSBINNTGKGRHENNIRG');
  const [affK1, setAffK1] = useState(7);
  const [affK2, setAffK2] = useState(4);
  const [affMode, setAffMode] = useState<'encrypt' | 'decrypt'>('decrypt');

  const [vigText, setVigText] = useState('CHIFFRE DE VIGENERE');
  const [vigKey, setVigKey] = useState('FPBM');
  const [vigMode, setVigMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  const [pfText, setPfText] = useState("Cache l'or dans la souche de l'arbre");
  const [pfKey, setPfKey] = useState('exemple playfair');
  const [pfMode, setPfMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [pfExcludeW, setPfExcludeW] = useState(true);

  const [trText, setTrText] = useState('VENEZ NOUS AIDER AU PORT DE BREST');
  const [trKey, setTrKey] = useState('DELIVRANCE');
  const [trComplex, setTrComplex] = useState(true);
  const [trMode, setTrMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  const [freqText, setFreqText] = useState('YTTFT CTMUG FEJCU XFRSK UIBZF AZEJH VDQTD TNUGD JBFZY SFHNV OQWT');

  const [lfsrInit, setLfsrInit] = useState('1000');
  const [lfsrPoly, setLfsrPoly] = useState('0011');
  const [bbsP, setBbsP] = useState(11);
  const [bbsQ, setBbsQ] = useState(19);
  const [bbsSeed, setBbsSeed] = useState(3);

  const [modeType, setModeType] = useState<BlockMode>('CBC');
  const [modeInput, setModeInput] = useState('41 41 42 43');
  const [modeKey, setModeKey] = useState('5A');
  const [modeIv, setModeIv] = useState('13');
  const [modeDir, setModeDir] = useState<'encrypt' | 'decrypt'>('encrypt');

  const [desBlock, setDesBlock] = useState('0123456789ABCDEF');
  const [desKey, setDesKey] = useState('133457799BBCDFF1');
  const [desMode, setDesMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  const [aesBlock, setAesBlock] = useState('3243F6A8885A308D313198A2E0370734');
  const [aesKey, setAesKey] = useState('2B7E151628AED2A6ABF7158809CF4F3C');
  const [aesMode, setAesMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [aesRoundView, setAesRoundView] = useState(1);

  const [rsaP, setRsaP] = useState(5);
  const [rsaQ, setRsaQ] = useState(11);
  const [rsaE, setRsaE] = useState(3);
  const [rsaM, setRsaM] = useState(4);

  const [dhP, setDhP] = useState(23);
  const [dhG, setDhG] = useState(3);
  const [dhA, setDhA] = useState(6);
  const [dhB, setDhB] = useState(15);
  const [egP, setEgP] = useState(11);
  const [egG, setEgG] = useState(2);
  const [egA, setEgA] = useState(4);
  const [egM, setEgM] = useState(3);
  const [egK, setEgK] = useState(6);

  const [sigElP, setSigElP] = useState(467);
  const [sigElG, setSigElG] = useState(2);
  const [sigElA, setSigElA] = useState(127);
  const [sigElM, setSigElM] = useState(100);
  const [sigElK, setSigElK] = useState(213);

  const [shaMsg, setShaMsg] = useState('abc');
  const [macMsg, setMacMsg] = useState('FSA-Beni Mellal');
  const [macKey, setMacKey] = useState('2B7E151628AED2A6ABF7158809CF4F3C');

  const selectTool = (id: LabToolId) => {
    setTool(id);
    const t = LAB_TOOLS.find((x) => x.id === id);
    if (t) logActivity('lab', `Laboratoire : ${t.label}`);
  };

  // Calculs en direct
  const caesarRes = caesarCipher(caesarText, caesarKey, caesarMode);
  const affRes = affineCipher(affText, affK1, affK2, affMode);
  const vigRes = vigenereCipher(vigText, vigKey, vigMode);
  const pfRes = playfairCipher(pfText, pfKey, pfMode, pfExcludeW);
  const trRes = columnarTransposition(trText, trKey, trMode, trComplex);
  const freqRes = frequencyAnalysis(freqText);
  const friedmanRes = friedmanKeyLengthTest(freqText, 6);

  const parseBits = (s: string, fallback: number[]) => {
    const bits = s.replace(/[^01]/g, '').split('').map(Number);
    return bits.length >= 2 && bits.length <= 8 ? bits : fallback;
  };
  const lfsrBitsInit = parseBits(lfsrInit, [1, 0, 0, 0]);
  const lfsrBitsPoly = parseBits(lfsrPoly, new Array(lfsrBitsInit.length).fill(0).map((_, i, a) => (i >= a.length - 2 ? 1 : 0))).slice(0, lfsrBitsInit.length);
  while (lfsrBitsPoly.length < lfsrBitsInit.length) lfsrBitsPoly.unshift(0);
  const lfsrRes = runLFSR(lfsrBitsInit, lfsrBitsPoly, 20);
  const bbsRes = runBBS(bbsP, bbsQ, bbsSeed, 12);

  const parsedBlocks = modeInput.trim().split(/\s+/).map((h) => parseInt(h, 16)).filter((n) => !Number.isNaN(n));
  const modeRes = simulateBlockMode(
    parsedBlocks.length ? parsedBlocks : [0x41, 0x41],
    parseInt(modeKey, 16) || 0x5a,
    parseInt(modeIv, 16) || 0x13,
    modeType,
    modeDir
  );

  const desRes = desProcessBlock(desBlock, desKey, desMode);
  const aesRes = aes128ProcessBlock(aesBlock, aesKey, aesMode);
  const rsaKeys = rsaKeyGen(rsaP, rsaQ, rsaE);
  const rsaC = rsaKeys.valid ? rsaEncrypt(rsaM, rsaKeys.e, rsaKeys.n) : 0;
  const rsaDec = rsaKeys.valid ? rsaDecrypt(rsaC, rsaKeys.d, rsaKeys.n) : 0;
  const rsaSig = rsaKeys.valid ? rsaSign(rsaM, rsaKeys.d, rsaKeys.n) : 0;
  const rsaVer = rsaKeys.valid ? rsaVerify(rsaM, rsaSig, rsaKeys.e, rsaKeys.n) : { valid: false, recovered: 0 };

  const dhRes = diffieHellmanExchange(dhP, dhG, dhA, dhB);
  const egRes = elGamalEncrypt(egP, egG, egA, egM, egK);
  const sigElRes = elGamalSignAndVerify(sigElP, sigElG, sigElA, sigElM, sigElK);
  const shaRes = sha1WithTrace(shaMsg);
  const macRes = cbcMacAes128(macMsg, macKey);

  const renderAesGrid = (bytes: number[] | undefined, title: string) => {
    if (!bytes) return null;
    const m = bytesToStateMatrix(bytes);
    return (
      <div className="p-3 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
        <div className="text-[11px] font-mono text-slate-500 mb-2">{title}</div>
        <div className="grid grid-cols-4 gap-1.5">
          {m.flat().map((v, i) => (
            <div key={i} className="py-1.5 text-center font-mono text-xs rounded bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-slate-800">
              {toHex(v)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Laboratoire Interactif de Cryptographie</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Exécutez pas à pas tous les algorithmes du cours (pré-remplis avec les exemples officiels des diapositives).
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Implémentations pédagogiques — ne pas utiliser en production.</span>
        </div>
      </div>

      {/* Sélecteur d'algorithmes */}
      <div className="flex flex-wrap gap-1.5">
        {LAB_TOOLS.map((item) => (
          <button
            key={item.id}
            onClick={() => selectTool(item.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              tool === item.id
                ? 'bg-electric-600 text-white border-electric-500'
                : 'bg-white dark:bg-obsidian-900 border-slate-200 dark:border-slate-800 hover:border-electric-500/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. CESAR */}
      {tool === 'caesar' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Chiffre de César — c = (p + k) mod 26</h2>
            <button onClick={() => { setCaesarText('bonjour tout le monde'); setCaesarKey(3); setCaesarMode('encrypt'); }} className="text-xs inline-flex items-center gap-1 text-electric-500 hover:underline">
              <RotateCcw className="w-3.5 h-3.5" /> Exemple du cours (Slide 19)
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-slate-500">Message</label>
              <input value={caesarText} onChange={(e) => setCaesarText(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Décalage k (0–25)</label>
              <input type="number" min={0} max={25} value={caesarKey} onChange={(e) => setCaesarKey(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCaesarMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${caesarMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setCaesarMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${caesarMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
            <button onClick={() => setShowBrute((b) => !b)} className="px-4 py-2 rounded-md text-xs font-medium border border-amber-500/40 text-amber-500">
              {showBrute ? 'Masquer Force brute' : 'Attaque par Force brute (26 clés)'}
            </button>
          </div>
          <div className="p-4 rounded-md bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
            Sortie : {caesarRes.output || '—'}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono border-collapse">
              <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500"><th className="py-2 text-left">Lettre</th><th className="py-2 text-left">Indice</th><th className="py-2 text-left">Opération mod 26</th><th className="py-2 text-left">Sortie</th></tr></thead>
              <tbody>
                {caesarRes.steps.slice(0, 14).map((s) => (
                  <tr key={s.index} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-1.5">{s.inputChar}</td><td>{s.inputVal}</td><td className="text-electric-400">{s.formula}</td><td className="font-bold text-emerald-400">{s.outputChar}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {showBrute && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2">
              {caesarBruteForce(caesarText).map((row) => (
                <div key={row.key} className="p-2 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 font-mono text-xs truncate">
                  <span className="text-electric-500">k={String(row.key).padStart(2, '0')} :</span> {row.candidate}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. AFFINE */}
      {tool === 'affine' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Chiffre Affine — c = (k₁·m + k₂) mod 26</h2>
            <button onClick={() => { setAffText('HGAHYRAEFTGAGRHDGAGMOEHIYRAAOTZGAGJGKFDGAZGSBINNTGKGRHENNIRG'); setAffK1(7); setAffK2(4); setAffMode('decrypt'); }} className="text-xs text-electric-500 hover:underline inline-flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Cryptanalyse du cours (Slide 26–27)
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-500">Texte</label>
              <input value={affText} onChange={(e) => setAffText(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">k₁ (pgcd(k₁,26)=1)</label>
              <input type="number" value={affK1} onChange={(e) => setAffK1(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">k₂ (0–25)</label>
              <input type="number" value={affK2} onChange={(e) => setAffK2(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setAffMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${affMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setAffMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${affMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
          </div>
          {!affRes.valid ? (
            <div className="p-4 rounded-md bg-rose-500/10 border border-rose-500/30 text-sm text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {affRes.error}
            </div>
          ) : (
            <>
              <div className="text-xs font-mono text-electric-400">Inverse modulaire calculé : {affK1}⁻¹ mod 26 = {affRes.k1Inv}</div>
              <div className="p-4 rounded-md bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
                Sortie : {affRes.output}
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. VIGENERE & VERNAM */}
      {tool === 'vigenere' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Vigenère & Masque Jetable de Vernam (OTP)</h2>
            <div className="flex gap-3">
              <button onClick={() => { setVigText('CHIFFRE DE VIGENERE'); setVigKey('FPBM'); setVigMode('encrypt'); }} className="text-xs text-electric-500 hover:underline">Ex. Vigenère (Slide 29)</button>
              <button onClick={() => { setVigText('MASQUE JETABLE'); setVigKey('XCAATELPRVGZC'); setVigMode('encrypt'); }} className="text-xs text-indigoAccent-400 hover:underline">Ex. Vernam (Slide 32)</button>
              <button onClick={() => setVigKey(generateRandomKey(vigText.replace(/[^a-zA-Z]/g, '').length))} className="text-xs text-emerald-500 hover:underline">Générer clé aléatoire OTP</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500">Message</label>
              <input value={vigText} onChange={(e) => setVigText(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">Clé (lettres A–Z)</label>
              <input value={vigKey} onChange={(e) => setVigKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setVigMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${vigMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setVigMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${vigMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
          </div>
          <div className="p-4 rounded-md bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
            Sortie : {vigRes.valid ? vigRes.output : vigRes.error}
          </div>
          {vigRes.valid && (
            <div className="overflow-x-auto">
              <div className="inline-grid gap-1 text-center font-mono text-xs" style={{ gridTemplateColumns: `repeat(${Math.min(vigRes.steps.length, 18)}, minmax(2.2rem, 1fr))` }}>
                {vigRes.steps.slice(0, 18).map((s) => (
                  <div key={s.index} className="p-1.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 space-y-0.5">
                    <div className="text-slate-400">{s.inputChar}</div>
                    <div className="text-indigoAccent-400">{s.keyChar}</div>
                    <div className="text-[10px] text-slate-500">{s.keyVal}</div>
                    <div className="font-bold text-emerald-400">{s.outputChar}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. PLAYFAIR */}
      {tool === 'playfair' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Chiffre de Playfair (Grille 5×5 par digrammes)</h2>
            <button onClick={() => { setPfText("Cache l'or dans la souche de l'arbre"); setPfKey('exemple playfair'); setPfMode('encrypt'); setPfExcludeW(true); }} className="text-xs text-electric-500 hover:underline">Ex. du cours (Slide 39)</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-500">Message</label>
              <input value={pfText} onChange={(e) => setPfText(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">Mot-clé</label>
              <input value={pfKey} onChange={(e) => setPfKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => setPfMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${pfMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setPfMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${pfMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
            <label className="text-xs flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={pfExcludeW} onChange={(e) => setPfExcludeW(e.target.checked)} />
              Convention française du cours (W exclu → V)
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <div className="text-xs font-mono text-slate-500 mb-2">Matrice Playfair 5×5</div>
              <div className="grid grid-cols-5 gap-1.5 max-w-[230px]">
                {pfRes.matrix.flat().map((ch, idx) => (
                  <div key={idx} className="h-10 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono font-bold text-sm flex items-center justify-center">
                    {ch}
                  </div>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 space-y-3">
              <div className="p-4 rounded-md bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
                Sortie : {pfRes.output.match(/.{1,2}/g)?.join(' ') ?? ''}
              </div>
              <div className="flex flex-wrap gap-2">
                {pfRes.steps.map((st, i) => (
                  <div key={i} className="px-2.5 py-1.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 font-mono text-xs">
                    {st.pair} → <span className="text-emerald-400 font-bold">{st.outputPair}</span> <span className="text-[10px] text-slate-500">({st.rule})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. TRANSPOSITION */}
      {tool === 'transposition' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Transposition par Colonnes (Simple & Complexe)</h2>
            <button onClick={() => { setTrText('VENEZ NOUS AIDER AU PORT DE BREST'); setTrKey('DELIVRANCE'); setTrComplex(true); setTrMode('encrypt'); }} className="text-xs text-electric-500 hover:underline">Ex. DELIVRANCE (Slide 44)</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-500">Texte</label>
              <input value={trText} onChange={(e) => setTrText(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">{trComplex ? 'Mot-clé' : 'Nombre de colonnes'}</label>
              <input value={trKey} onChange={(e) => setTrKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={() => setTrMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${trMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setTrMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${trMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
            <label className="text-xs flex items-center gap-2 ml-2 cursor-pointer">
              <input type="checkbox" checked={trComplex} onChange={(e) => setTrComplex(e.target.checked)} />
              Transposition complexe (avec mot-clé)
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="font-mono text-xs border-collapse">
              <thead>
                <tr>
                  {trRes.order.map((rank, i) => (
                    <th key={i} className="w-9 h-9 border border-electric-500/40 bg-electric-500/10 text-electric-400">{rank}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trRes.grid.map((row, r) => (
                  <tr key={r}>
                    {row.map((ch, c) => (
                      <td key={c} className="w-9 h-9 text-center border border-slate-300 dark:border-slate-700">{ch}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 rounded-md bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
            Sortie : {trRes.output}
          </div>
        </div>
      )}

      {/* 6. FREQUENCE & FRIEDMAN */}
      {tool === 'frequency' && (
        <div className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">Analyse Fréquentielle, Indice de Coïncidence & Test de Friedman</h2>
          <textarea rows={3} value={freqText} onChange={(e) => setFreqText(e.target.value)} className="w-full p-3 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-sm">
            <div className="p-3 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">Lettres analysées : <strong>{freqRes.total}</strong></div>
            <div className="p-3 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">IC global : <strong className="text-electric-500">{freqRes.ic.toFixed(5)}</strong></div>
            <div className="p-3 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">Diagnostic : <strong className="text-indigoAccent-400">{freqRes.ic >= 0.06 ? 'Monoalphabétique / Clair' : 'Polyalphabétique (Vigenère)'}</strong></div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={freqRes.counts}>
                <XAxis dataKey="letter" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0b0e16', border: '1px solid #1e293b', fontSize: 12 }} />
                <Bar dataKey="percent" name="Texte (%)" fill="#3b82f6" />
                <Bar dataKey="frenchRef" name="Français (%)" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono border-collapse">
              <thead><tr className="border-b border-slate-700 text-slate-400"><th className="py-2 text-left">Longueur testée k</th><th className="py-2 text-left">IC par sous-groupe</th><th className="py-2 text-left">IC moyen</th></tr></thead>
              <tbody>
                {friedmanRes.map((r) => (
                  <tr key={r.keyLength} className="border-b border-slate-800/60">
                    <td className="py-1.5 font-bold">k = {r.keyLength}</td>
                    <td className="py-1.5">{r.groupICs.join(' · ')}</td>
                    <td className={`py-1.5 font-bold ${r.averageIC > 0.05 ? 'text-emerald-400' : 'text-slate-400'}`}>{r.averageIC}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. LFSR & BBS */}
      {tool === 'lfsr' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Simulateur LFSR (Slides 91–97)</h2>
              <button onClick={() => { setLfsrInit('1000'); setLfsrPoly('0011'); }} className="text-xs text-electric-500 hover:underline">Ex. m=4 (T=15)</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500">État initial (FF_{'{m-1}'}…FF_0)</label>
                <input value={lfsrInit} onChange={(e) => setLfsrInit(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500">Coeffs (p_{'{m-1}'}…p_0)</label>
                <input value={lfsrPoly} onChange={(e) => setLfsrPoly(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm" />
              </div>
            </div>
            <div className="text-xs font-mono space-y-1 p-3 rounded bg-slate-950 border border-slate-800">
              <div>Polynôme : <span className="text-electric-400">P(x) = {lfsrRes.polynomial}</span></div>
              <div>Période détectée : <span className="text-emerald-400 font-bold">{lfsrRes.period}</span> / max théorique {lfsrRes.maxTheoreticalPeriod}</div>
              <div className="break-all">Suite : <span className="text-indigoAccent-400">{lfsrRes.outputSequence}</span></div>
            </div>
            <div className="max-h-56 overflow-y-auto">
              <table className="w-full text-xs font-mono">
                <thead><tr className="border-b border-slate-800 text-slate-500"><th className="py-1 text-left">clk</th><th className="py-1 text-left">État</th><th className="py-1 text-left">Sortie FF_0</th><th className="py-1 text-left">Rétroaction</th></tr></thead>
                <tbody>
                  {lfsrRes.steps.slice(0, 18).map((s) => (
                    <tr key={s.clk} className="border-b border-slate-800/50">
                      <td className="py-1">{s.clk}</td><td>{s.state.join('')}</td><td className="text-emerald-400">{s.outputBit}</td><td className="text-indigoAccent-400">{s.feedbackBit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Générateur Blum-Blum-Shub (BBS)</h2>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs text-slate-500">p ≡ 3 (mod 4)</label><input type="number" value={bbsP} onChange={(e) => setBbsP(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
              <div><label className="text-xs text-slate-500">q ≡ 3 (mod 4)</label><input type="number" value={bbsQ} onChange={(e) => setBbsQ(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
              <div><label className="text-xs text-slate-500">Graine g</label><input type="number" value={bbsSeed} onChange={(e) => setBbsSeed(Number(e.target.value))} className="mt-1 w-full px-2.5 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            </div>
            {!bbsRes.valid ? (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">{bbsRes.error}</div>
            ) : (
              <>
                <div className="p-3 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
                  <div>n = {bbsRes.n}, x₀ = g² mod n = {bbsRes.x0}</div>
                  <div>Bits générés (12 bits) : <span className="text-emerald-400 font-bold">{bbsRes.bits}</span></div>
                </div>
                <div className="max-h-56 overflow-y-auto text-xs font-mono space-y-1">
                  {bbsRes.steps.map((s) => (
                    <div key={s.i} className="flex justify-between px-2 py-1 rounded bg-slate-100 dark:bg-obsidian-950">
                      <span>x_{s.i} = {s.xi}</span>
                      <span className="text-emerald-400 font-bold">s_{s.i} = {s.bit}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 8. MODES OPERATOIRES */}
      {tool === 'modes' && (
        <div className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">Comparateur des 5 Modes Opératoires (ECB, CBC, CFB, OFB, CTR)</h2>
          <div className="flex flex-wrap gap-2">
            {(['ECB', 'CBC', 'CFB', 'OFB', 'CTR'] as BlockMode[]).map((m) => (
              <button key={m} onClick={() => setModeType(m)} className={`px-3.5 py-1.5 rounded text-xs font-mono font-semibold ${modeType === m ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>{m}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2"><label className="text-xs text-slate-500">Blocs hex (ex. deux blocs identiques 41 41)</label><input value={modeInput} onChange={(e) => setModeInput(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Clé K (hex)</label><input value={modeKey} onChange={(e) => setModeKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">IV / Compteur T (hex)</label><input value={modeIv} onChange={(e) => setModeIv(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setModeDir('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${modeDir === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setModeDir('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${modeDir === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
          </div>
          <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400">
            Blocs sortie : {modeRes.outputBlocks.map((b) => toHex(b)).join(' ')}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead><tr className="border-b border-slate-800 text-slate-500"><th className="py-1.5 text-left">Bloc</th><th className="py-1.5 text-left">Entrée</th><th className="py-1.5 text-left">Calcul intermédiaire</th><th className="py-1.5 text-left">Formule</th><th className="py-1.5 text-left">Sortie</th></tr></thead>
              <tbody>
                {modeRes.steps.map((s) => (
                  <tr key={s.blockIndex} className="border-b border-slate-800/60">
                    <td className="py-1.5">#{s.blockIndex}</td><td>0x{toHex(s.inputBlock)}</td><td className="text-electric-400">{s.intermediate}</td><td>{s.formula}</td><td className="text-emerald-400 font-bold">0x{toHex(s.outputBlock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 9. DES */}
      {tool === 'des' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">DES — Data Encryption Standard (64 bits, 16 tours de Feistel)</h2>
            <button onClick={() => { setDesBlock('0123456789ABCDEF'); setDesKey('133457799BBCDFF1'); setDesMode('encrypt'); }} className="text-xs text-electric-500 hover:underline">Vecteur officiel NIST</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs text-slate-500">Bloc 64 bits (16 hex)</label><input value={desBlock} onChange={(e) => setDesBlock(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Clé 64 bits (16 hex, 56 utiles)</label><input value={desKey} onChange={(e) => setDesKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setDesMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${desMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setDesMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${desMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
            <button onClick={() => { setDesBlock(desRes.outputHex); setDesMode(desMode === 'encrypt' ? 'decrypt' : 'encrypt'); }} className="px-4 py-2 rounded-md text-xs font-medium border border-emerald-500/40 text-emerald-500">Réinjecter la sortie</button>
          </div>
          <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
            <div>Après IP : <span className="text-electric-400">{desRes.afterIP}</span></div>
            <div className="text-sm">Sortie après IP⁻¹ : <span className="text-emerald-400 font-bold">{desRes.outputHex}</span></div>
          </div>
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-xs font-mono">
              <thead><tr className="border-b border-slate-800 text-slate-500"><th className="py-1.5 text-left">Tour</th><th className="py-1.5 text-left">Sous-clé K_i (48b)</th><th className="py-1.5 text-left">L_i (32b)</th><th className="py-1.5 text-left">R_i (32b)</th><th className="py-1.5 text-left">f(R,K)</th></tr></thead>
              <tbody>
                {desRes.rounds.map((r) => (
                  <tr key={r.round} className="border-b border-slate-800/50">
                    <td className="py-1">#{r.round}</td><td className="text-indigoAccent-400">{r.subkeyHex}</td><td>{r.leftOut}</td><td className="text-electric-400">{r.rightOut}</td><td className="text-slate-400">{r.fOutHex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 10. AES-128 */}
      {tool === 'aes' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">AES-128 — Trace complète par tour (Matrice 4×4)</h2>
            <button onClick={() => { setAesBlock('3243F6A8885A308D313198A2E0370734'); setAesKey('2B7E151628AED2A6ABF7158809CF4F3C'); setAesMode('encrypt'); }} className="text-xs text-electric-500 hover:underline">Vecteur officiel FIPS-197</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs text-slate-500">Bloc 128 bits (32 hex)</label><input value={aesBlock} onChange={(e) => setAesBlock(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Clé 128 bits (32 hex)</label><input value={aesKey} onChange={(e) => setAesKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <button onClick={() => setAesMode('encrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${aesMode === 'encrypt' ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Chiffrer</button>
            <button onClick={() => setAesMode('decrypt')} className={`px-4 py-2 rounded-md text-xs font-medium ${aesMode === 'decrypt' ? 'bg-indigoAccent-600 text-white' : 'border border-slate-700'}`}>Déchiffrer</button>
            <button onClick={() => { setAesBlock(aesRes.outputHex); setAesMode(aesMode === 'encrypt' ? 'decrypt' : 'encrypt'); }} className="px-4 py-2 rounded-md text-xs font-medium border border-emerald-500/40 text-emerald-500">Réinjecter la sortie</button>
          </div>
          <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
            Sortie AES-128 : {aesRes.outputHex}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {aesRes.rounds.map((r) => (
              <button key={r.round} onClick={() => setAesRoundView(r.round)} className={`px-2.5 py-1 rounded text-xs font-mono ${aesRoundView === r.round ? 'bg-electric-600 text-white' : 'border border-slate-700'}`}>Tour {r.round}</button>
            ))}
          </div>
          {(() => {
            const tr = aesRes.rounds[aesRoundView] ?? aesRes.rounds[0];
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {renderAesGrid(tr.afterSubBytes ?? tr.startState, tr.round === 0 ? 'État initial' : 'Après SubBytes')}
                {renderAesGrid(tr.afterShiftRows, 'Après ShiftRows')}
                {renderAesGrid(tr.afterMixColumns, 'Après MixColumns')}
                {renderAesGrid(tr.endState, `Après AddRoundKey (K_${tr.round})`)}
              </div>
            );
          })()}
        </div>
      )}

      {/* 11. RSA */}
      {tool === 'rsa' && (
        <div className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">RSA — Visualisation des 8 étapes (Slides 198–203)</h2>
            <button onClick={() => { setRsaP(5); setRsaQ(11); setRsaE(3); setRsaM(4); }} className="text-xs text-electric-500 hover:underline">Exemple du cours (p=5, q=11, e=3, m=4)</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div><label className="text-xs text-slate-500">Premier p</label><input type="number" value={rsaP} onChange={(e) => setRsaP(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Premier q</label><input type="number" value={rsaQ} onChange={(e) => setRsaQ(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Exposant public e</label><input type="number" value={rsaE} onChange={(e) => setRsaE(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Message m (&lt; n)</label><input type="number" value={rsaM} onChange={(e) => setRsaM(Number(e.target.value))} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          {!rsaKeys.valid ? (
            <div className="p-4 rounded bg-rose-500/10 border border-rose-500/30 text-sm text-rose-400">{rsaKeys.error}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800">1. Nombres premiers : p = {rsaKeys.p}, q = {rsaKeys.q}</div>
              <div className="p-3.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800">2. Module : n = p × q = <strong className="text-electric-400">{rsaKeys.n}</strong></div>
              <div className="p-3.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800">3. Indicatrice d’Euler : φ(n) = (p-1)(q-1) = <strong className="text-electric-400">{rsaKeys.phi}</strong></div>
              <div className="p-3.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800">4. Exposant public : e = {rsaKeys.e} (pgcd({rsaKeys.e}, {rsaKeys.phi}) = 1)</div>
              <div className="p-3.5 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800 md:col-span-2">5. Exposant privé (Euclide étendu) : <span className="text-indigoAccent-400">{rsaKeys.bezoutInfo}</span></div>
              <div className="p-3.5 rounded bg-electric-500/10 border border-electric-500/30">6. Clé publique pk = ({rsaKeys.n}, {rsaKeys.e}) | Clé privée sk = ({rsaKeys.n}, {rsaKeys.d})</div>
              <div className="p-3.5 rounded bg-emerald-500/10 border border-emerald-500/30">7–8. Enc : c = {rsaM}^{rsaKeys.e} mod {rsaKeys.n} = <strong>{rsaC}</strong> → Dec : {rsaC}^{rsaKeys.d} mod {rsaKeys.n} = <strong>{rsaDec}</strong> ✓</div>
            </div>
          )}
        </div>
      )}

      {/* 12. DIFFIE-HELLMAN & ELGAMAL */}
      {tool === 'dh' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Échange Diffie-Hellman (Slide 216)</h2>
            <div className="grid grid-cols-4 gap-2">
              <div><label className="text-[11px] text-slate-500">p</label><input type="number" value={dhP} onChange={(e) => setDhP(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">g</label><input type="number" value={dhG} onChange={(e) => setDhG(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">Alice a</label><input type="number" value={dhA} onChange={(e) => setDhA(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">Bob b</label><input type="number" value={dhB} onChange={(e) => setDhB(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
            </div>
            <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
              <div>Alice envoie A = {dhG}^{dhA} mod {dhP} = <strong className="text-electric-400">{dhRes.A}</strong></div>
              <div>Bob envoie B = {dhG}^{dhB} mod {dhP} = <strong className="text-indigoAccent-400">{dhRes.B}</strong></div>
              <div className="pt-1 text-emerald-400">Alice calcule K = {dhRes.B}^{dhA} mod {dhP} = <strong>{dhRes.aliceSecret}</strong></div>
              <div className="text-emerald-400">Bob calcule K = {dhRes.A}^{dhB} mod {dhP} = <strong>{dhRes.bobSecret}</strong> {dhRes.match ? '✓ Identique' : ''}</div>
            </div>
          </div>

          <div className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Chiffrement ElGamal (Slide 211)</h2>
            <div className="grid grid-cols-5 gap-2">
              <div><label className="text-[11px] text-slate-500">p</label><input type="number" value={egP} onChange={(e) => setEgP(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">g</label><input type="number" value={egG} onChange={(e) => setEgG(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">a</label><input type="number" value={egA} onChange={(e) => setEgA(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">m</label><input type="number" value={egM} onChange={(e) => setEgM(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">aléa k</label><input type="number" value={egK} onChange={(e) => setEgK(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
            </div>
            {!egRes.valid ? (
              <div className="text-xs text-rose-400">{egRes.error}</div>
            ) : (
              <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
                <div>Clé publique : A = g^a mod p = <strong className="text-electric-400">{egRes.A}</strong></div>
                <div>Chiffré : (y₁, y₂) = (<strong className="text-indigoAccent-400">{egRes.y1}</strong>, <strong className="text-indigoAccent-400">{egRes.y2}</strong>)</div>
                <div>Inverse λ = (y₁^a)⁻¹ mod {egP} = {egRes.lambda}</div>
                <div className="text-emerald-400">Déchiffré : y₂ · λ mod {egP} = <strong>{egRes.decrypted}</strong> ✓</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 13. SIGNATURES */}
      {tool === 'signatures' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Signature ElGamal (Slide 224 : p=467)</h2>
            <div className="grid grid-cols-5 gap-2">
              <div><label className="text-[11px] text-slate-500">p</label><input type="number" value={sigElP} onChange={(e) => setSigElP(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">g</label><input type="number" value={sigElG} onChange={(e) => setSigElG(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">a</label><input type="number" value={sigElA} onChange={(e) => setSigElA(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">m</label><input type="number" value={sigElM} onChange={(e) => setSigElM(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
              <div><label className="text-[11px] text-slate-500">k</label><input type="number" value={sigElK} onChange={(e) => setSigElK(Number(e.target.value))} className="mt-1 w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs" /></div>
            </div>
            {!sigElRes.valid ? (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">{sigElRes.error}</div>
            ) : (
              <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
                <div>A = {sigElRes.A} · k⁻¹ mod ({sigElP}-1) = {sigElRes.kInv}</div>
                <div>Signature s = (b, c) = (<strong className="text-electric-400">{sigElRes.b}</strong>, <strong className="text-electric-400">{sigElRes.c}</strong>)</div>
                <div>Vérif : A^b·b^c mod {sigElP} = <strong>{sigElRes.verifLeft}</strong> vs g^m mod {sigElP} = <strong>{sigElRes.verifRight}</strong></div>
                <div className="text-emerald-400 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Signature {sigElRes.signatureValid ? 'VALIDE' : 'INVALIDE'}</div>
              </div>
            )}
          </div>

          <div className="surface-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Signature RSA (avec paramètres RSA courants)</h2>
            <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-2">
              <div>Clés : n={rsaKeys.n}, e={rsaKeys.e}, d={rsaKeys.d}, message m={rsaM}</div>
              <div>Sign : s = m^d mod n = <strong className="text-electric-400">{rsaSig}</strong></div>
              <div>Verif : m’ = s^e mod n = <strong className="text-emerald-400">{rsaVer.recovered}</strong> ({rsaVer.valid ? 'VALIDE ✓' : 'INVALIDE'})</div>
            </div>
          </div>
        </div>
      )}

      {/* 14. SHA-1 */}
      {tool === 'sha1' && (
        <div className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">SHA-1 — Condensat 160 bits & Trace des 80 tours (Slides 236–243)</h2>
          <input value={shaMsg} onChange={(e) => setShaMsg(e.target.value)} className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" placeholder="Message à hacher..." />
          <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs space-y-1.5">
            <div>Taille : {shaRes.bitLength} bits → après padding : {shaRes.paddedBitLength} bits ({shaRes.numBlocks} bloc(s) de 512 bits)</div>
            <div>H₀ initial : {shaRes.initialH.join(' ')}</div>
            <div className="text-sm pt-1 text-emerald-400 break-all">Empreinte SHA-1 : <strong>{shaRes.digestHex}</strong></div>
          </div>
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-[11px] font-mono">
              <thead><tr className="border-b border-slate-800 text-slate-500"><th className="py-1 text-left">Tour t</th><th className="text-left">Étage</th><th className="text-left">W_t</th><th className="text-left">A</th><th className="text-left">B</th><th className="text-left">C</th><th className="text-left">D</th><th className="text-left">E</th></tr></thead>
              <tbody>
                {shaRes.firstBlockRounds.map((r) => (
                  <tr key={r.t} className="border-b border-slate-800/40">
                    <td className="py-1">{r.t}</td><td>{r.stage}</td><td className="text-indigoAccent-400">{r.W}</td><td className="text-electric-400">{r.A}</td><td>{r.B}</td><td>{r.C}</td><td>{r.D}</td><td>{r.E}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 15. CBC-MAC */}
      {tool === 'cbcmac' && (
        <div className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">Code d’Authentification de Message — CBC-MAC basé sur AES-128 (Slide 272)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs text-slate-500">Message M</label><input value={macMsg} onChange={(e) => setMacMsg(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
            <div><label className="text-xs text-slate-500">Clé secrète K (32 hex)</label><input value={macKey} onChange={(e) => setMacKey(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-700 font-mono text-sm" /></div>
          </div>
          <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-sm text-emerald-400 break-all">
            CBC-MAC final (dernier bloc c_r) : <strong>{macRes.macHex}</strong>
          </div>
          <div className="space-y-2 font-mono text-xs">
            {macRes.blocks.map((b) => (
              <div key={b.blockIndex} className="p-3 rounded bg-slate-100 dark:bg-obsidian-950 border border-slate-800 space-y-1">
                <div>Bloc m_{b.blockIndex} : {b.blockHex}</div>
                <div className="text-electric-400">c_{b.blockIndex - 1} ⊕ m_{b.blockIndex} : {b.xoredHex}</div>
                <div className="text-emerald-400">c_{b.blockIndex} = AES_K(...) : {b.cipherHex}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
