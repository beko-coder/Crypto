import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { diffieHellmanExchange, rsaEncrypt, rsaDecrypt, rsaKeyGen } from '../utils/asymmetricAndHash';
import { runLFSR } from '../utils/streamAndModes';
import { aes128ProcessBlock, bytesToStateMatrix } from '../utils/symmetricCiphers';
import { toHex } from '../utils/mathCrypto';

export type VisualizerId = 'channel' | 'dh' | 'rsa' | 'feistel' | 'aes' | 'lfsr';

interface StepDescriptor {
  title: string;
  description: string;
}

const SCENES: Record<VisualizerId, { label: string; subtitle: string; steps: StepDescriptor[] }> = {
  channel: {
    label: 'Canal Chiffré (Alice – Oscar – Bob)',
    subtitle: 'Confidentialité & comparaison clair M vs cryptogramme C (Ch. 1)',
    steps: [
      { title: '1. Message en clair chez Alice', description: 'Alice rédige M = "BONJOUR" (lisible par tous sur un canal ouvert).' },
      { title: '2. Chiffrement E_K(M)', description: 'Alice applique l’algorithme avec la clé secrète K → cryptogramme C = "ERQMRXU".' },
      { title: '3. Interception passive par Oscar', description: 'Oscar écoute Internet et capte C = "ERQMRXU", mais sans la clé K le contenu reste illisible.' },
      { title: '4. Déchiffrement D_K(C) chez Bob', description: 'Bob applique D_K("ERQMRXU") et retrouve intact M = "BONJOUR".' },
    ],
  },
  dh: {
    label: 'Échange de clés Diffie-Hellman',
    subtitle: 'Exemple du cours : p = 23, g = 3, a = 6, b = 15 (Slide 216)',
    steps: [
      { title: '1. Paramètres publics', description: 'Alice et Bob s’accordent publiquement sur p = 23 et le générateur g = 3.' },
      { title: '2. Secrets locaux', description: 'Alice choisit a = 6 (secret) et Bob choisit b = 15 (secret). Ces nombres ne quittent jamais leur machine.' },
      { title: '3. Échange des valeurs publiques A et B', description: 'Alice envoie A = 3⁶ mod 23 = 16 ; Bob envoie B = 3¹⁵ mod 23 = 12. Oscar voit (23, 3, 16, 12).' },
      { title: '4. Secret partagé identique K = 9', description: 'Alice calcule 12⁶ mod 23 = 9 ; Bob calcule 16¹⁵ mod 23 = 9. Même clé sans jamais l’avoir transmise !' },
    ],
  },
  rsa: {
    label: 'Relation Clé Publique / Clé Privée (RSA)',
    subtitle: 'Exemple du cours : p = 5, q = 11, e = 3, d = 27, m = 4 (Slides 202–203)',
    steps: [
      { title: '1. Génération chez Bob (KeyGen)', description: 'Bob choisit p=5, q=11 → n=55, φ(n)=40. Il choisit e=3 et calcule d = 3⁻¹ mod 40 = 27.' },
      { title: '2. Diffusion de la clé publique', description: 'Bob publie pk = (n=55, e=3) et garde secrète sk = d = 27.' },
      { title: '3. Chiffrement par Alice avec pk', description: 'Alice chiffre m = 4 via c = 4³ mod 55 = 64 mod 55 = 9 et transmet c = 9.' },
      { title: '4. Déchiffrement par Bob avec sk', description: 'Bob calcule m’ = 9²⁷ mod 55 = 4 et retrouve le message original.' },
    ],
  },
  feistel: {
    label: 'Un tour de Réseau de Feistel (DES)',
    subtitle: 'Inversibilité sans inverser f(R, K) (Slides 118–124)',
    steps: [
      { title: '1. Découpage en (L_{i-1}, R_{i-1})', description: 'Le bloc de 64 bits issu de IP est scindé en deux moitiés de 32 bits : L et R.' },
      { title: '2. Fonction f : Expansion E + XOR K_i', description: 'R (32 bits) est étendu à 48 bits par E puis XORé avec la sous-clé K_i (48 bits).' },
      { title: '3. Non-linéarité : 8 S-Boxes + Permutation P', description: 'Les 8 S-Boxes réduisent 48 → 32 bits non linéairement, puis P diffuse les 32 bits.' },
      { title: '4. Croisement Feistel', description: 'L_i = R_{i-1} et R_i = L_{i-1} ⊕ f(R_{i-1}, K_i). Au déchiffrement, un second XOR annule exactement f !' },
    ],
  },
  aes: {
    label: 'Transformation de la matrice d’état AES (4×4)',
    subtitle: 'Tour 1 du vecteur FIPS-197 : SubBytes → ShiftRows → MixColumns → AddRoundKey',
    steps: [
      { title: '1. État initial après AddRoundKey (Tour 0)', description: 'Les 16 octets du bloc clair XORés avec la clé initiale K_0 forment la matrice d’état 4×4.' },
      { title: '2. SubBytes (Confusion non linéaire)', description: 'Chaque octet est remplacé indépendamment par son image dans la S-Box AES (inv GF(2⁸) + affine).' },
      { title: '3. ShiftRows (Diffusion horizontale)', description: 'La ligne 0 reste fixe ; les lignes 1, 2 et 3 subissent un décalage cyclique à gauche de 1, 2 et 3 octets.' },
      { title: '4. MixColumns (Diffusion verticale GF(2⁸))', description: 'Chaque colonne est multipliée par la matrice circulante (02, 03, 01, 01) dans GF(2⁸).' },
      { title: '5. AddRoundKey (Tour 1)', description: 'La matrice d’état est XORée octet par octet avec la sous-clé dérivée K_1.' },
    ],
  },
  lfsr: {
    label: 'Registre à décalage LFSR (m = 3, période 7)',
    subtitle: 'Exemple du cours : état initial (1,0,0), s_{i+3} = s_{i+1} ⊕ s_i (Slides 91–92)',
    steps: [
      { title: 'Horloge clk = 0 : État [1, 0, 0]', description: 'Sortie FF_0 = 0. Rétroaction = FF_1 ⊕ FF_0 = 0 ⊕ 0 = 0.' },
      { title: 'Horloge clk = 1 : État [0, 1, 0]', description: 'Sortie FF_0 = 0. Rétroaction = 1 ⊕ 0 = 1.' },
      { title: 'Horloge clk = 2 : État [1, 0, 1]', description: 'Sortie FF_0 = 1. Rétroaction = 0 ⊕ 1 = 1.' },
      { title: 'Horloge clk = 3 : État [1, 1, 0]', description: 'Sortie FF_0 = 0. Rétroaction = 1 ⊕ 0 = 1.' },
      { title: 'Horloge clk = 4 : État [1, 1, 1]', description: 'Sortie FF_0 = 1. Rétroaction = 1 ⊕ 1 = 0.' },
      { title: 'Horloge clk = 5 : État [0, 1, 1]', description: 'Sortie FF_0 = 1. Rétroaction = 1 ⊕ 1 = 0.' },
      { title: 'Horloge clk = 6 : État [0, 0, 1]', description: 'Sortie FF_0 = 1. Rétroaction = 0 ⊕ 1 = 1 → Retour à [1,0,0] à clk=7 (période = 7) !' },
    ],
  },
};

export const AlgorithmVisualizerPanel: React.FC<{ activeId: VisualizerId }> = ({ activeId }) => {
  const scene = SCENES[activeId];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [activeId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= scene.steps.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, scene.steps.length]);

  const dh = diffieHellmanExchange(23, 3, 6, 15);
  const rsaK = rsaKeyGen(5, 11, 3);
  const rsaC = rsaEncrypt(4, 3, 55);
  const rsaM = rsaDecrypt(rsaC, 27, 55);
  const lfsrData = runLFSR([1, 0, 0], [0, 1, 1], 8);
  const aesTrace = aes128ProcessBlock('3243F6A8885A308D313198A2E0370734', '2B7E151628AED2A6ABF7158809CF4F3C', 'encrypt');
  const aesRound1 = aesTrace.rounds[1];

  const getAesMatrixForStep = () => {
    if (step === 0) return bytesToStateMatrix(aesRound1.startState);
    if (step === 1) return bytesToStateMatrix(aesRound1.afterSubBytes!);
    if (step === 2) return bytesToStateMatrix(aesRound1.afterShiftRows!);
    if (step === 3) return bytesToStateMatrix(aesRound1.afterMixColumns!);
    return bytesToStateMatrix(aesRound1.endState);
  };

  return (
    <div className="surface-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-semibold">{scene.label}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{scene.subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => { setPlaying(false); setStep(0); }}
            className="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:border-electric-500 text-xs"
            title="Redémarrer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}
            disabled={step === 0}
            className="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:border-electric-500 disabled:opacity-40"
            title="Étape précédente"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-2 rounded-md bg-electric-600 hover:bg-electric-500 text-white text-xs font-medium flex items-center gap-1.5"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Animer'}
          </button>
          <button
            onClick={() => { setPlaying(false); setStep((s) => Math.min(scene.steps.length - 1, s + 1)); }}
            disabled={step === scene.steps.length - 1}
            className="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:border-electric-500 disabled:opacity-40"
            title="Étape suivante"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Zone visuelle animée */}
      <div className="min-h-[260px] rounded-lg bg-slate-100/80 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-center">
        {activeId === 'channel' && (
          <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <motion.div animate={{ scale: step <= 1 ? 1.03 : 1 }} className={`p-4 rounded-lg border ${step <= 1 ? 'border-electric-500 bg-electric-500/10' : 'border-slate-300 dark:border-slate-800'}`}>
              <div className="text-xs font-mono text-electric-500 mb-1">ÉMETTEUR · ALICE</div>
              <div className="text-sm font-semibold">Clair M = "BONJOUR"</div>
              {step >= 1 && <div className="mt-2 font-mono text-xs text-indigoAccent-400">E_3(M) → "ERQMRXU"</div>}
            </motion.div>
            <motion.div animate={{ scale: step === 2 ? 1.05 : 1 }} className={`p-4 rounded-lg border text-center ${step === 2 ? 'border-rose-500 bg-rose-500/10' : 'border-slate-300 dark:border-slate-800'}`}>
              <div className="text-xs font-mono text-rose-500 mb-1">CANAL PUBLIC · OSCAR</div>
              <div className="font-mono text-sm font-bold tracking-wider">{step >= 1 ? 'ERQMRXU' : '— En attente —'}</div>
              <div className="text-[11px] text-slate-500 mt-1">{step >= 2 ? 'Illisible sans la clé K=3' : 'Écoute passive'}</div>
            </motion.div>
            <motion.div animate={{ scale: step === 3 ? 1.04 : 1 }} className={`p-4 rounded-lg border ${step === 3 ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-300 dark:border-slate-800'}`}>
              <div className="text-xs font-mono text-emerald-500 mb-1">DESTINATAIRE · BOB</div>
              <div className="text-sm font-semibold">{step === 3 ? 'Déchiffré : "BONJOUR"' : 'En attente de C'}</div>
              {step === 3 && <div className="mt-2 font-mono text-xs text-emerald-400">D_3("ERQMRXU") = M</div>}
            </motion.div>
          </div>
        )}

        {activeId === 'dh' && (
          <div className="w-full max-w-3xl space-y-4">
            <div className="text-center text-xs font-mono px-3 py-1.5 rounded bg-electric-500/10 border border-electric-500/30 inline-block mx-auto block">
              Paramètres publics : p = {dh.p}, g = {dh.g}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="p-4 rounded-lg border border-electric-500/40 bg-electric-500/5 space-y-1.5">
                <div className="text-xs font-mono text-electric-500">ALICE</div>
                <div className="text-xs">Secret : <span className="font-mono font-bold">{step >= 1 ? `a = ${dh.a}` : '?'}</span></div>
                <div className="text-xs">Public envoyé : <span className="font-mono">{step >= 2 ? `A = 3⁶ mod 23 = ${dh.A}` : '—'}</span></div>
                {step >= 3 && <div className="text-xs font-mono text-emerald-400 pt-1">K = 12⁶ mod 23 = {dh.aliceSecret}</div>}
              </div>
              <div className="p-4 rounded-lg border border-slate-700 text-center space-y-2">
                <div className="text-xs font-mono text-slate-400">CANAL OBSERVÉ PAR OSCAR</div>
                {step >= 2 ? (
                  <>
                    <div className="text-xs font-mono text-electric-400">A = {dh.A} ────────▶</div>
                    <div className="text-xs font-mono text-indigoAccent-400">◀──────── B = {dh.B}</div>
                  </>
                ) : (
                  <div className="text-xs text-slate-500">Aucun échange encore</div>
                )}
              </div>
              <div className="p-4 rounded-lg border border-indigoAccent-500/40 bg-indigoAccent-500/5 space-y-1.5">
                <div className="text-xs font-mono text-indigoAccent-400">BOB</div>
                <div className="text-xs">Secret : <span className="font-mono font-bold">{step >= 1 ? `b = ${dh.b}` : '?'}</span></div>
                <div className="text-xs">Public envoyé : <span className="font-mono">{step >= 2 ? `B = 3¹⁵ mod 23 = ${dh.B}` : '—'}</span></div>
                {step >= 3 && <div className="text-xs font-mono text-emerald-400 pt-1">K = 16¹⁵ mod 23 = {dh.bobSecret}</div>}
              </div>
            </div>
          </div>
        )}

        {activeId === 'rsa' && (
          <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg border ${step === 2 ? 'border-electric-500 bg-electric-500/10' : 'border-slate-700'}`}>
              <div className="text-xs font-mono text-electric-400 mb-1">ALICE (Chiffre avec pk)</div>
              <div className="text-xs">Message clair : <span className="font-mono font-bold">m = 4</span></div>
              {step >= 2 && <div className="mt-2 font-mono text-xs text-electric-300">c = 4³ mod 55 = {rsaC}</div>}
            </div>
            <div className={`p-4 rounded-lg border text-center ${step === 1 ? 'border-indigoAccent-500 bg-indigoAccent-500/10' : 'border-slate-700'}`}>
              <div className="text-xs font-mono text-indigoAccent-400 mb-1">CLÉ PUBLIQUE DE BOB</div>
              <div className="font-mono text-sm font-bold">{step >= 1 ? `pk = (n=${rsaK.n}, e=${rsaK.e})` : 'En cours de calcul...'}</div>
              <div className="text-[11px] text-slate-400 mt-2">Chiffré transmis : {step >= 2 ? `c = ${rsaC}` : '—'}</div>
            </div>
            <div className={`p-4 rounded-lg border ${step === 0 || step === 3 ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-700'}`}>
              <div className="text-xs font-mono text-emerald-400 mb-1">BOB (Clé privée sk)</div>
              <div className="font-mono text-xs">p=5, q=11 ⇒ φ(55)=40</div>
              <div className="font-mono text-xs text-amber-400">sk : d = {rsaK.d}</div>
              {step === 3 && <div className="mt-2 font-mono text-xs text-emerald-400">9²⁷ mod 55 = {rsaM} ✓</div>}
            </div>
          </div>
        )}

        {activeId === 'feistel' && (
          <div className="w-full max-w-2xl space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded border text-center font-mono text-sm ${step === 0 || step === 3 ? 'border-electric-500 bg-electric-500/10' : 'border-slate-700'}`}>
                L_{'{i-1}'} (32 bits)
              </div>
              <div className={`p-3 rounded border text-center font-mono text-sm ${step <= 2 ? 'border-indigoAccent-500 bg-indigoAccent-500/10' : 'border-slate-700'}`}>
                R_{'{i-1}'} (32 bits)
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
              <div className={`p-2.5 rounded border ${step === 1 ? 'border-amber-400 bg-amber-500/10 text-amber-300' : 'border-slate-800 text-slate-400'}`}>
                1. E(R) ⊕ K_i (48b)
              </div>
              <div className={`p-2.5 rounded border ${step === 2 ? 'border-amber-400 bg-amber-500/10 text-amber-300' : 'border-slate-800 text-slate-400'}`}>
                2. S1..S8 (48→32b)
              </div>
              <div className={`p-2.5 rounded border ${step === 2 ? 'border-amber-400 bg-amber-500/10 text-amber-300' : 'border-slate-800 text-slate-400'}`}>
                3. Permutation P (32b)
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded border text-center font-mono text-sm ${step === 3 ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-slate-500'}`}>
                L_i = R_{'{i-1}'}
              </div>
              <div className={`p-3 rounded border text-center font-mono text-sm ${step === 3 ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-slate-500'}`}>
                R_i = L_{'{i-1}'} ⊕ f(R_{'{i-1}'}, K_i)
              </div>
            </div>
          </div>
        )}

        {activeId === 'aes' && (
          <div className="flex flex-col items-center gap-4">
            <div className="grid grid-cols-4 gap-2">
              {getAesMatrixForStep().map((row, r) =>
                row.map((val, c) => (
                  <motion.div
                    key={`${r}-${c}-${step}`}
                    initial={{ opacity: 0.4, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className={`w-14 h-12 rounded-md border font-mono text-sm font-semibold flex items-center justify-center ${
                      step === 1
                        ? 'border-indigoAccent-500/60 bg-indigoAccent-500/10 text-indigoAccent-300'
                        : step === 2
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                        : step === 3
                        ? 'border-electric-500/60 bg-electric-500/10 text-electric-300'
                        : step === 4
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300'
                        : 'border-slate-700 bg-obsidian-900 text-slate-200'
                    }`}
                  >
                    {toHex(val)}
                  </motion.div>
                ))
              )}
            </div>
            <div className="text-xs font-mono text-slate-400">
              Matrice State 4×4 (FIPS-197 · Tour 1)
            </div>
          </div>
        )}

        {activeId === 'lfsr' && (
          <div className="flex flex-col items-center gap-5 w-full max-w-xl">
            <div className="flex items-center gap-3">
              {lfsrData.steps[step].state.map((bit, idx) => (
                <motion.div
                  key={`${idx}-${step}`}
                  initial={{ y: -6, opacity: 0.5 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="w-20 h-20 rounded-lg border border-electric-500/60 bg-electric-500/10 flex flex-col items-center justify-center"
                >
                  <span className="text-[10px] font-mono text-slate-400">FF_{2 - idx}</span>
                  <span className="text-2xl font-mono font-bold text-electric-400">{bit}</span>
                </motion.div>
              ))}
              <div className="px-3 py-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 font-mono text-xs text-emerald-400">
                Sortie s_{step} = {lfsrData.steps[step].outputBit}
              </div>
            </div>
            <div className="text-xs font-mono text-slate-300">
              Rétroaction entrante (FF_1 ⊕ FF_0) = <span className="text-indigoAccent-400 font-bold">{lfsrData.steps[step].feedbackBit}</span> · Séquence produite :{' '}
              <span className="text-emerald-400">{lfsrData.outputSequence.slice(0, step + 1)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Barre de progression d'étapes + explication */}
      <div className="space-y-3">
        <div className="flex gap-1.5">
          {scene.steps.map((s, idx) => (
            <button
              key={idx}
              onClick={() => { setPlaying(false); setStep(idx); }}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx <= step ? 'bg-electric-500' : 'bg-slate-200 dark:bg-obsidian-800'
              }`}
              aria-label={s.title}
            />
          ))}
        </div>
        <div className="p-4 rounded-md bg-slate-100/70 dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800">
          <div className="text-sm font-semibold text-electric-600 dark:text-electric-400">{scene.steps[step].title}</div>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{scene.steps[step].description}</p>
        </div>
      </div>
    </div>
  );
};
