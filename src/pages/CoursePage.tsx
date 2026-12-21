import React, { useEffect } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Info,
  Lightbulb,
} from 'lucide-react';
import { PageId } from '../types/crypto';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { EXERCISES_DATA } from '../data/exercisesData';
import { useLearning } from '../context/LearningContext';
import { MathFormula } from '../components/MathFormula';

interface CoursePageProps {
  activeChapterId: string;
  onSelectChapter: (id: string) => void;
  onNavigate: (page: PageId, chapterId?: string, labId?: string) => void;
}

export const CoursePage: React.FC<CoursePageProps> = ({
  activeChapterId,
  onSelectChapter,
  onNavigate,
}) => {
  const { state, toggleChapterComplete, setLastVisitedChapter } = useLearning();
  const chapterIndex = Math.max(0, COURSE_CHAPTERS.findIndex((c) => c.id === activeChapterId));
  const chapter = COURSE_CHAPTERS[chapterIndex];
  const isCompleted = state.completedChapters.includes(chapter.id);

  useEffect(() => {
    setLastVisitedChapter(chapter.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter.id, setLastVisitedChapter]);

  const relatedExercises = EXERCISES_DATA.filter((e) => chapter.relatedExerciseIds.includes(e.id));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      {/* Sommaire des 10 chapitres */}
      <aside className="xl:col-span-1 space-y-2">
        <div className="surface-card p-3 sticky top-20">
          <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-between">
            <span>Plan du cours (10 ch.)</span>
            <span className="font-mono text-electric-500">272 slides</span>
          </div>
          <div className="mt-1 space-y-1 max-h-[70vh] overflow-y-auto">
            {COURSE_CHAPTERS.map((ch) => {
              const active = ch.id === chapter.id;
              const done = state.completedChapters.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  onClick={() => onSelectChapter(ch.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-xs transition-colors flex items-start gap-2.5 ${
                    active
                      ? 'bg-electric-600/15 text-electric-600 dark:text-electric-400 border border-electric-500/30 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-obsidian-850 text-slate-600 dark:text-slate-300 border border-transparent'
                  }`}
                >
                  <span className="font-mono text-[11px] mt-0.5 shrink-0">{String(ch.number).padStart(2, '0')}</span>
                  <div className="flex-1 min-w-0">
                    <div className="truncate">{ch.shortTitle}</div>
                    <div className="text-[10px] text-slate-500">{ch.slideRange}</div>
                  </div>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Contenu complet du chapitre (12 rubriques) */}
      <article className="xl:col-span-3 space-y-6">
        <header className="surface-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-electric-500/15 text-electric-500 border border-electric-500/30">
                Chapitre {chapter.number} / {COURSE_CHAPTERS.length}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-850 text-slate-600 dark:text-slate-400">
                {chapter.slideRange}
              </span>
              <span className="px-2 py-0.5 rounded bg-indigoAccent-500/10 text-indigoAccent-500">
                {chapter.difficulty} · ~{chapter.durationMinutes} min
              </span>
            </div>

            <button
              onClick={() => toggleChapterComplete(chapter.id, chapter.shortTitle)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                isCompleted
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                  : 'border-slate-300 dark:border-slate-700 hover:border-electric-500'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Chapitre validé' : 'Marquer comme terminé'}
            </button>
          </div>

          <h1 className="text-2xl font-bold mt-4 tracking-tight">{chapter.title}</h1>

          {chapter.sourceNote && (
            <div className="mt-4 p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{chapter.sourceNote}</span>
            </div>
          )}
        </header>

        {/* 1. Objectifs & 2. Introduction */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-electric-500" />
            1. Objectifs pédagogiques & 2. Introduction
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{chapter.introduction}</p>
          <ul className="space-y-2 pt-2">
            {chapter.objectives.map((obj, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2.5 text-slate-700 dark:text-slate-200">
                <span className="font-mono text-xs text-electric-500 mt-0.5">0{idx + 1}.</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. Concepts fondamentaux & 4. Définitions */}
        <section className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">3. Concepts fondamentaux & 4. Définitions clés</h2>
          <div className="flex flex-wrap gap-2">
            {chapter.fundamentalConcepts.map((c, i) => (
              <span
                key={i}
                className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-obsidian-850 border border-slate-200 dark:border-slate-800"
              >
                {c}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {chapter.definitions.map((def, i) => (
              <div key={i} className="p-4 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-electric-600 dark:text-electric-400">{def.term}</h3>
                  {def.englishTerm && (
                    <span className="text-[11px] font-mono text-slate-500">({def.englishTerm})</span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {def.definition}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Explications détaillées (Méthodologie en 7 étapes) */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold px-1">5. Explications approfondies (Méthodologie en 7 étapes)</h2>
          {chapter.detailedModules.map((mod, idx) => (
            <div key={idx} className="surface-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-electric-600 dark:text-electric-400">{mod.title}</h3>
                {mod.isSupplementary && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigoAccent-500/15 text-indigoAccent-400">
                    Complément pédagogique
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-mono text-slate-500 mb-1">1. QU’EST-CE QUE C’EST ?</div>
                  <p className="text-slate-700 dark:text-slate-300">{mod.whatIsIt}</p>
                </div>
                <div className="p-3.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-mono text-slate-500 mb-1">2. POURQUOI EN A-T-ON BESOIN ?</div>
                  <p className="text-slate-700 dark:text-slate-300">{mod.whyNeeded}</p>
                </div>
                <div className="p-3.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 md:col-span-2">
                  <div className="text-xs font-mono text-slate-500 mb-1">3. COMMENT ÇA FONCTIONNE ?</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{mod.howItWorks}</p>
                </div>
                <div className="p-3.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-mono text-slate-500 mb-1">4. EXEMPLE SIMPLE</div>
                  <p className="text-slate-700 dark:text-slate-300">{mod.simpleExample}</p>
                </div>
                <div className="p-3.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-mono text-slate-500 mb-1">6. APPLICATION PRATIQUE</div>
                  <p className="text-slate-700 dark:text-slate-300">{mod.practicalApplication}</p>
                </div>
              </div>
              <div className="p-4 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-mono text-slate-500 mb-1">5. EXPLICATION MATHÉMATIQUE</div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{mod.mathExplanation}</p>
                {mod.mathLatex && <MathFormula latex={mod.mathLatex} block />}
              </div>
              <div className="p-3.5 rounded bg-electric-500/10 border border-electric-500/30 text-sm flex items-start gap-2.5">
                <GraduationCap className="w-4 h-4 text-electric-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-electric-600 dark:text-electric-400">7. À retenir pour l’examen : </span>
                  <span className="text-slate-700 dark:text-slate-200">{mod.examTakeaway}</span>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* 6. Fondements mathématiques & 7. Exemples pas à pas */}
        <section className="surface-card p-6 space-y-5">
          <h2 className="text-lg font-semibold">6. Formules clés & 7. Exemples résolus du cours</h2>
          <div className="space-y-3">
            {chapter.mathFoundations.map((f, i) => (
              <div key={i}>
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">{f.label}</div>
                <MathFormula latex={f.latex} block />
                <p className="text-xs text-slate-500 dark:text-slate-400">{f.explanation}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            {chapter.workedExamples.map((ex, i) => (
              <div key={i} className="p-4 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{ex.title}</h3>
                  <span className="text-[11px] font-mono text-slate-500">{ex.slideRef}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{ex.statement}</p>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300">
                  {ex.steps.map((st, sIdx) => (
                    <li key={sIdx}>{st}</li>
                  ))}
                </ol>
                <div className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 pt-1">
                  Résultat : {ex.result}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Démonstration interactive */}
        <section className="surface-card p-5 flex flex-wrap items-center justify-between gap-4 border-electric-500/30 bg-electric-500/5">
          <div className="flex items-start gap-3">
            <FlaskConical className="w-5 h-5 text-electric-500 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold">8. Démonstration interactive associée</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">{chapter.labDemoPrompt}</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('lab', chapter.id, chapter.labAlgorithmId)}
            className="px-4 py-2 rounded-md bg-electric-600 hover:bg-electric-500 text-white text-xs font-medium shrink-0"
          >
            Ouvrir dans le Laboratoire
          </button>
        </section>

        {/* 9. Erreurs courantes & 10. Notes d'examen */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-card p-5 space-y-2.5">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-rose-500">
              <AlertTriangle className="w-4 h-4" />
              9. Erreurs fréquentes à éviter
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
              {chapter.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
          <div className="surface-card p-5 space-y-2.5">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-amber-500">
              <Lightbulb className="w-4 h-4" />
              10. Points essentiels pour l’examen
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
              {chapter.examNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 11. Synthèse & 12. Exercices */}
        <section className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-semibold">11. Synthèse du chapitre & 12. Exercices d’application</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{chapter.summary}</p>
          <div className="pt-2 flex flex-wrap gap-2">
            {relatedExercises.map((ex) => (
              <button
                key={ex.id}
                onClick={() => onNavigate('exercises', chapter.id)}
                className="px-3 py-1.5 rounded-md text-xs border border-slate-300 dark:border-slate-700 hover:border-electric-500 transition-colors"
              >
                {ex.title} ({ex.points} pts)
              </button>
            ))}
          </div>
        </section>

        {/* Navigation Chapitre précédent / suivant */}
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={chapterIndex === 0}
            onClick={() => onSelectChapter(COURSE_CHAPTERS[chapterIndex - 1].id)}
            className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-700 hover:border-electric-500 disabled:opacity-40 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Chapitre précédent
          </button>
          <button
            disabled={chapterIndex === COURSE_CHAPTERS.length - 1}
            onClick={() => onSelectChapter(COURSE_CHAPTERS[chapterIndex + 1].id)}
            className="px-4 py-2 rounded-md bg-electric-600 hover:bg-electric-500 disabled:opacity-40 text-white text-xs font-medium inline-flex items-center gap-1.5"
          >
            Chapitre suivant
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </article>
    </div>
  );
};
