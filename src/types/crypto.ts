export type PageId =
  | 'home'
  | 'course'
  | 'lab'
  | 'visuals'
  | 'math'
  | 'exercises'
  | 'exam'
  | 'flashcards'
  | 'progress';

export type Difficulty = 'Débutant' | 'Intermédiaire' | 'Avancé';

export interface ConceptDefinition {
  term: string;
  englishTerm?: string;
  definition: string;
  isSupplementary?: boolean;
}

export interface PedagogicalModule {
  title: string;
  whatIsIt: string;
  whyNeeded: string;
  howItWorks: string;
  simpleExample: string;
  mathExplanation: string;
  mathLatex?: string;
  practicalApplication: string;
  examTakeaway: string;
  isSupplementary?: boolean;
}

export interface CourseFormula {
  label: string;
  latex: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  slideRef: string;
  statement: string;
  steps: string[];
  result: string;
}

export interface ChapterData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  slideRange: string;
  durationMinutes: number;
  difficulty: Difficulty;
  objectives: string[];
  introduction: string;
  fundamentalConcepts: string[];
  definitions: ConceptDefinition[];
  detailedModules: PedagogicalModule[];
  mathFoundations: CourseFormula[];
  workedExamples: WorkedExample[];
  labAlgorithmId: string;
  labDemoPrompt: string;
  commonMistakes: string[];
  examNotes: string[];
  summary: string;
  relatedExerciseIds: string[];
  sourceNote?: string;
}

export type ExerciseCategory =
  | 'Compréhension'
  | 'Définitions'
  | 'Calculs mathématiques'
  | 'Exécution d’algorithmes'
  | 'Résolution de problèmes'
  | 'Questions d’examen';

export interface ExerciseItem {
  id: string;
  chapterId: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  points: number;
  title: string;
  statement: string;
  latex?: string;
  inputType: 'text' | 'number' | 'choice';
  choices?: string[];
  expectedAnswers: string[];
  placeholder?: string;
  hint: string;
  solutionSteps: string[];
  explanation: string;
  slideRef: string;
}

export type ExamQuestionType = 'mcq' | 'truefalse' | 'math' | 'algorithm' | 'theory';

export interface ExamQuestion {
  id: string;
  chapterId: string;
  type: ExamQuestionType;
  difficulty: Difficulty;
  points: number;
  question: string;
  latex?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  keywords?: string[];
  explanation: string;
  slideRef: string;
}

export type FlashcardStatus = 'new' | 'difficult' | 'review' | 'understood';

export interface FlashcardItem {
  id: string;
  chapterId: string;
  category: 'Définition' | 'Formule' | 'Propriété' | 'Comparaison' | 'Piège d’examen';
  front: string;
  frontLatex?: string;
  back: string;
  backLatex?: string;
  slideRef: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  type: 'chapter' | 'exercise' | 'exam' | 'lab' | 'flashcard';
  label: string;
  detail?: string;
}

export interface ExamAttempt {
  id: string;
  date: string;
  score: number;
  maxScore: number;
  percentage: number;
  durationSeconds: number;
  topicScores: Record<string, { earned: number; total: number }>;
}

export interface LearningState {
  completedChapters: string[];
  solvedExercises: Record<string, { earned: number; attempts: number }>;
  flashcardStatus: Record<string, FlashcardStatus>;
  examAttempts: ExamAttempt[];
  activities: ActivityEntry[];
  dailyGoalMinutes: number;
  studyMinutesToday: number;
  lastVisitedChapterId: string;
  theme: 'dark' | 'light';
}
