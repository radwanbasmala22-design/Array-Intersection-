import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type ViewKey =
  | 'explorer'
  | 'benchmarks'
  | 'analysis'
  | 'conclusion'
  | 'slides'
  | 'deliverables';

interface HeaderProps {
  activeView: ViewKey;
  onSelectView: (view: ViewKey) => void;
  onRunBenchmarkAction: () => void;
}

const NAV_ITEMS: { key: ViewKey; label: string }[] = [
  { key: 'explorer', label: 'Explorer' },
  { key: 'benchmarks', label: 'Benchmarks' },
  { key: 'analysis', label: 'Analysis' },
  { key: 'conclusion', label: 'Conclusion' },
  { key: 'slides', label: 'Slides' },
  { key: 'deliverables', label: 'Deliverables' },
];

export function Header({ activeView, onSelectView, onRunBenchmarkAction }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1020]/95 backdrop-blur-sm border-b border-[#E2E6EC] dark:border-[#1E293B] transition-colors">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('explorer')}
          className="text-lg font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC] hover:text-[#8C1D24] dark:hover:text-[#FB7185] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C1D24]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Array Intersection
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectView(item.key)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C1D24] ${
                  active
                    ? 'text-[#8C1D24] dark:text-[#FB7185]'
                    : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#8C1D24] dark:bg-[#FB7185]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRunBenchmarkAction();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#8C1D24] hover:bg-[#70161C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D24]"
          >
            Run Benchmark
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#111827] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E2E6EC] dark:border-[#1E293B] bg-white dark:bg-[#0B1020] px-5 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onSelectView(item.key);
                  setMobileOpen(false);
                }}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-[#8C1D24] dark:text-[#FB7185] bg-[#8C1D24]/5 dark:bg-[#FB7185]/10'
                    : 'text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRunBenchmarkAction();
            }}
            className="mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#8C1D24] hover:bg-[#70161C] rounded-lg transition-colors cursor-pointer"
          >
            Run Benchmark
          </button>
        </nav>
      )}
    </header>
  );
}
