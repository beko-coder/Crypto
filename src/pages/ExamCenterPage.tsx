import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import { ExamQuestion } from '../types/crypto';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { EXAM_QUESTIONS } from '../data/examQuestions';
import { useLearning } from '../context/LearningContext';
import { MathFormula } from '../components/MathFormula';

function norm(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toUpperCase().trim();
}

function gradeQuestion(q: ExamQuestion, userAnswer: string): { earned: number; correct: boolean } {
  const ans = (userAnswer || '').trim();
  if (!ans) return { earned: 0, correct: false };
  if (q.type === 'mcq' || q.type === 'truefalse') {
    const ok = ans === q.correctAnswer;
    return { earned: ok ? q.points : 0, correct: ok };
  }
  if (q.type === 'math' || q.type === 'algorithm') {
    const accepted = q.acceptableAnswers ?? [q.correctAnswer];
    const ok = accepted.some((a) => norm(a) === norm(ans));
    return { earned: ok ? q.points : 0, correct: ok };
  }
  // Question théorique courte : notation par présence des mots-clés du cours
  const keywords = q.keywords ?? [];
  if (!keywords.length) return { earned: 0, correct: false };
  const lower = ans.toLowerCase();
  const matched = keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
  const ratio = matched / keywords.length;
  const earned = Math.round(q.points * ratio);
  return { earned, correct: ratio >= 0.6 };
}

export const ExamCenterPage: React.FC = () => {
  const { recordExamAttempt } = useLearning();
  const [phase, setPhase] = useState<'config' | 'running' | 'results'>('config');
  const [durationMin, setDurationMin] = useState(30);
  const [questionCount, setQuestionCount] = useState(15);
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(1800);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const startExam = () => {
    const pool = EXAM_QUESTIONS.filter((q) => difficultyFilter === 'all' || q.difficulty === difficultyFilter);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(questionCount, pool.length));
    setExamQuestions(shuffled);
    setAnswers({});
    setCurrentIndex(0);
    setSecondsLeft(durationMin * 60);
    setElapsedSeconds(0);
    setPhase('running');
  };

  const finishExam = () => {
    const topicScores: Record<string, { earned: number; total: number }> = {};
    let score = 0;
    let maxScore = 0;

    examQuestions.forEach((q) => {
      const g = gradeQuestion(q, answers[q.id] ?? '');
      score += g.earned;
      maxScore += q.points;
      if (!topicScores[q.chapterId]) topicScores[q.chapterId] = { earned: 0, total: 0 };
      topicScores[q.chapterId].earned += g.earned;
      topicScores[q.chapterId].total += q.points;
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    recordExamAttempt({ score, maxScore, percentage, durationSeconds: elapsedSeconds, topicScores });
    setPhase('results');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          finishExam();
          return 0;
        }
        return s - 1;
      });
      setElapsedSeconds((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, examQuestions, answers]);

  const resultsSummary = useMemo(() => {
    if (phase !== 'results') return null;
    let score = 0;
    let maxScore = 0;
    const byChapter: Record<string, { earned: number; total: number }> = {};
    const details = examQuestions.map((q) => {
      const g = gradeQuestion(q, answers[q.id] ?? '');
      score += g.earned;
      maxScore += q.points;
      if (!byChapter[q.chapterId]) byChapter[q.chapterId] = { earned: 0, total: 0 };
      byChapter[q.chapterId].earned += g.earned;
      byChapter[q.chapterId].total += q.points;
      return { q, userAnswer: answers[q.id] ?? '', ...g };
    });
    const weakChapters = Object.entries(byChapter)
      .filter(([, v]) => v.total > 0 && v.earned / v.total < 0.65)
      .map(([chId, v]) => ({
        chapter: COURSE_CHAPTERS.find((c) => c.id === chId),
        pct: Math.round((v.earned / v.total) * 100),
      }));
    return { score, maxScore, pct: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0, details, weakChapters };
  }, [phase, examQuestions, answers]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'config') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Centre de Préparation aux Examens</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Simulateur chronométré généré exclusivement à partir des {EXAM_QUESTIONS.length} questions issues du cours du Pr. A. Farchane (QCM, Vrai/Faux, Calculs, Algorithmes, Théorie).
          </p>
        </div>

        <div className="surface-card p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500">Durée de l’épreuve</label>
              <select value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className="mt-1.5 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-sm">
                <option value={15}>15 minutes (Contrôle rapide)</option>
                <option value={30}>30 minutes (Standard)</option>
                <option value={60}>60 minutes (Examen complet)</option>
                <option value={90}>90 minutes (Session finale)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Nombre de questions</label>
              <select value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className="mt-1.5 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-sm">
                <option value={10}>10 questions</option>
                <option value={15}>15 questions</option>
                <option value={25}>25 questions</option>
                <option value={EXAM_QUESTIONS.length}>Complet ({EXAM_QUESTIONS.length} questions)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Difficulté</label>
              <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className="mt-1.5 w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-sm">
                <option value="all">Mixte (Examen réaliste)</option>
                <option value="Débutant">Débutant</option>
                <option value="Intermédiaire">Intermédiaire</option>
                <option value="Avancé">Avancé</option>
              </select>
            </div>
          </div>

          <button
            onClick={startExam}
            className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-electric-600 hover:bg-electric-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            Démarrer la simulation d’examen
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'running' && examQuestions[currentIndex]) {
    const q = examQuestions[currentIndex];
    const ch = COURSE_CHAPTERS.find((c) => c.id === q.chapterId);

    return (
      <div className="space-y-6">
        <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-semibold">
            Question {currentIndex + 1} / {examQuestions.length}
            <span className="ml-2 text-xs font-mono text-slate-500">
              (Ch. {ch?.number} · {q.points} pt{q.points > 1 ? 's' : ''})
            </span>
          </div>
          <div className={`flex items-center gap-2 font-mono text-sm font-bold ${secondsLeft < 120 ? 'text-rose-500' : 'text-electric-500'}`}>
            <Clock className="w-4 h-4" />
            {formatTimer(secondsLeft)}
          </div>
          <button onClick={finishExam} className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium">
            Terminer & Corriger
          </button>
        </div>

        {/* Grille de navigation des questions */}
        <div className="flex flex-wrap gap-1.5">
          {examQuestions.map((item, idx) => {
            const answered = Boolean(answers[item.id]?.trim());
            return (
              <button
                key={item.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-md font-mono text-xs border transition-colors ${
                  idx === currentIndex
                    ? 'border-electric-500 bg-electric-600 text-white font-bold'
                    : answered
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-slate-300 dark:border-slate-800 text-slate-500'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className="px-2 py-0.5 rounded bg-indigoAccent-500/10 text-indigoAccent-400 uppercase">{q.type}</span>
            <span>{q.difficulty}</span>
          </div>
          <h2 className="text-base sm:text-lg font-medium leading-relaxed">{q.question}</h2>
          {q.latex && <MathFormula latex={q.latex} block />}

          {q.options ? (
            <div className="space-y-2.5">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                  className={`w-full text-left px-4 py-3 rounded-md border text-sm transition-colors ${
                    answers[q.id] === opt
                      ? 'border-electric-500 bg-electric-500/15 text-electric-400 font-medium'
                      : 'border-slate-200 dark:border-slate-800 hover:border-electric-500/50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : q.type === 'theory' ? (
            <textarea
              rows={4}
              value={answers[q.id] ?? ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              placeholder="Rédigez votre réponse claire et structurée..."
              className="w-full p-3 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 text-sm"
            />
          ) : (
            <input
              type="text"
              value={answers[q.id] ?? ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              placeholder="Saisissez le résultat numérique ou textuel..."
              className="w-full max-w-md px-3.5 py-2.5 rounded-md bg-slate-50 dark:bg-obsidian-950 border border-slate-300 dark:border-slate-700 font-mono text-sm"
            />
          )}

          <div className="flex justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
              className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs disabled:opacity-40"
            >
              Précédente
            </button>
            <button
              disabled={currentIndex === examQuestions.length - 1}
              onClick={() => setCurrentIndex((i) => i + 1)}
              className="px-4 py-2 rounded-md bg-electric-600 text-white text-xs disabled:opacity-40"
            >
              Suivante
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Résultats de la simulation</h1>
          <p className="text-sm text-slate-500 mt-1">Durée réelle : {formatTimer(elapsedSeconds)}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold font-mono text-electric-500">
            {resultsSummary?.score} / {resultsSummary?.maxScore} ({resultsSummary?.pct}%)
          </div>
          <button
            onClick={() => setPhase('config')}
            className="mt-2 px-4 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs inline-flex items-center gap-1.5 hover:border-electric-500"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Nouvelle simulation
          </button>
        </div>
      </div>

      {resultsSummary && resultsSummary.weakChapters.length > 0 && (
        <div className="surface-card p-5 border-amber-500/30 bg-amber-500/5 space-y-2">
          <div className="text-sm font-semibold text-amber-500 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Notions à retravailler en priorité
          </div>
          <div className="flex flex-wrap gap-2">
            {resultsSummary.weakChapters.map((w, i) => (
              <span key={i} className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 text-xs font-mono">
                Ch. {w.chapter?.number} — {w.chapter?.shortTitle} ({w.pct}%)
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {resultsSummary?.details.map((d, idx) => (
          <div key={d.q.id} className="surface-card p-5 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Q{idx + 1}. {d.q.question}</span>
              <span className={`font-mono text-xs inline-flex items-center gap-1 ${d.correct ? 'text-emerald-500' : 'text-rose-400'}`}>
                {d.correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {d.earned}/{d.q.points} pt(s)
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Votre réponse : <span className="text-slate-200">{d.userAnswer || '(Vide)'}</span> · Réponse attendue : <span className="text-emerald-400">{d.q.correctAnswer}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{d.q.explanation} ({d.q.slideRef})</p>
          </div>
        ))}
      </div>
    </div>
  );
};
