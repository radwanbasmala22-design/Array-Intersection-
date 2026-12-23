import { Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  BenchmarkProfile,
  BenchmarkSuiteResult,
  runBenchmarkSuite,
} from './algorithms/intersection';
import { AnalysisView } from './components/AnalysisView';
import { BenchmarksView } from './components/BenchmarksView';
import { ConclusionView } from './components/ConclusionView';
import { DeliverablesView } from './components/DeliverablesView';
import { ExplorerView } from './components/ExplorerView';
import { Header, ViewKey } from './components/Header';
import { PresentationView } from './components/PresentationView';

export default function App() {
  const [activeView, setActiveView] = useState<ViewKey>('explorer');
  const [suite, setSuite] = useState<BenchmarkSuiteResult | null>(null);
  const [running, setRunning] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  const executeSuite = useCallback((profile: BenchmarkProfile = 'ordinary', runCount = 5, seed = 42) => {
    setRunning(true);
    window.setTimeout(() => {
      try {
        const result = runBenchmarkSuite(profile, runCount, seed);
        setSuite(result);
      } finally {
        setRunning(false);
      }
    }, 30);
  }, []);

  const handleRunBenchmarkAction = useCallback(() => {
    setActiveView('benchmarks');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    executeSuite(suite?.profile ?? 'ordinary', 5, 42);
  }, [executeSuite, suite?.profile]);

  const handleSelectView = useCallback((view: ViewKey) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] dark:bg-[#0B1020] text-[#111827] dark:text-[#F1F5F9] transition-colors">
      <Header
        activeView={activeView}
        onSelectView={handleSelectView}
        onRunBenchmarkAction={handleRunBenchmarkAction}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 md:px-8 py-10">
        {activeView === 'explorer' && <ExplorerView />}
        {activeView === 'benchmarks' && (
          <BenchmarksView suite={suite} running={running} onRunSuite={executeSuite} />
        )}
        {activeView === 'analysis' && <AnalysisView />}
        {activeView === 'conclusion' && (
          <ConclusionView suite={suite} onNavigate={handleSelectView} />
        )}
        {activeView === 'slides' && <PresentationView />}
        {activeView === 'deliverables' && <DeliverablesView />}
      </main>

      <footer className="border-t border-[#E2E6EC] dark:border-[#1E293B] bg-white dark:bg-[#0B1020] no-print transition-colors">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6B7280] dark:text-[#94A3B8]">
          <p>
            Egyptian Chinese University · Faculty of Computers &amp; Information Systems · Theory of
            Algorithms (Dr. Ahmed Sleem)
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="inline-flex items-center gap-1.5 hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('slides')}
              className="hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Presentation Deck
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('deliverables')}
              className="hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Streamlit &amp; C++ Files
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              Print
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
