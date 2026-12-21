import React, { useState } from 'react';
import { AlgorithmVisualizerPanel, VisualizerId } from '../components/AlgorithmVisualizers';
import { NetworkHero3D } from '../components/NetworkHero3D';

const VISUAL_TABS: Array<{ id: VisualizerId; label: string; chapter: string }> = [
  { id: 'channel', label: 'Canal chiffré (Alice/Oscar/Bob)', chapter: 'Ch. 1' },
  { id: 'lfsr', label: 'Registre LFSR animé', chapter: 'Ch. 4' },
  { id: 'feistel', label: 'Réseau de Feistel (DES)', chapter: 'Ch. 5' },
  { id: 'aes', label: 'Matrice 4×4 AES', chapter: 'Ch. 6' },
  { id: 'rsa', label: 'Clé publique / privée RSA', chapter: 'Ch. 7' },
  { id: 'dh', label: 'Échange Diffie-Hellman', chapter: 'Ch. 7' },
];

export const VisualExplorerPage: React.FC = () => {
  const [active, setActive] = useState<VisualizerId>('dh');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Explorateur Visuel d’Algorithmes</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Visualisez pas à pas la dynamique interne des protocoles et transformations du cours (Lecture, Pause, Avance/Retour étape par étape).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {VISUAL_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
              active === t.id
                ? 'bg-electric-600 text-white border-electric-500'
                : 'bg-white dark:bg-obsidian-900 border-slate-200 dark:border-slate-800 hover:border-electric-500/60'
            }`}
          >
            <span className="font-mono opacity-75 mr-1.5">{t.chapter}</span>
            {t.label}
          </button>
        ))}
      </div>

      <AlgorithmVisualizerPanel activeId={active} />

      <div className="surface-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Simulation 3D WebGL : Paquets chiffrés sur réseau public</h2>
            <p className="text-xs text-slate-500">Déplacez la souris sur la scène 3D pour orienter la topologie entre Alice (bleu) et Bob (violet).</p>
          </div>
        </div>
        <div className="h-64 rounded-lg overflow-hidden bg-obsidian-950 border border-slate-800">
          <NetworkHero3D />
        </div>
      </div>
    </div>
  );
};
