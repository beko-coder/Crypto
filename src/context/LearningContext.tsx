import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityEntry, ExamAttempt, FlashcardStatus, LearningState } from '../types/crypto';

const STORAGE_KEY = 'cryptofsa_learning_state_v1';

const DEFAULT_STATE: LearningState = {
  completedChapters: [],
  solvedExercises: {},
  flashcardStatus: {},
  examAttempts: [],
  activities: [],
  dailyGoalMinutes: 30,
  studyMinutesToday: 0,
  lastVisitedChapterId: 'ch1',
  theme: 'dark',
};

interface LearningContextValue {
  state: LearningState;
  toggleChapterComplete: (chapterId: string, chapterTitle: string) => void;
  setLastVisitedChapter: (chapterId: string) => void;
  recordExerciseResult: (exerciseId: string, title: string, earned: number) => void;
  setFlashcardStatus: (cardId: string, status: FlashcardStatus) => void;
  recordExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'date'>) => void;
  logActivity: (type: ActivityEntry['type'], label: string, detail?: string) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  toggleTheme: () => void;
  resetProgress: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearningState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_STATE, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Suivi réel du temps d'étude (incrément chaque minute active)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setState((prev) => ({ ...prev, studyMinutesToday: prev.studyMinutesToday + 1 }));
      }
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  const appendActivity = (
    activities: ActivityEntry[],
    type: ActivityEntry['type'],
    label: string,
    detail?: string
  ): ActivityEntry[] => {
    const entry: ActivityEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      type,
      label,
      detail,
    };
    return [entry, ...activities].slice(0, 30);
  };

  const toggleChapterComplete = (chapterId: string, chapterTitle: string) => {
    setState((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      const completedChapters = exists
        ? prev.completedChapters.filter((id) => id !== chapterId)
        : [...prev.completedChapters, chapterId];
      return {
        ...prev,
        completedChapters,
        activities: appendActivity(
          prev.activities,
          'chapter',
          exists ? `Chapitre marqué en cours : ${chapterTitle}` : `Chapitre terminé : ${chapterTitle}`
        ),
      };
    });
  };

  const setLastVisitedChapter = (chapterId: string) => {
    setState((prev) =>
      prev.lastVisitedChapterId === chapterId ? prev : { ...prev, lastVisitedChapterId: chapterId }
    );
  };

  const recordExerciseResult = (exerciseId: string, title: string, earned: number) => {
    setState((prev) => {
      const existing = prev.solvedExercises[exerciseId];
      const best = Math.max(existing?.earned ?? 0, earned);
      return {
        ...prev,
        solvedExercises: {
          ...prev.solvedExercises,
          [exerciseId]: { earned: best, attempts: (existing?.attempts ?? 0) + 1 },
        },
        activities: appendActivity(
          prev.activities,
          'exercise',
          `Exercice : ${title}`,
          earned > 0 ? `+${earned} pts` : 'Essai enregistré'
        ),
      };
    });
  };

  const setFlashcardStatus = (cardId: string, status: FlashcardStatus) => {
    setState((prev) => ({
      ...prev,
      flashcardStatus: { ...prev.flashcardStatus, [cardId]: status },
      activities: appendActivity(prev.activities, 'flashcard', `Révision flashcard (${status})`),
    }));
  };

  const recordExamAttempt = (attempt: Omit<ExamAttempt, 'id' | 'date'>) => {
    const fullAttempt: ExamAttempt = {
      ...attempt,
      id: `exam-${Date.now()}`,
      date: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      examAttempts: [fullAttempt, ...prev.examAttempts].slice(0, 20),
      activities: appendActivity(
        prev.activities,
        'exam',
        `Simulation d'examen terminée`,
        `${attempt.score}/${attempt.maxScore} (${attempt.percentage}%)`
      ),
    }));
  };

  const logActivity = (type: ActivityEntry['type'], label: string, detail?: string) => {
    setState((prev) => ({
      ...prev,
      activities: appendActivity(prev.activities, type, label, detail),
    }));
  };

  const setDailyGoalMinutes = (minutes: number) => {
    setState((prev) => ({ ...prev, dailyGoalMinutes: Math.max(10, Math.min(180, minutes)) }));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const resetProgress = () => {
    setState((prev) => ({ ...DEFAULT_STATE, theme: prev.theme }));
  };

  return (
    <LearningContext.Provider
      value={{
        state,
        toggleChapterComplete,
        setLastVisitedChapter,
        recordExerciseResult,
        setFlashcardStatus,
        recordExamAttempt,
        logActivity,
        setDailyGoalMinutes,
        toggleTheme,
        resetProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used within LearningProvider');
  return ctx;
}
