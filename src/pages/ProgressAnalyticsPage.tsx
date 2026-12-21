import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { EXERCISES_DATA } from '../data/exercisesData';
import { FLASHCARDS_DATA } from '../data/flashcardsData';
import { useLearning } from '../context/LearningContext';

export const ProgressAnalyticsPage: React.FC = () => {
  const { state, resetProgress } = useLearning();

  const chapterRows = COURSE_CHAPTERS.map((ch) => {
    const chEx = EXERCISES_DATA.filter((e) => e.chapterId === ch.id);
    const chSolved = chEx.filter((e) => (state.solvedExercises[e.id]?.earned ?? 0) > 0).length;
    const chCards = FLASHCARDS_DATA.filter((f) => f.chapterId === ch.id);
    const chUnderstood = chCards.filter((f) => state.flashcardStatus[f.id] === 'understood').length;
    const done = state.completedChapters.includes(ch.id);
    return { ch, done, chSolved, totalEx: chEx.length, chUnderstood, totalCards: chCards.length };
  });

  const examChart = [...state.examAttempts]
    .reverse()
    .map((a, idx) => ({
      name: `Essai ${idx + 1}`,
      score: a.percentage,
    }));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cryptofsa-progression.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Progression & Analytique d’Apprentissage</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Toutes vos données sont persistées localement dans votre navigateur (localStorage).
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportJson} className="px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 hover:border-electric-500 text-xs font-medium inline-flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Exporter JSON
          </button>
          <button
            onClick={() => {
              if (window.confirm('Réinitialiser toute votre progression locale ?')) resetProgress();
            }}
            className="px-3.5 py-2 rounded-md border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser
          </button>
        </div>
      </div>

      {/* Tableau par chapitre */}
      <div className="surface-card p-5 overflow-x-auto">
        <h2 className="text-base font-semibold mb-4">Détail par chapitre du cours</h2>
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
              <th className="py-2 pr-4">Chapitre</th>
              <th className="py-2 pr-4">Diapositives</th>
              <th className="py-2 pr-4">Leçon</th>
              <th className="py-2 pr-4">Exercices</th>
              <th className="py-2">Flashcards</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {chapterRows.map((r) => (
              <tr key={r.ch.id}>
                <td className="py-2.5 pr-4 font-medium">Ch. {r.ch.number} — {r.ch.shortTitle}</td>
                <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">{r.ch.slideRange}</td>
                <td className="py-2.5 pr-4">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded ${r.done ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-200 dark:bg-obsidian-850 text-slate-500'}`}>
                    {r.done ? 'Validé' : 'En cours'}
                  </span>
                </td>
                <td className="py-2.5 pr-4 font-mono">{r.chSolved}/{r.totalEx}</td>
                <td className="py-2.5 font-mono">{r.chUnderstood}/{r.totalCards}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Historique des examens */}
      <div className="surface-card p-5 space-y-4">
        <h2 className="text-base font-semibold">Évolution des scores d’examen</h2>
        {examChart.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun examen simulé enregistré pour le moment.</p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={examChart}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0b0e16', border: '1px solid #1e293b', fontSize: 12 }} />
                <Line type="monotone" dataKey="score" name="Score (%)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
