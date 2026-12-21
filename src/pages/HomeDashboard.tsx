import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  Layers,
  Target,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageId } from '../types/crypto';
import { COURSE_CHAPTERS, COURSE_METADATA } from '../data/courseIndex';
import { EXERCISES_DATA } from '../data/exercisesData';
import { FLASHCARDS_DATA } from '../data/flashcardsData';
import { useLearning } from '../context/LearningContext';
import { NetworkHero3D } from '../components/NetworkHero3D';

interface HomeDashboardProps {
  onNavigate: (page: PageId, chapterId?: string, labId?: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ onNavigate }) => {
  const { state, setDailyGoalMinutes } = useLearning();

  const completedCount = state.completedChapters.length;
  const totalChapters = COURSE_CHAPTERS.length;
  const progressPct = Math.round((completedCount / totalChapters) * 100);
  const solvedCount = Object.values(state.solvedExercises).filter((e) => e.earned > 0).length;
  const totalPoints = Object.values(state.solvedExercises).reduce((sum, e) => sum + e.earned, 0);
  const understoodCards = Object.values(state.flashcardStatus).filter((s) => s === 'understood').length;

  const continueChapter =
    COURSE_CHAPTERS.find((c) => c.id === state.lastVisitedChapterId) ??
    COURSE_CHAPTERS.find((c) => !state.completedChapters.includes(c.id)) ??
    COURSE_CHAPTERS[0];

  // Recommandations réelles de révision (chapitres non validés ou flashcards difficiles)
  const recommendations = COURSE_CHAPTERS.filter((c) => !state.completedChapters.includes(c.id)).slice(0, 3);

  const chapterChartData = COURSE_CHAPTERS.map((ch) => {
    const chEx = EXERCISES_DATA.filter((e) => e.chapterId === ch.id);
    const chSolved = chEx.filter((e) => (state.solvedExercises[e.id]?.earned ?? 0) > 0).length;
    const score =
      (state.completedChapters.includes(ch.id) ? 50 : 0) +
      (chEx.length > 0 ? Math.round((chSolved / chEx.length) * 50) : 0);
    return { name: `Ch.${ch.number}`, maitrise: score, title: ch.shortTitle };
  });

  const dailyPct = Math.min(100, Math.round((state.studyMinutesToday / state.dailyGoalMinutes) * 100));

  return (
    <div className="space-y-6">
      {/* Hero avec visualisation 3D Three.js */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-obsidian-950 text-white">
        <div className="absolute inset-0 opacity-90">
          <NetworkHero3D />
        </div>
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 bg-gradient-to-r from-obsidian-950/95 via-obsidian-950/75 to-obsidian-950/35 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-electric-500/15 border border-electric-500/30 text-electric-400 text-xs font-mono mb-4">
            <span>{COURSE_METADATA.institution}</span>
            <span>·</span>
            <span>{COURSE_METADATA.professor}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
            {COURSE_METADATA.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            Plateforme complète basée sur les {COURSE_METADATA.totalSlides} diapositives officielles du cours :
            10 chapitres structurés, laboratoire d’algorithmes exécutables, visualisations 2D/3D et simulateur d’examen.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('course', continueChapter.id)}
              className="px-4 py-2.5 rounded-md bg-electric-600 hover:bg-electric-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <span>Continuer : Ch. {continueChapter.number} — {continueChapter.shortTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('lab')}
              className="px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Laboratoire Crypto</span>
            </button>
            <button
              onClick={() => onNavigate('exam')}
              className="px-4 py-2.5 rounded-md bg-indigoAccent-600/25 hover:bg-indigoAccent-600/35 border border-indigoAccent-400/30 text-indigoAccent-200 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Simuler un examen</span>
            </button>
          </div>
        </div>
      </section>

      {/* KPIs réels (localStorage, aucune donnée fictive) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Progression du cours</span>
            <BookOpen className="w-4 h-4 text-electric-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono">{progressPct}%</span>
            <span className="text-xs text-slate-500">{completedCount}/{totalChapters} chapitres</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden">
            <div className="h-full bg-electric-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Exercices résolus</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono">{solvedCount}/{EXERCISES_DATA.length}</span>
            <span className="text-xs text-emerald-500 font-mono">{totalPoints} pts</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">6 catégories d’entraînement guidé</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Flashcards maîtrisées</span>
            <Layers className="w-4 h-4 text-indigoAccent-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono">{understoodCards}/{FLASHCARDS_DATA.length}</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Révision espacée active</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Objectif quotidien</span>
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono">{state.studyMinutesToday} min</span>
            <select
              value={state.dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              aria-label="Objectif quotidien en minutes"
              className="text-xs font-mono bg-slate-100 dark:bg-obsidian-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5"
            >
              <option value={15}>/ 15m</option>
              <option value={30}>/ 30m</option>
              <option value={60}>/ 60m</option>
              <option value={90}>/ 90m</option>
            </select>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden">
            <div className="h-full bg-amber-500 transition-all" style={{ width: `${dailyPct}%` }} />
          </div>
        </div>
      </section>

      {/* Graphique de maîtrise + Accès rapide & Recommandations */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold">Maîtrise par chapitre</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculée en temps réel (50 % validation du chapitre + 50 % exercices résolus)
              </p>
            </div>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs text-electric-500 hover:underline font-medium"
            >
              Analytique détaillée
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chapterChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b0e16',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="maitrise" name="Maîtrise (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-base font-semibold mb-3">Prochaines révisions conseillées</h2>
            {recommendations.length === 0 ? (
              <p className="text-sm text-emerald-500">
                Tous les chapitres sont validés. Lancez un examen blanc chronométré pour consolider vos acquis !
              </p>
            ) : (
              <div className="space-y-2.5">
                {recommendations.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => onNavigate('course', ch.id)}
                    className="w-full text-left p-3 rounded-md border border-slate-200 dark:border-slate-800 hover:border-electric-500/60 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-electric-500">
                      <span>Chapitre {ch.number}</span>
                      <span>{ch.slideRange}</span>
                    </div>
                    <div className="text-sm font-medium mt-1">{ch.shortTitle}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Accès direct aux algorithmes
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'vigenere', label: 'Vigenère' },
                { id: 'playfair', label: 'Playfair' },
                { id: 'lfsr', label: 'LFSR' },
                { id: 'des', label: 'DES' },
                { id: 'aes', label: 'AES-128' },
                { id: 'rsa', label: 'RSA' },
                { id: 'dh', label: 'Diffie-Hellman' },
                { id: 'sha1', label: 'SHA-1' },
              ].map((alg) => (
                <button
                  key={alg.id}
                  onClick={() => onNavigate('lab', undefined, alg.id)}
                  className="px-2.5 py-1 rounded text-xs font-mono bg-slate-100 dark:bg-obsidian-850 border border-slate-200 dark:border-slate-700/80 hover:border-electric-500 text-slate-700 dark:text-slate-300"
                >
                  {alg.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Activités récentes réelles */}
      <section className="surface-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-electric-500" />
          <h2 className="text-base font-semibold">Activités récentes</h2>
        </div>
        {state.activities.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Aucune activité enregistrée pour le moment. Commencez par ouvrir le Chapitre 1 ou tester un algorithme dans le Laboratoire.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {state.activities.slice(0, 6).map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="font-medium">{act.label}</span>
                  {act.detail && (
                    <span className="ml-2 text-xs font-mono text-electric-500">{act.detail}</span>
                  )}
                </div>
                <span className="text-xs font-mono text-slate-500 shrink-0">
                  {new Date(act.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
