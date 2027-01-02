import React, { useEffect, useState } from 'react';
import { AppView } from './types';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { KanaDojo } from './components/KanaDojo';
import { LearningPath } from './components/LearningPath';
import { VocabExplorer } from './components/VocabExplorer';
import { GrammarBank } from './components/GrammarBank';
import { ConjugationDojo } from './components/ConjugationDojo';
import { MistakeBank } from './components/MistakeBank';
import { JLPTCenter } from './components/JLPTCenter';
import { AdminConsole } from './components/AdminConsole';

const VALID_VIEWS: AppView[] = [
  'dashboard',
  'kana',
  'path',
  'vocab',
  'grammar',
  'conjugation',
  'mistakes',
  'jlpt',
  'admin',
];

const AppContent: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(() => {
    const st = window.history.state as { view?: AppView } | null;
    return st?.view && VALID_VIEWS.includes(st.view) ? st.view : 'dashboard';
  });

  // Seed initial history entry & listen to browser Back/Forward buttons
  useEffect(() => {
    if (!window.history.state?.view) {
      window.history.replaceState({ view: activeView }, '');
    }

    const handlePopState = (e: PopStateEvent) => {
      const st = e.state as { view?: AppView } | null;
      if (st?.view && VALID_VIEWS.includes(st.view)) {
        setActiveView(st.view);
      } else {
        setActiveView('dashboard');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNavigate = (view: AppView) => {
    if (view === activeView && !window.history.state?.chapterId) return;
    window.history.pushState({ view }, '');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip washi-grid flex flex-col">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        <div key={activeView} className="animate-tab-in">
          {activeView === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
          {activeView === 'kana' && <KanaDojo />}
          {activeView === 'path' && <LearningPath />}
          {activeView === 'vocab' && <VocabExplorer />}
          {activeView === 'grammar' && <GrammarBank />}
          {activeView === 'conjugation' && <ConjugationDojo />}
          {activeView === 'mistakes' && <MistakeBank />}
          {activeView === 'jlpt' && <JLPTCenter />}
          {activeView === 'admin' && <AdminConsole />}
        </div>
      </main>
      <footer className="border-t border-washi-200 dark:border-ink-700 py-4 px-4 text-center text-xs opacity-65">
        ことば道場（言葉道場）· 50音直上 JLPT N4 廣東話版 · 零成本 Web Speech 日文發音 · Firebase 雲端同步＋訪客模式
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
