import { CheckCircle2, ChevronDown, ChevronRight, Download, Play } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BENCHMARK_PROFILES,
  BenchmarkProfile,
  BenchmarkSuiteResult,
  YOUSSEF_CPP_RESULTS,
  benchmarkToCsv,
  formatMs,
  runCorrectnessSuite,
} from '../algorithms/intersection';

interface BenchmarksViewProps {
  suite: BenchmarkSuiteResult | null;
  running: boolean;
  onRunSuite: (profile: BenchmarkProfile, runCount: number, seed: number) => void;
}

function downloadTextFile(filename: string, content: string, mime = 'text/csv') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function BenchmarksView({ suite, running, onRunSuite }: BenchmarksViewProps) {
  const [selectedProfile, setSelectedProfile] = useState<BenchmarkProfile>(
    suite?.profile ?? 'ordinary'
  );
  const [runCount, setRunCount] = useState(5);
  const [seed, setSeed] = useState(42);
  const [expandedSizeIdx, setExpandedSizeIdx] = useState<number | null>(null);
  const [showAllTests, setShowAllTests] = useState(false);

  const testOutcomes = useMemo(() => runCorrectnessSuite(), []);
  const passedCount = testOutcomes.filter((t) => t.passed).length;

  const avgChartData = useMemo(() => {
    if (!suite) return [];
    return suite.rows.map((r) => ({
      name: r.config.label,
      'Sort + 2P': Number(r.sortAvgMs.toFixed(4)),
      'Hash Set (Smaller)': Number(r.hashAvgMs.toFixed(4)),
      'Hash Set (Always A)': Number(r.hashAlwaysAAvgMs.toFixed(4)),
    }));
  }, [suite]);

  const phaseChartData = useMemo(() => {
    if (!suite) return [];
    const last = suite.rows[suite.rows.length - 1];
    if (!last) return [];
    return [
      {
        design: 'Sort + 2P',
        Preprocessing: Number(last.sortPrepAvgMs.toFixed(4)),
        'Scan / Probe': Number(last.sortScanAvgMs.toFixed(4)),
      },
      {
        design: 'Hash Set (Smaller)',
        Preprocessing: Number(last.hashPrepAvgMs.toFixed(4)),
        'Scan / Probe': Number(last.hashScanAvgMs.toFixed(4)),
      },
      {
        design: 'Hash Set (Always A)',
        Preprocessing: Number(last.hashAlwaysAPrepAvgMs.toFixed(4)),
        'Scan / Probe': Number(last.hashAlwaysAScanAvgMs.toFixed(4)),
      },
    ];
  }, [suite]);

  const perRunChartData = useMemo(() => {
    if (!suite) return [];
    const last = suite.rows[suite.rows.length - 1];
    if (!last) return [];
    return last.runs.map((r) => ({
      run: `Run ${r.run}`,
      'Sort + 2P': Number(r.sortTotalMs.toFixed(4)),
      'Hash Set (Smaller)': Number(r.hashTotalMs.toFixed(4)),
    }));
  }, [suite]);

  const cppChartData = YOUSSEF_CPP_RESULTS.map((r) => ({
    name: `n = ${r.label}`,
    'Sort + 2P (C++)': r.sortMs,
    'Hash Set (C++)': r.hashMs,
  }));

  const largestLabel = suite?.rows[suite.rows.length - 1]?.config.label ?? '';

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2E6EC]">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium text-[#6B7280] tracking-wide">
            Testing &amp; Performance · Identical Inputs · 3 Sizes · 5 Runs
          </p>
          <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#111827] leading-[1.1]">
            Fair Benchmark Lab
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4B5563]">
            Data generation and verification run strictly outside timing blocks. Compare average,
            preprocessing vs scan phases, and individual run variance alongside the repository’s
            measured C++17 results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {suite && (
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `array_intersection_${suite.profile}.csv`,
                  benchmarkToCsv(suite),
                  'text/csv'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#111827] bg-white dark:bg-[#111827] hover:bg-[#F3F4F6] border border-[#D8DDE6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            type="button"
            disabled={running}
            onClick={() => onRunSuite(selectedProfile, runCount, seed)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#8C1D24] hover:bg-[#70161C] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'Running Suite…' : 'Execute Benchmark'}</span>
          </button>
        </div>
      </section>

      {/* Controls Strip */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6 space-y-2">
            <span className="text-xs font-medium text-[#374151] block">Dataset Profile</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(BENCHMARK_PROFILES) as BenchmarkProfile[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedProfile(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedProfile === key
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : 'bg-[#F8F9FB] text-[#374151] border-[#E2E6EC] hover:border-[#CBD5E1]'
                  }`}
                >
                  {BENCHMARK_PROFILES[key].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#6B7280]">{BENCHMARK_PROFILES[selectedProfile].description}</p>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label htmlFor="bench-runs" className="text-xs font-medium text-[#374151] block">
              Runs per size (minimum 5 recommended)
            </label>
            <select
              id="bench-runs"
              value={runCount}
              onChange={(e) => setRunCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono bg-[#F8F9FB] border border-[#D8DDE6] rounded-lg text-[#111827]"
            >
              <option value={5}>5 runs (standard)</option>
              <option value={7}>7 runs</option>
              <option value={10}>10 runs</option>
            </select>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label htmlFor="bench-seed" className="text-xs font-medium text-[#374151] block">
              PRNG Seed
            </label>
            <input
              id="bench-seed"
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value) || 42)}
              className="w-full px-3 py-2 text-sm font-mono bg-[#F8F9FB] border border-[#D8DDE6] rounded-lg text-[#111827] tabular-nums"
            />
          </div>
        </div>

        {suite && (
          <div className="pt-4 border-t border-[#E2E6EC] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4B5563]">
            <span>
              Runtime: <strong className="font-medium text-[#111827]">{suite.environment}</strong>
            </span>
            <span>
              Profile: <strong className="font-medium text-[#111827]">{suite.profileLabel}</strong>
            </span>
            <span>
              Seed: <strong className="font-mono font-medium text-[#111827]">{suite.seed}</strong>
            </span>
            <span>
              Recorded: <strong className="font-mono font-medium text-[#111827]">{suite.executedAt}</strong>
            </span>
          </div>
        )}
      </section>

      {/* Live Browser Results Table & Charts */}
      {!suite ? (
        <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-12 text-center space-y-4">
          <h2 className="text-lg font-semibold text-[#111827]">No live benchmark run yet</h2>
          <p className="text-sm text-[#6B7280] max-w-md mx-auto">
            Click Execute Benchmark above to time both algorithms live in your browser across 3
            sizes and {runCount} identical runs per size.
          </p>
        </section>
      ) : (
        <>
          {/* Summary Table */}
          <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#111827]">
                  Measured Browser Averages ({suite.runCount} runs per size)
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Click any row to inspect all {suite.runCount} individual runs, min/max spread, and
                  phase timings
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {suite.rows.every((r) => r.verifiedMatch)
                    ? 'All outputs verified identical'
                    : 'Mismatch detected'}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FB] text-xs text-[#4B5563] border-b border-[#E2E6EC]">
                    <th className="text-left font-medium px-6 py-3">Size (n × m)</th>
                    <th className="text-right font-medium px-4 py-3">Overlap</th>
                    <th className="text-right font-medium px-4 py-3 text-[#1D4ED8]">
                      Sort + 2P Avg
                    </th>
                    <th className="text-right font-medium px-4 py-3 text-[#0F766E]">
                      Hash (Smaller) Avg
                    </th>
                    <th className="text-right font-medium px-4 py-3 text-[#6B7280]">
                      Hash (Always A)
                    </th>
                    <th className="text-right font-medium px-4 py-3">Aux Elements</th>
                    <th className="text-left font-medium px-6 py-3">Faster</th>
                  </tr>
                </thead>
                <tbody>
                  {suite.rows.map((row, idx) => {
                    const expanded = expandedSizeIdx === idx;
                    return (
                      <Fragment key={row.config.label}>
                        <tr
                          onClick={() => setExpandedSizeIdx(expanded ? null : idx)}
                          className="border-b border-[#E2E6EC] hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                        >
                          <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#111827] whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              {expanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-[#6B7280]" />
                              )}
                              {row.config.label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-xs text-[#4B5563] tabular-nums">
                            {row.overlapCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                            {formatMs(row.sortAvgMs)}
                            <span className="block text-[10px] font-normal text-[#6B7280]">
                              ±{formatMs(row.sortStdMs)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                            {formatMs(row.hashAvgMs)}
                            <span className="block text-[10px] font-normal text-[#6B7280]">
                              ±{formatMs(row.hashStdMs)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-xs text-[#6B7280] tabular-nums">
                            {formatMs(row.hashAlwaysAAvgMs)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-[11px] text-[#4B5563] tabular-nums whitespace-nowrap">
                            {row.sortPeakAux.toLocaleString()} vs {row.hashPeakAux.toLocaleString()}
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-[#111827] whitespace-nowrap">
                            {row.fasterDesign}{' '}
                            {row.fasterDesign !== 'Tie' && (
                              <span className="font-mono text-[#6B7280] tabular-nums">
                                ({row.speedupRatio.toFixed(2)}×)
                              </span>
                            )}
                          </td>
                        </tr>

                        {expanded && (
                          <tr className="bg-[#F8F9FB] border-b border-[#E2E6EC]">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                  <p className="text-xs font-semibold text-[#111827] mb-2">
                                    Individual Runs ({row.config.label})
                                  </p>
                                  <table className="w-full text-[11px] font-mono">
                                    <thead>
                                      <tr className="text-[#6B7280] border-b border-[#E2E6EC]">
                                        <th className="text-left py-1.5">Run</th>
                                        <th className="text-right py-1.5">Sort Total</th>
                                        <th className="text-right py-1.5">Sort (Prep / Scan)</th>
                                        <th className="text-right py-1.5">Hash Total</th>
                                        <th className="text-right py-1.5">Hash (Build / Probe)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {row.runs.map((r) => (
                                        <tr key={r.run} className="border-b border-[#E2E6EC]/60 tabular-nums">
                                          <td className="py-1.5 text-[#4B5563]">#{r.run}</td>
                                          <td className="py-1.5 text-right text-[#1D4ED8] font-medium">
                                            {formatMs(r.sortTotalMs)}
                                          </td>
                                          <td className="py-1.5 text-right text-[#6B7280]">
                                            {r.sortPrepMs.toFixed(3)} / {r.sortScanMs.toFixed(3)}
                                          </td>
                                          <td className="py-1.5 text-right text-[#0F766E] font-medium">
                                            {formatMs(r.hashTotalMs)}
                                          </td>
                                          <td className="py-1.5 text-right text-[#6B7280]">
                                            {r.hashPrepMs.toFixed(3)} / {r.hashScanMs.toFixed(3)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                                <div className="space-y-3 text-xs text-[#4B5563]">
                                  <p className="font-semibold text-[#111827]">Range &amp; Phase Split</p>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-lg p-3">
                                      <p className="text-[#1D4ED8] font-semibold">Sort + Two Pointers</p>
                                      <p className="mt-1 font-mono text-[11px] tabular-nums">
                                        Min: {formatMs(row.sortMinMs)} · Max: {formatMs(row.sortMaxMs)}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                                        Prep avg: {formatMs(row.sortPrepAvgMs)}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                                        Scan avg: {formatMs(row.sortScanAvgMs)}
                                      </p>
                                    </div>
                                    <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-lg p-3">
                                      <p className="text-[#0F766E] font-semibold">Hash Set (Smaller)</p>
                                      <p className="mt-1 font-mono text-[11px] tabular-nums">
                                        Min: {formatMs(row.hashMinMs)} · Max: {formatMs(row.hashMaxMs)}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                                        Build avg: {formatMs(row.hashPrepAvgMs)}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                                        Probe avg: {formatMs(row.hashScanAvgMs)}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Interactive Recharts Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart 1: Average Total Time */}
            <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  Average Total Time by Input Size (ms)
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Lower is faster · Includes preprocessing + scan/probe phases
                </p>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={avgChartData} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B5563' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} unit=" ms" width={58} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E6EC',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Sort + 2P" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Hash Set (Smaller)" fill="#0F766E" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Hash Set (Always A)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Phase Breakdown */}
            <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  Preprocessing vs Scan Phase ({largestLabel})
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Shows where each algorithm spends its actual time
                </p>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={phaseChartData}
                    layout="vertical"
                    margin={{ top: 10, right: 20, left: 16, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5563' }} unit=" ms" />
                    <YAxis
                      type="category"
                      dataKey="design"
                      tick={{ fontSize: 11, fill: '#111827' }}
                      width={118}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E6EC',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Preprocessing" stackId="a" fill="#8C1D24" />
                    <Bar dataKey="Scan / Probe" stackId="a" fill="#0F766E" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Run Stability */}
            <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  Individual Run Stability ({largestLabel})
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  All {suite.runCount} repeated runs plotted to reveal GC/cache variance
                </p>
              </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={perRunChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" />
                    <XAxis dataKey="run" tick={{ fontSize: 11, fill: '#4B5563' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} unit=" ms" width={58} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E6EC',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="Sort + 2P"
                      stroke="#1D4ED8"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Hash Set (Smaller)"
                      stroke="#0F766E"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Real C++17 Results from Youssef's GitHub Repo */}
            <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  Recorded C++17 Benchmark (results/results.csv)
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Compiled with <code className="font-mono">-O2</code> · Symmetric n = m · Notice
                  the crossover at n = 100,000
                </p>
              </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cppChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B5563' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} unit=" ms" width={58} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E6EC',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="Sort + 2P (C++)"
                      stroke="#1D4ED8"
                      strokeWidth={2.5}
                      dot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Hash Set (C++)"
                      stroke="#8C1D24"
                      strokeWidth={2.5}
                      dot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Automated Correctness Test Suite (12 edge cases) */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              Automated Correctness Suite ({passedCount}/{testOutcomes.length} Passed)
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Verifies Design A, Design B (smaller array), and original baseline against every
              boundary, signed, duplicate, and asymmetric constraint
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllTests((v) => !v)}
            className="text-xs font-medium text-[#8C1D24] hover:underline cursor-pointer"
          >
            {showAllTests ? 'Collapse test table' : 'Inspect all 12 test cases'}
          </button>
        </div>

        {showAllTests && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F9FB] text-[#4B5563] border-b border-[#E2E6EC]">
                  <th className="text-left font-medium px-6 py-3">Case</th>
                  <th className="text-left font-medium px-4 py-3">Category</th>
                  <th className="text-left font-medium px-4 py-3">Inputs (A / B)</th>
                  <th className="text-left font-medium px-4 py-3">Expected Set</th>
                  <th className="text-left font-medium px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {testOutcomes.map((tc) => (
                  <tr key={tc.id} className="border-b border-[#E2E6EC] last:border-b-0">
                    <td className="px-6 py-3 font-medium text-[#111827] whitespace-nowrap">
                      {tc.label}
                    </td>
                    <td className="px-4 py-3 text-[#6B7280]">{tc.category}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#374151]">
                      [{tc.a.join(',')}] / [{tc.b.join(',')}]
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#111827]">
                      {'{'}
                      {tc.expected.join(', ')}
                      {'}'}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          tc.passed ? 'text-[#047857]' : 'text-[#DC2626]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{tc.passed ? 'Passed' : 'Failed'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
