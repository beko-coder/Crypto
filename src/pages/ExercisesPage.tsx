import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, XCircle } from 'lucide-react';
import { Difficulty, ExerciseCategory, ExerciseItem } from '../types/crypto';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { EXERCISES_DATA } from '../data/exercisesData';
import { useLearning } from '../context/LearningContext';
import { MathFormula } from '../components/MathFormula';

function normalizeAnswer(val: string): string {
  return val
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toUpperCase()
    .trim();
}

export const ExercisesPage: React.FC<{ initialChapterId?: string }> = ({ initialChapterId }) => {
  const { state, recordExerciseResult } = useLearning();
  const [chapterFilter, setChapterFilter] = useState<string>(initialChapterId || 'all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [diffFilter, setDiffFilter] = useState<string>('all');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState<Record<string, boolean>>({});
  const [solutionsShown, setSolutionsShown] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  useEffect(() => {
    if (initialChapterId) setChapterFilter(initialChapterId);
  }, [initialChapterId]);

  const categories: ExerciseCategory[] = [
    'Compréhension',
    'Définitions',
    'Calculs mathématiques',
    'Exécution d’algorithmes',
    'Résolution de problèmes',
    'Questions d’examen',
  ];

  const filtered = useMemo(() => {
    return EXERCISES_DATA.filter((ex) => {
      if (chapterFilter !== 'all' && ex.chapterId !== chapterFilter) return false;
      if (categoryFilter !== 'all' && ex.category !== categoryFilter) return false;
      if (diffFilter !== 'all' && ex.difficulty !== diffFilter) return false;
      return true;
    });
  }, [chapterFilter, categoryFilter, diffFilter]);

  const handleValidate = (ex: ExerciseItem) => {
    const raw = (answers[ex.id] ?? '').trim();
    if (!raw) return;
    const normUser = normalizeAnswer(raw);
    const isCorrect = ex.expectedAnswers.some((exp) => normalizeAnswer(exp) === normUser);

    if (isCorrect) {
      const penalty = hintsShown[ex.id] ? Math.round(ex.points * 0.8) : ex.points;
      recordExerciseResult(ex.id, ex.title, penalty);
      setFeedback((prev) => ({
        ...prev,
        [ex.id]: { ok: true, msg: `Bonne réponse ! (+${penalty} pts)` },
      }));
      setSolutionsShown((prev) => ({ ...prev, [ex.id]: true }));
    } else {
      recordExerciseResult(ex.id, ex.title, 0);
      setFeedback((prev) => ({
        ...prev,
        [ex.id]: {
          ok: false,
          msg: 'Réponse incorrecte. Demandez un indice avant de consulter la correction détaillée.',
        },
      }));
    }
  };

  const totalEarned = Object.values(state.solvedExercises).reduce((s, x) => s + x.earned, 0);
  const totalPossible = EXERCISES_DATA.reduce((s, x) => s + x.points, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Exercices & Entraînement Guidé</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {EXERCISES_DATA.length} exercices progressifs basés sur les exemples et théorèmes du cours. Les solutions restent masquées jusqu’à validation ou demande explicite.
          </p>
        </div>
        <div className="surface-card px-4 py-2.5 text-sm font-mono">
          Score cumulé : <span className="text-emerald-500 font-bold">{totalEarned}</span> / {totalPossible} pts
        </div>
      </div>

      {/* Filtres */}
      <div className="surface-card p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <select
          value={chapterFilter}
          onChange={(e) => setChapterFilter(e.target.value)}
          className="px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-xs"
        >
          <option value="all">Tous les chapitres ({EXERCISES_DATA.length})</option>
          {COURSE_CHAPTERS.map((ch) => (
            <option key={ch.id} value={ch.id}>Ch. {ch.number} — {ch.shortTitle}</option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-xs"
        >
          <option value="all">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          className="px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-xs"
        >
          <option value="all">Tous les niveaux</option>
          {(['Débutant', 'Intermédiaire', 'Avancé'] as Difficulty[]).map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Liste des exercices */}
      <div className="space-y-4">
        {filtered.map((ex) => {
          const solved = (state.solvedExercises[ex.id]?.earned ?? 0) > 0;
          const fb = feedback[ex.id];
          const ch = COURSE_CHAPTERS.find((c) => c.id === ex.chapterId);

          return (
            <div key={ex.id} className="surface-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-electric-500/15 text-electric-500">
                    Ch. {ch?.number}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-850 text-slate-500">
                    {ex.category}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigoAccent-500/10 text-indigoAccent-400">
                    {ex.difficulty} · {ex.points} pts
                  </span>
                  <span className="text-slate-500">{ex.slideRef}</span>
                </div>
                {solved && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                    <CheckCircle2 className="w-4 h-4" /> Résolu
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-semibold">{ex.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{ex.statement}</p>
                {ex.latex && <MathFormula latex={ex.latex} block />}
              </div>

              {ex.inputType === 'choice' && ex.choices ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ex.choices.map((choice) => {
                    const selected = answers[ex.id] === choice;
                    return (
                      <button
                        key={choice}
                        onClick={() => setAnswers((prev) => ({ ...prev, [ex.id]: choice }))}
                        className={`text-left px-3.5 py-2.5 rounded-md border text-xs sm:text-sm transition-colors ${
                          selected
                            ? 'border-electric-500 bg-electric-500/15 text-electric-600 dark:text-electric-300 font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:border-electric-500/50'
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type={ex.inputType === 'number' ? 'text' : 'text'}
                  value={answers[ex.id] ?? ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleValidate(ex); }}
                  placeholder={ex.placeholder || 'Votre réponse...'}
                  className="w-full max-w-md px-3.5 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm"
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleValidate(ex)}
                  className="px-4 py-2 rounded-md bg-electric-600 hover:bg-electric-500 text-white text-xs font-medium"
                >
                  Valider ma réponse
                </button>
                <button
                  onClick={() => setHintsShown((prev) => ({ ...prev, [ex.id]: true }))}
                  className="px-3.5 py-2 rounded-md border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Demander un indice
                </button>
                {(hintsShown[ex.id] || fb) && (
                  <button
                    onClick={() => setSolutionsShown((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))}
                    className="px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 hover:border-electric-500 text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {solutionsShown[ex.id] ? 'Masquer la correction' : 'Afficher la correction'}
                  </button>
                )}
              </div>

              {hintsShown[ex.id] && (
                <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-700 dark:text-amber-300">
                  <strong>Indice :</strong> {ex.hint}
                </div>
              )}

              {fb && (
                <div
                  className={`p-3 rounded-md border text-xs sm:text-sm flex items-center gap-2 ${
                    fb.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}
                >
                  {fb.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                  <span>{fb.msg}</span>
                </div>
              )}

              {solutionsShown[ex.id] && (
                <div className="p-4 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
                  <div className="font-semibold text-emerald-500">
                    Réponse attendue : {ex.expectedAnswers[0]}
                  </div>
                  <ol className="list-decimal list-inside space-y-1 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {ex.solutionSteps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                  <p className="text-slate-600 dark:text-slate-400 pt-1">{ex.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
