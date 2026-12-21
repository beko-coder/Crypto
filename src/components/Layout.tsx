import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Calculator,
  CheckSquare,
  ChevronRight,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { PageId } from '../types/crypto';
import { COURSE_CHAPTERS } from '../data/courseIndex';
import { EXERCISES_DATA } from '../data/exercisesData';
import { useLearning } from '../context/LearningContext';

interface LayoutProps {
  activePage: PageId;
  activeChapterId: string;
  onNavigate: (page: PageId, chapterId?: string, labId?: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'course', label: 'Cours complet', icon: BookOpen },
  { id: 'lab', label: 'Laboratoire Crypto', icon: FlaskConical },
  { id: 'visuals', label: 'Explorateur Visuel', icon: Cpu },
  { id: 'math', label: 'Maths & Arithmétique', icon: Calculator },
  { id: 'exercises', label: 'Exercices guidés', icon: CheckSquare },
  { id: 'exam', label: 'Centre d’Examen', icon: GraduationCap },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'progress', label: 'Progression', icon: Activity },
];

export const Layout: React.FC<LayoutProps> = ({ activePage, activeChapterId, onNavigate, children }) => {
  const { state, toggleTheme } = useLearning();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ type: string; title: string; subtitle: string; action: () => void }> = [];

    for (const ch of COURSE_CHAPTERS) {
      if (
        ch.title.toLowerCase().includes(q) ||
        ch.introduction.toLowerCase().includes(q) ||
        ch.fundamentalConcepts.some((c) => c.toLowerCase().includes(q))
      ) {
        results.push({
          type: 'Chapitre',
          title: `Ch. ${ch.number} — ${ch.shortTitle}`,
          subtitle: ch.slideRange,
          action: () => onNavigate('course', ch.id),
        });
      }
      for (const def of ch.definitions) {
        if (def.term.toLowerCase().includes(q) || def.definition.toLowerCase().includes(q)) {
          results.push({
            type: 'Définition',
            title: def.term,
            subtitle: `Chapitre ${ch.number} — ${ch.shortTitle}`,
            action: () => onNavigate('course', ch.id),
          });
        }
      }
    }

    for (const ex of EXERCISES_DATA) {
      if (ex.title.toLowerCase().includes(q) || ex.statement.toLowerCase().includes(q)) {
        results.push({
          type: 'Exercice',
          title: ex.title,
          subtitle: `${ex.category} · ${ex.difficulty}`,
          action: () => onNavigate('exercises', ex.chapterId),
        });
      }
    }

    return results.slice(0, 12);
  }, [query, onNavigate]);

  const activeNav = NAV_ITEMS.find((n) => n.id === activePage);
  const currentChapter = COURSE_CHAPTERS.find((c) => c.id === activeChapterId);
  const completionPct = Math.round((state.completedChapters.length / COURSE_CHAPTERS.length) * 100);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-obsidian-900 z-30">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800/80">
          <div className="w-9 h-9 rounded-md bg-electric-600/15 border border-electric-500/40 flex items-center justify-center text-electric-500">
            <Shield className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold tracking-tight text-sm">CryptoFSA</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">FSA-Beni Mellal · 2026/27</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-electric-600/15 text-electric-600 dark:text-electric-400 border border-electric-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-obsidian-800 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500 dark:text-slate-400">Avancement du cours</span>
            <span className="font-mono font-semibold text-electric-500">{completionPct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden">
            <div
              className="h-full bg-electric-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {state.completedChapters.length}/{COURSE_CHAPTERS.length} chapitres validés
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-obsidian-900 h-full flex flex-col border-r border-slate-800 z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-electric-500" />
                <span className="font-semibold text-sm">CryptoFSA</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-obsidian-800"
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                      active
                        ? 'bg-electric-600/15 text-electric-500 border border-electric-500/30'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 glass-panel border-x-0 border-t-0 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-slate-100 dark:hover:bg-obsidian-800"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Fil d'Ariane */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              <button onClick={() => onNavigate('home')} className="hover:text-electric-500 transition-colors">
                Accueil
              </button>
              {activePage !== 'home' && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-slate-900 dark:text-slate-100 font-medium truncate">
                    {activeNav?.label}
                  </span>
                </>
              )}
              {activePage === 'course' && currentChapter && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                  <span className="hidden sm:inline text-electric-600 dark:text-electric-400 truncate">
                    Ch. {currentChapter.number} : {currentChapter.shortTitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-100/70 dark:bg-obsidian-850 text-xs text-slate-600 dark:text-slate-300 hover:border-electric-500/60 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rechercher dans le cours...</span>
              <kbd className="hidden md:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-obsidian-800 border border-slate-300 dark:border-slate-700">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-md border border-slate-200 dark:border-slate-700/80 hover:border-electric-500/60 transition-colors"
              aria-label="Basculer thème clair/sombre"
              title="Basculer le thème"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Modal de recherche globale */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setSearchOpen(false)} />
          <div className="relative w-full max-w-xl surface-card shadow-2xl overflow-hidden z-10">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un chapitre, théorème, algorithme (ex. Playfair, LFSR, Bézout, SHA-1, OpenSSL)..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <button onClick={() => setSearchOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {!query.trim() ? (
                <div className="p-5 text-xs text-slate-500 dark:text-slate-400">
                  Tapez un mot-clé du cours du Pr. A. Farchane : <span className="font-mono text-electric-500">Euclide</span>,{' '}
                  <span className="font-mono text-electric-500">Playfair</span>,{' '}
                  <span className="font-mono text-electric-500">MixColumns</span>,{' '}
                  <span className="font-mono text-electric-500">ElGamal</span>,{' '}
                  <span className="font-mono text-electric-500">OCSP</span>.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">Aucun résultat trouvé pour « {query} ».</div>
              ) : (
                searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      res.action();
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-obsidian-850 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="text-sm font-medium">{res.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{res.subtitle}</div>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-electric-500/10 text-electric-500 border border-electric-500/20">
                      {res.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
