import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { FLASHCARDS_DATA } from '../data/flashcardsData';
import { useLearning } from '../context/LearningContext';
import { FlashcardStatus } from '../types/crypto';
import { MathFormula } from '../components/MathFormula';

export const FlashcardsPage: React.FC = () => {
  const { state, setFlashcardStatus } = useLearning();
  const [chapterFilter, setChapterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FlashcardStatus>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    return FLASHCARDS_DATA.filter((card) => {
      const st = state.flashcardStatus[card.id] ?? 'new';
      if (chapterFilter !== 'all' && card.chapterId !== chapterFilter) return false;
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [chapterFilter, statusFilter, state.flashcardStatus]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const card = deck[safeIndex];

  const counts = useMemo(() => {
    let difficult = 0, review = 0, understood = 0;
    FLASHCARDS_DATA.forEach((c) => {
      const st = state.flashcardStatus[c.id];
      if (st === 'difficult') difficult++;
      else if (st === 'review') review++;
      else if (st === 'understood') understood++;
    });
    return { difficult, review, understood, remaining: FLASHCARDS_DATA.length - difficult - review - understood };
  }, [state.flashcardStatus]);

  const markCard = (status: FlashcardStatus) => {
    if (!card) return;
    setFlashcardStatus(card.id, status);
    setFlipped(false);
    if (safeIndex < deck.length - 1) setIndex(safeIndex + 1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Flashcards & Révision Espacée</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {FLASHCARDS_DATA.length} cartes synthétisant définitions, formules, comparaisons et pièges d’examen du cours.
        </p>
      </div>

      {/* Statistiques du paquet */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs">
        <div className="surface-card p-3"><div className="text-slate-500">Nouvelles</div><div className="text-lg font-bold mt-0.5">{counts.remaining}</div></div>
        <div className="surface-card p-3 border-rose-500/30"><div className="text-rose-400">Difficiles</div><div className="text-lg font-bold text-rose-400 mt-0.5">{counts.difficult}</div></div>
        <div className="surface-card p-3 border-amber-500/30"><div className="text-amber-400">À réviser</div><div className="text-lg font-bold text-amber-400 mt-0.5">{counts.review}</div></div>
        <div className="surface-card p-3 border-emerald-500/30"><div className="text-emerald-400">Maîtrisées</div><div className="text-lg font-bold text-emerald-400 mt-0.5">{counts.understood}</div></div>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3">
        <select
          value={chapterFilter}
          onChange={(e) => { setChapterFilter(e.target.value); setIndex(0); setFlipped(false); }}
          className="px-3 py-2 rounded-md bg-white dark:bg-obsidian-900 border border-slate-300 dark:border-slate-700 text-xs"
        >
          <option value="all">Tous les chapitres</option>
          {COURSE_CHAPTERS.map((ch) => (
            <option key={ch.id} value={ch.id}>Ch. {ch.number} — {ch.shortTitle}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as 'all' | FlashcardStatus); setIndex(0); setFlipped(false); }}
          className="px-3 py-2 rounded-md bg-white dark:bg-obsidian-900 border border-slate-300 dark:border-slate-700 text-xs"
        >
          <option value="all">Tous les statuts</option>
          <option value="new">Nouvelles uniquement</option>
          <option value="difficult">Difficiles</option>
          <option value="review">À réviser</option>
          <option value="understood">Maîtrisées</option>
        </select>
      </div>

      {/* Carte interactive */}
      {!card ? (
        <div className="surface-card p-10 text-center text-sm text-slate-500">
          Aucune carte ne correspond à ce filtre. Modifiez le filtre pour continuer vos révisions.
        </div>
      ) : (
        <div className="space-y-4">
          <motion.div
            key={`${card.id}-${flipped}`}
            initial={{ opacity: 0.6, rotateX: -8 }}
            animate={{ opacity: 1, rotateX: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setFlipped((f) => !f)}
            className="surface-card min-h-[260px] p-6 sm:p-8 cursor-pointer flex flex-col justify-between hover:border-electric-500/60 transition-colors select-none"
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>{card.category} · {card.slideRef}</span>
              <span>Carte {safeIndex + 1} / {deck.length}</span>
            </div>

            <div className="my-6 text-center space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-electric-500">
                {flipped ? 'Réponse' : 'Question — cliquez pour retourner'}
              </div>
              {!flipped ? (
                <>
                  <p className="text-lg sm:text-xl font-semibold leading-relaxed">{card.front}</p>
                  {card.frontLatex && <MathFormula latex={card.frontLatex} block />}
                </>
              ) : (
                <>
                  <p className="text-sm sm:text-base whitespace-pre-line text-slate-700 dark:text-slate-200 leading-relaxed">
                    {card.back}
                  </p>
                  {card.backLatex && <MathFormula latex={card.backLatex} block />}
                </>
              )}
            </div>

            <div className="flex items-center justify-center text-xs text-slate-400 gap-1.5">
              <RotateCw className="w-3.5 h-3.5" /> Cliquer pour retourner la carte
            </div>
          </motion.div>

          {/* Actions de révision espacée */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                disabled={safeIndex === 0}
                onClick={() => { setIndex((i) => Math.max(0, i - 1)); setFlipped(false); }}
                className="p-2 rounded-md border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                aria-label="Carte précédente"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={safeIndex >= deck.length - 1}
                onClick={() => { setIndex((i) => Math.min(deck.length - 1, i + 1)); setFlipped(false); }}
                className="p-2 rounded-md border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                aria-label="Carte suivante"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={() => markCard('difficult')} className="px-4 py-2 rounded-md bg-rose-500/15 border border-rose-500/40 text-rose-400 hover:bg-rose-500/25 text-xs font-medium">
                Difficile
              </button>
              <button onClick={() => markCard('review')} className="px-4 py-2 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-400 hover:bg-amber-500/25 text-xs font-medium">
                À réviser
              </button>
              <button onClick={() => markCard('understood')} className="px-4 py-2 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 text-xs font-medium">
                Comprise ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
