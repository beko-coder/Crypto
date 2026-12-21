import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageId } from './types/crypto';
import { LearningProvider } from './context/LearningContext';
import { Layout } from './components/Layout';
import { HomeDashboard } from './pages/HomeDashboard';
import { CoursePage } from './pages/CoursePage';
import { CryptoLabPage } from './pages/CryptoLabPage';
import { VisualExplorerPage } from './pages/VisualExplorerPage';
import { MathSectionPage } from './pages/MathSectionPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { ExamCenterPage } from './pages/ExamCenterPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { ProgressAnalyticsPage } from './pages/ProgressAnalyticsPage';

const AppShell: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [activeChapterId, setActiveChapterId] = useState<string>('ch1');
  const [activeLabTool, setActiveLabTool] = useState<string>('caesar');
  const [exerciseChapter, setExerciseChapter] = useState<string>('all');

  const handleNavigate = useCallback((page: PageId, chapterId?: string, labId?: string) => {
    setActivePage(page);
    if (chapterId) {
      if (page === 'course') setActiveChapterId(chapterId);
      if (page === 'exercises') setExerciseChapter(chapterId);
    }
    if (labId) setActiveLabTool(labId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <Layout activePage={activePage} activeChapterId={activeChapterId} onNavigate={handleNavigate}>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activePage}-${activePage === 'course' ? activeChapterId : ''}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {activePage === 'home' && <HomeDashboard onNavigate={handleNavigate} />}
          {activePage === 'course' && (
            <CoursePage
              activeChapterId={activeChapterId}
              onSelectChapter={setActiveChapterId}
              onNavigate={handleNavigate}
            />
          )}
          {activePage === 'lab' && <CryptoLabPage initialTool={activeLabTool} />}
          {activePage === 'visuals' && <VisualExplorerPage />}
          {activePage === 'math' && <MathSectionPage />}
          {activePage === 'exercises' && <ExercisesPage initialChapterId={exerciseChapter} />}
          {activePage === 'exam' && <ExamCenterPage />}
          {activePage === 'flashcards' && <FlashcardsPage />}
          {activePage === 'progress' && <ProgressAnalyticsPage />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
};

export const App: React.FC = () => (
  <LearningProvider>
    <AppShell />
  </LearningProvider>
);

export default App;
