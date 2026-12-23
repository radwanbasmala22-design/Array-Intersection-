import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Upload,
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CORRECTNESS_CASES,
  createSeededRng,
  formatMs,
  hashSetAlwaysA,
  hashSetSmaller,
  parseIntegerList,
  randInt,
  simulateHashBuckets,
  sortBinarySearch,
  sortTwoPointers,
  traceHashSetSmaller,
  traceSortTwoPointers,
  verifySameIntersectionSet,
} from '../algorithms/intersection';

type InputMode = 'manual' | 'random' | 'preset';
type DesignChoice = 'all' | 'sort' | 'hash' | 'binary';
type VizAlgorithm = 'sort' | 'hash' | 'buckets';

export function ExplorerView() {
  const [inputMode, setInputMode] = useState<InputMode>('manual');
  const [rawA, setRawA] = useState('1, 4, 4, 7, 12, 9, 4, -2');
  const [rawB, setRawB] = useState('4, 2, 7, 7, -2, 15, 7');
  const [randN, setRandN] = useState(12);
  const [randM, setRandM] = useState(9);
  const [randSeed, setRandSeed] = useState(42);
  const [designChoice, setDesignChoice] = useState<DesignChoice>('all');
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [bucketCount, setBucketCount] = useState(8);

  // Step-by-step visualizer state
  const [vizAlgo, setVizAlgo] = useState<VizAlgorithm>('sort');
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);
  const timerRef = useRef<number | null>(null);

  const listA = useMemo(() => parseIntegerList(rawA), [rawA]);
  const listB = useMemo(() => parseIntegerList(rawB), [rawB]);

  const sortMetrics = useMemo(() => sortTwoPointers(listA, listB), [listA, listB]);
  const hashMetrics = useMemo(() => hashSetSmaller(listA, listB), [listA, listB]);
  const binMetrics = useMemo(() => sortBinarySearch(listA, listB), [listA, listB]);
  const hashBaseMetrics = useMemo(() => hashSetAlwaysA(listA, listB), [listA, listB]);

  const bucketSim = useMemo(
    () => simulateHashBuckets(listA, listB, bucketCount, 28),
    [listA, listB, bucketCount]
  );

  const outputsMatch = useMemo(
    () =>
      verifySameIntersectionSet(sortMetrics.result, hashMetrics.result) &&
      verifySameIntersectionSet(sortMetrics.result, binMetrics.result) &&
      verifySameIntersectionSet(sortMetrics.result, hashBaseMetrics.result),
    [sortMetrics.result, hashMetrics.result, binMetrics.result, hashBaseMetrics.result]
  );

  const displayIntersection = useMemo(
    () => [...sortMetrics.result].sort((x, y) => x - y),
    [sortMetrics.result]
  );

  const MAX_VIZ_ITEMS = 20;
  const sortSteps = useMemo(
    () => traceSortTwoPointers(listA, listB, MAX_VIZ_ITEMS),
    [listA, listB]
  );
  const hashSteps = useMemo(
    () => traceHashSetSmaller(listA, listB, MAX_VIZ_ITEMS),
    [listA, listB]
  );

  const activeStepsLength = vizAlgo === 'sort' ? sortSteps.length : hashSteps.length;
  const safeStepIndex = Math.min(stepIndex, Math.max(0, activeStepsLength - 1));
  const currentSortStep = sortSteps[Math.min(safeStepIndex, sortSteps.length - 1)];
  const currentHashStep = hashSteps[Math.min(safeStepIndex, hashSteps.length - 1)];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [rawA, rawB, vizAlgo]);

  useEffect(() => {
    if (!playing || vizAlgo === 'buckets') {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= activeStepsLength - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [playing, speedMs, activeStepsLength, vizAlgo]);

  function generateRandomLists(nextN = randN, nextM = randM, nextSeed = randSeed) {
    const rng = createSeededRng(nextSeed);
    const upper = Math.max(12, Math.round(Math.max(nextN, nextM) * 1.4));
    const a = Array.from({ length: nextN }, () => randInt(rng, 0, upper));
    const b = Array.from({ length: nextM }, () => randInt(rng, 0, upper));
    setRawA(a.join(', '));
    setRawB(b.join(', '));
    setUploadNotice(null);
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      if (lines.length >= 2) {
        const parsedA = parseIntegerList(lines[0]);
        const parsedB = parseIntegerList(lines[1]);
        setRawA(parsedA.join(', '));
        setRawB(parsedB.join(', '));
        setUploadNotice(`Loaded ${parsedA.length} and ${parsedB.length} IDs from ${file.name}.`);
      } else {
        setUploadNotice('Expected a 2-line file: line 1 for Department A, line 2 for Department B.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  const vizTruncated = listA.length > MAX_VIZ_ITEMS || listB.length > MAX_VIZ_ITEMS;

  // Set overlap proportion for subtle Venn bar
  const uniqueA = useMemo(() => new Set(listA).size, [listA]);
  const uniqueB = useMemo(() => new Set(listB).size, [listB]);
  const onlyA = Math.max(0, uniqueA - displayIntersection.length);
  const onlyB = Math.max(0, uniqueB - displayIntersection.length);
  const unionTotal = Math.max(1, onlyA + displayIntersection.length + onlyB);

  return (
    <div className="space-y-10">
      {/* Clean Academic Hero Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2E6EC] dark:border-[#1E293B]">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#94A3B8] tracking-wide">
            Project 09 · Theory of Algorithms · Egyptian Chinese University
          </p>
          <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-[1.08]">
            Array Intersection Explorer
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4B5563] dark:text-[#CBD5E1]">
            Compare two core algorithms—Sort + Two Pointers and Hash Set on the smaller list—plus a
            bonus collision-proof third design (Sort Smaller + Binary Search) and live hash-bucket
            inspection.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 lg:gap-8 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E2E6EC] dark:border-[#1E293B]">
          <div>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">List A (n)</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
              {listA.length.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">List B (m)</p>
            <p className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
              {listB.length.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Common IDs</p>
            <p className="text-2xl font-bold text-[#8C1D24] dark:text-[#FB7185] tabular-nums">
              {displayIntersection.length.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Two-Zone Sandbox */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Zone: Input Deck */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F8FAFC]">Input Lists</h2>
            <div className="flex items-center gap-1 p-1 bg-[#F1F4F8] dark:bg-[#0B1020] rounded-lg">
              {(['manual', 'random', 'preset'] as InputMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setInputMode(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    inputMode === mode
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] shadow-xs'
                      : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {mode === 'manual' ? 'Manual' : mode === 'random' ? 'Random' : 'Presets'}
                </button>
              ))}
            </div>
          </div>

          {inputMode === 'manual' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="list-a-input" className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">
                    Department A IDs
                  </label>
                  <span className="text-xs text-[#6B7280] dark:text-[#94A3B8] tabular-nums">n = {listA.length}</span>
                </div>
                <textarea
                  id="list-a-input"
                  rows={2}
                  value={rawA}
                  onChange={(e) => setRawA(e.target.value)}
                  placeholder="e.g. 1, 4, 4, 7"
                  className="w-full px-3.5 py-2.5 text-sm font-mono text-[#111827] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#D8DDE6] dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8C1D24]/40 focus:border-[#8C1D24] resize-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="list-b-input" className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">
                    Department B IDs
                  </label>
                  <span className="text-xs text-[#6B7280] dark:text-[#94A3B8] tabular-nums">m = {listB.length}</span>
                </div>
                <textarea
                  id="list-b-input"
                  rows={2}
                  value={rawB}
                  onChange={(e) => setRawB(e.target.value)}
                  placeholder="e.g. 4, 2, 7, 7"
                  className="w-full px-3.5 py-2.5 text-sm font-mono text-[#111827] dark:text-[#F1F5F9] bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#D8DDE6] dark:border-[#334155] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8C1D24]/40 focus:border-[#8C1D24] resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-[#F8F9FB] dark:bg-[#0B1020] hover:bg-[#EEF2F6] dark:hover:bg-[#1E293B] border border-[#E2E6EC] dark:border-[#334155] rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Load .txt dataset</span>
                  <input type="file" accept=".txt,.csv" onChange={handleFileUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setRawA('1, 4, 4, 7');
                    setRawB('4, 2, 7, 7');
                    setUploadNotice(null);
                  }}
                  className="text-xs font-medium text-[#8C1D24] dark:text-[#FB7185] hover:underline cursor-pointer"
                >
                  Load Handbook Example
                </button>
              </div>
              {uploadNotice && <p className="text-xs text-[#4B5563] dark:text-[#94A3B8]">{uploadNotice}</p>}
            </div>
          )}

          {inputMode === 'random' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="rand-n" className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">
                    List A size (n)
                  </label>
                  <span className="text-xs font-mono text-[#111827] dark:text-[#F1F5F9] tabular-nums">{randN} IDs</span>
                </div>
                <input
                  id="rand-n"
                  type="range"
                  min={0}
                  max={200}
                  value={randN}
                  onChange={(e) => setRandN(Number(e.target.value))}
                  className="w-full accent-[#8C1D24]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="rand-m" className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">
                    List B size (m)
                  </label>
                  <span className="text-xs font-mono text-[#111827] dark:text-[#F1F5F9] tabular-nums">{randM} IDs</span>
                </div>
                <input
                  id="rand-m"
                  type="range"
                  min={0}
                  max={200}
                  value={randM}
                  onChange={(e) => setRandM(Number(e.target.value))}
                  className="w-full accent-[#8C1D24]"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label htmlFor="rand-seed" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                    Reproducible Seed
                  </label>
                  <input
                    id="rand-seed"
                    type="number"
                    value={randSeed}
                    onChange={(e) => setRandSeed(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#F8F9FB] dark:bg-[#0B1020] text-[#111827] dark:text-[#F1F5F9] border border-[#D8DDE6] dark:border-[#334155] rounded-lg tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => generateRandomLists()}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#111827] dark:bg-[#8C1D24] hover:opacity-90 rounded-lg transition-opacity cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Generate</span>
                </button>
              </div>
            </div>
          )}

          {inputMode === 'preset' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
              {CORRECTNESS_CASES.map((tc) => (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => {
                    setRawA(tc.a.join(', '));
                    setRawB(tc.b.join(', '));
                    setUploadNotice(null);
                  }}
                  className="text-left px-3 py-2.5 rounded-lg border border-[#E2E6EC] dark:border-[#1E293B] hover:border-[#8C1D24]/60 hover:bg-[#8C1D24]/[0.04] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">{tc.label}</p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                    {tc.category} · n={tc.a.length}, m={tc.b.length}
                  </p>
                </button>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[#E2E6EC] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1]">View mode</span>
            <div className="flex items-center gap-1 p-1 bg-[#F1F4F8] dark:bg-[#0B1020] rounded-lg">
              {(
                [
                  { id: 'all', label: 'All 3' },
                  { id: 'sort', label: 'Sort' },
                  { id: 'hash', label: 'Hash' },
                  { id: 'binary', label: 'Bonus' },
                ] as { id: DesignChoice; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDesignChoice(opt.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    designChoice === opt.id
                      ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] shadow-xs'
                      : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone: Verified Result Output */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#111827] dark:text-[#F8FAFC]">Intersection Output</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                Unique IDs common to both departments · Jaccard similarity:{' '}
                <span className="font-mono tabular-nums text-[#111827] dark:text-[#F1F5F9]">
                  {((displayIntersection.length / unionTotal) * 100).toFixed(1)}%
                </span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] dark:text-[#34D399]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{outputsMatch ? 'Verified Identical (3 Designs)' : 'Mismatch Detected'}</span>
            </div>
          </div>

          <div className="bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] rounded-lg px-4 py-4 min-h-[68px] flex items-center">
            {displayIntersection.length === 0 ? (
              <p className="text-sm font-mono text-[#6B7280] dark:text-[#94A3B8]">
                {'{ } — Empty set (no common student IDs)'}
              </p>
            ) : (
              <p className="text-sm font-mono text-[#111827] dark:text-[#F1F5F9] leading-relaxed break-words">
                {'{ '}
                {displayIntersection.slice(0, 120).join(', ')}
                {displayIntersection.length > 120
                  ? `, … (+${displayIntersection.length - 120} more)`
                  : ''}
                {' }'}
              </p>
            )}
          </div>

          {/* Venn Overlap Proportion Bar */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#F1F4F8] dark:bg-[#0B1020]">
              <div
                style={{ width: `${(onlyA / unionTotal) * 100}%` }}
                className="bg-[#1D4ED8]/70"
                title={`Only in A: ${onlyA}`}
              />
              <div
                style={{ width: `${(displayIntersection.length / unionTotal) * 100}%` }}
                className="bg-[#047857]"
                title={`Common A ∩ B: ${displayIntersection.length}`}
              />
              <div
                style={{ width: `${(onlyB / unionTotal) * 100}%` }}
                className="bg-[#8C1D24]/70"
                title={`Only in B: ${onlyB}`}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
              <span>Only A: {onlyA} unique</span>
              <span className="text-[#047857] dark:text-[#34D399] font-medium">
                A ∩ B: {displayIntersection.length} shared
              </span>
              <span>Only B: {onlyB} unique</span>
            </div>
          </div>

          {/* Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {(designChoice === 'all' || designChoice === 'sort') && (
              <div className="space-y-2 pt-4 border-t border-[#E2E6EC] dark:border-[#1E293B]">
                <p className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                  Design A · Sort + 2P
                </p>
                <p className="text-lg font-mono font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {formatMs(sortMetrics.totalMs)}
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                  O(n log n + m log m) · {sortMetrics.comparisons.toLocaleString()} cmp
                </p>
                <p className="text-[11px] font-mono text-[#4B5563] dark:text-[#94A3B8] tabular-nums">
                  prep {formatMs(sortMetrics.prepMs)} / scan {formatMs(sortMetrics.scanMs)}
                </p>
              </div>
            )}

            {(designChoice === 'all' || designChoice === 'hash') && (
              <div className="space-y-2 pt-4 border-t border-[#E2E6EC] dark:border-[#1E293B]">
                <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Design B · Hash (min)
                </p>
                <p className="text-lg font-mono font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {formatMs(hashMetrics.totalMs)}
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                  Θ(n + m) · Hashed {hashMetrics.hashedSide} ({Math.min(listA.length, listB.length)})
                </p>
                <p className="text-[11px] font-mono text-[#4B5563] dark:text-[#94A3B8] tabular-nums">
                  build {formatMs(hashMetrics.prepMs)} / probe {formatMs(hashMetrics.scanMs)}
                </p>
              </div>
            )}

            {(designChoice === 'all' || designChoice === 'binary') && (
              <div className="space-y-2 pt-4 border-t border-[#E2E6EC] dark:border-[#1E293B]">
                <p className="text-xs font-semibold text-[#8C1D24] dark:text-[#FB7185]">
                  Bonus C · Binary Search
                </p>
                <p className="text-lg font-mono font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {formatMs(binMetrics.totalMs)}
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                  O((n+m) log min(n,m)) · {binMetrics.comparisons.toLocaleString()} cmp
                </p>
                <p className="text-[11px] font-mono text-[#4B5563] dark:text-[#94A3B8] tabular-nums">
                  prep {formatMs(binMetrics.prepMs)} / search {formatMs(binMetrics.scanMs)}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Step-by-Step & Hash Bucket Visualizer */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E2E6EC] dark:border-[#1E293B]">
          <div>
            <h2 className="text-lg font-semibold text-[#111827] dark:text-[#F8FAFC]">
              Interactive Algorithm &amp; Hash-Bucket Visualizer
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
              Walk through exact pointer motion, hash-set build/erase, or live separate-chaining
              collisions{vizTruncated ? ` (first ${MAX_VIZ_ITEMS} elements shown).` : '.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F4F8] dark:bg-[#0B1020] rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setVizAlgo('sort')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vizAlgo === 'sort'
                  ? 'bg-white dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] shadow-xs'
                  : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Sort + Two Pointers
            </button>
            <button
              type="button"
              onClick={() => setVizAlgo('hash')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vizAlgo === 'hash'
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs'
                  : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Hash Set Trace
            </button>
            <button
              type="button"
              onClick={() => setVizAlgo('buckets')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vizAlgo === 'buckets'
                  ? 'bg-white dark:bg-[#1E293B] text-[#8C1D24] dark:text-[#FB7185] shadow-xs'
                  : 'text-[#4B5563] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Hash Buckets &amp; Collisions
            </button>
          </div>
        </div>

        {/* Playback Controls for step traces */}
        {vizAlgo !== 'buckets' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex(0);
                  }}
                  aria-label="Reset visualization"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E6EC] dark:border-[#334155] text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={safeStepIndex === 0}
                  aria-label="Previous step"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E6EC] dark:border-[#334155] text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (safeStepIndex >= activeStepsLength - 1) setStepIndex(0);
                    setPlaying((p) => !p);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer ${
                    vizAlgo === 'sort'
                      ? 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                      : 'bg-[#0F766E] hover:bg-[#115E59]'
                  }`}
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {playing ? 'Pause' : safeStepIndex >= activeStepsLength - 1 ? 'Replay' : 'Play'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.min(activeStepsLength - 1, p + 1));
                  }}
                  disabled={safeStepIndex >= activeStepsLength - 1}
                  aria-label="Next step"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E6EC] dark:border-[#334155] text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#4B5563] dark:text-[#94A3B8]">
                <div className="flex items-center gap-2">
                  <label htmlFor="speed-select">Step delay</label>
                  <select
                    id="speed-select"
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                    className="px-2 py-1 bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#D8DDE6] dark:border-[#334155] rounded-md font-mono text-xs text-[#111827] dark:text-[#F1F5F9]"
                  >
                    <option value={1200}>1.2s</option>
                    <option value={750}>0.75s</option>
                    <option value={350}>0.35s</option>
                    <option value={150}>0.15s</option>
                  </select>
                </div>
                <span className="font-mono tabular-nums text-[#111827] dark:text-[#F1F5F9]">
                  Step {safeStepIndex + 1} / {activeStepsLength}
                </span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={Math.max(0, activeStepsLength - 1)}
              value={safeStepIndex}
              onChange={(e) => {
                setPlaying(false);
                setStepIndex(Number(e.target.value));
              }}
              aria-label="Step timeline scrubber"
              className={`w-full ${vizAlgo === 'sort' ? 'accent-[#1D4ED8]' : 'accent-[#0F766E]'}`}
            />
          </>
        )}

        {/* Sort Trace Canvas */}
        {vizAlgo === 'sort' && currentSortStep && (
          <div className="space-y-6">
            <p className="text-sm text-[#111827] dark:text-[#E2E8F0] bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] rounded-lg px-4 py-3">
              {currentSortStep.note}
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#374151] dark:text-[#CBD5E1]">
                  Sorted Array A (pointer i = {currentSortStep.i})
                </span>
                <span className="font-mono text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                  Comparisons: {currentSortStep.comparisons}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentSortStep.sortedA.length === 0 ? (
                  <span className="text-xs font-mono text-[#6B7280]">[ empty ]</span>
                ) : (
                  currentSortStep.sortedA.map((val, idx) => {
                    const isActive = idx === currentSortStep.i && currentSortStep.phase !== 'done';
                    const isMatched =
                      isActive &&
                      (currentSortStep.phase === 'match_add' ||
                        currentSortStep.phase === 'match_skip_dup');
                    const isPast = idx < currentSortStep.i;
                    return (
                      <div key={`a-${idx}`} className="flex flex-col items-center gap-1">
                        <span
                          className={`text-[10px] font-mono h-3.5 ${
                            isActive ? 'text-[#1D4ED8] dark:text-[#60A5FA] font-semibold' : 'text-transparent'
                          }`}
                        >
                          i
                        </span>
                        <div
                          className={`min-w-[44px] h-11 px-2 flex items-center justify-center rounded-lg font-mono text-sm tabular-nums border transition-colors ${
                            isMatched
                              ? 'bg-[#047857] text-white border-[#047857] font-semibold'
                              : isActive
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] font-semibold'
                              : isPast
                              ? 'bg-[#F1F5F9] dark:bg-[#0B1020] text-[#94A3B8] dark:text-[#475569] border-[#E2E6EC] dark:border-[#1E293B]'
                              : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] border-[#CBD5E1] dark:border-[#334155]'
                          }`}
                        >
                          {val}
                        </div>
                        <span className="text-[10px] font-mono text-[#9CA3AF] dark:text-[#64748B] tabular-nums">{idx}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1] block">
                Sorted Array B (pointer j = {currentSortStep.j})
              </span>
              <div className="flex flex-wrap gap-2">
                {currentSortStep.sortedB.length === 0 ? (
                  <span className="text-xs font-mono text-[#6B7280]">[ empty ]</span>
                ) : (
                  currentSortStep.sortedB.map((val, idx) => {
                    const isActive = idx === currentSortStep.j && currentSortStep.phase !== 'done';
                    const isMatched =
                      isActive &&
                      (currentSortStep.phase === 'match_add' ||
                        currentSortStep.phase === 'match_skip_dup');
                    const isPast = idx < currentSortStep.j;
                    return (
                      <div key={`b-${idx}`} className="flex flex-col items-center gap-1">
                        <span
                          className={`text-[10px] font-mono h-3.5 ${
                            isActive ? 'text-[#8C1D24] dark:text-[#FB7185] font-semibold' : 'text-transparent'
                          }`}
                        >
                          j
                        </span>
                        <div
                          className={`min-w-[44px] h-11 px-2 flex items-center justify-center rounded-lg font-mono text-sm tabular-nums border transition-colors ${
                            isMatched
                              ? 'bg-[#047857] text-white border-[#047857] font-semibold'
                              : isActive
                              ? 'bg-[#8C1D24] text-white border-[#8C1D24] font-semibold'
                              : isPast
                              ? 'bg-[#F1F5F9] dark:bg-[#0B1020] text-[#94A3B8] dark:text-[#475569] border-[#E2E6EC] dark:border-[#1E293B]'
                              : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] border-[#CBD5E1] dark:border-[#334155]'
                          }`}
                        >
                          {val}
                        </div>
                        <span className="text-[10px] font-mono text-[#9CA3AF] dark:text-[#64748B] tabular-nums">{idx}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E6EC] dark:border-[#1E293B]">
              <span className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1] block mb-2">
                Result R ({currentSortStep.result.length} unique common IDs)
              </span>
              <div className="flex flex-wrap gap-2 min-h-[36px] items-center">
                {currentSortStep.result.length === 0 ? (
                  <span className="text-xs font-mono text-[#6B7280]">{'{ }'}</span>
                ) : (
                  currentSortStep.result.map((val, idx) => (
                    <span
                      key={`r-${idx}`}
                      className="px-3 py-1.5 rounded-md bg-[#047857]/10 dark:bg-[#047857]/25 text-[#047857] dark:text-[#34D399] border border-[#047857]/25 font-mono text-sm font-medium tabular-nums"
                    >
                      {val}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hash Trace Canvas */}
        {vizAlgo === 'hash' && currentHashStep && (
          <div className="space-y-6">
            <p className="text-sm text-[#111827] dark:text-[#E2E8F0] bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] rounded-lg px-4 py-3">
              {currentHashStep.note}
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#374151] dark:text-[#CBD5E1]">
                  Build Source — List {currentHashStep.hashedLabel} (smaller, length{' '}
                  {currentHashStep.buildArray.length})
                </span>
                <span className="font-mono text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                  Hash ops: {currentHashStep.operations}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentHashStep.buildArray.map((val, idx) => {
                  const isActive = idx === currentHashStep.buildIndex;
                  const isDone =
                    currentHashStep.phase === 'probe_hit' ||
                    currentHashStep.phase === 'probe_miss' ||
                    currentHashStep.phase === 'done' ||
                    (currentHashStep.buildIndex >= 0 && idx < currentHashStep.buildIndex);
                  return (
                    <div
                      key={`hb-${idx}`}
                      className={`min-w-[44px] h-11 px-2 flex items-center justify-center rounded-lg font-mono text-sm tabular-nums border transition-colors ${
                        isActive
                          ? 'bg-[#0F766E] text-white border-[#0F766E] font-semibold'
                          : isDone
                          ? 'bg-[#F1F5F9] dark:bg-[#0B1020] text-[#94A3B8] dark:text-[#475569] border-[#E2E6EC] dark:border-[#1E293B]'
                          : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Active Hash Set S
                </span>
                <span className="font-mono text-[#4B5563] dark:text-[#94A3B8] tabular-nums">
                  |S| = {currentHashStep.hashSet.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[36px] items-center">
                {currentHashStep.hashSet.length === 0 ? (
                  <span className="text-xs font-mono text-[#6B7280]">{'{ } (empty set)'}</span>
                ) : (
                  currentHashStep.hashSet.map((val) => (
                    <span
                      key={`hs-${val}`}
                      className="px-3 py-1 rounded-md bg-white dark:bg-[#1E293B] border border-[#0F766E]/35 text-[#0F766E] dark:text-[#2DD4BF] font-mono text-sm font-medium tabular-nums"
                    >
                      {val}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1] block">
                Probe Array — List {currentHashStep.hashedLabel === 'A' ? 'B' : 'A'}
              </span>
              <div className="flex flex-wrap gap-2">
                {currentHashStep.probeArray.map((val, idx) => {
                  const isActive = idx === currentHashStep.probeIndex;
                  const isHit = isActive && currentHashStep.phase === 'probe_hit';
                  const isMiss = isActive && currentHashStep.phase === 'probe_miss';
                  const isPast =
                    currentHashStep.phase === 'done' ||
                    (currentHashStep.probeIndex >= 0 && idx < currentHashStep.probeIndex);
                  return (
                    <div
                      key={`hp-${idx}`}
                      className={`min-w-[44px] h-11 px-2 flex items-center justify-center rounded-lg font-mono text-sm tabular-nums border transition-colors ${
                        isHit
                          ? 'bg-[#047857] text-white border-[#047857] font-semibold'
                          : isMiss
                          ? 'bg-[#B45309] text-white border-[#B45309] font-semibold'
                          : isPast
                          ? 'bg-[#F1F5F9] dark:bg-[#0B1020] text-[#94A3B8] dark:text-[#475569] border-[#E2E6EC] dark:border-[#1E293B]'
                          : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Bonus Hash Bucket Collision Simulator */}
        {vizAlgo === 'buckets' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] rounded-lg px-4 py-3.5">
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  Separate Chaining · h(x) = ((x mod {bucketCount}) + {bucketCount}) mod {bucketCount}
                </p>
                <p className="text-[#6B7280] dark:text-[#94A3B8]">
                  Hashed List {bucketSim.hashedLabel} (smaller array) · Lower bucket count increases
                  collisions toward the O(n · m) worst case.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label htmlFor="bucket-k" className="text-xs font-medium text-[#374151] dark:text-[#CBD5E1] whitespace-nowrap">
                  Buckets k = <span className="font-mono">{bucketCount}</span>
                </label>
                <input
                  id="bucket-k"
                  type="range"
                  min={3}
                  max={16}
                  value={bucketCount}
                  onChange={(e) => setBucketCount(Number(e.target.value))}
                  className="w-28 accent-[#8C1D24]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="border-t border-[#E2E6EC] dark:border-[#1E293B] pt-3">
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">Unique Keys</p>
                <p className="text-xl font-mono font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {bucketSim.uniqueInserted}
                </p>
              </div>
              <div className="border-t border-[#E2E6EC] dark:border-[#1E293B] pt-3">
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">Collisions</p>
                <p className="text-xl font-mono font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                  {bucketSim.collisionCount}
                </p>
              </div>
              <div className="border-t border-[#E2E6EC] dark:border-[#1E293B] pt-3">
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">Load Factor (α)</p>
                <p className="text-xl font-mono font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {bucketSim.loadFactor.toFixed(2)}
                </p>
              </div>
              <div className="border-t border-[#E2E6EC] dark:border-[#1E293B] pt-3">
                <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">Longest Chain</p>
                <p className="text-xl font-mono font-semibold text-[#8C1D24] dark:text-[#FB7185] tabular-nums">
                  {bucketSim.maxChain}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {bucketSim.buckets.map((slot) => (
                <div
                  key={slot.bucket}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#0B1020] border border-[#E2E6EC] dark:border-[#1E293B] font-mono text-xs"
                >
                  <span className="w-20 shrink-0 text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                    bucket[{slot.bucket}]
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {slot.keys.length === 0 ? (
                      <span className="text-[#94A3B8] dark:text-[#475569]">empty</span>
                    ) : (
                      slot.keys.map((node, i) => (
                        <div key={`${slot.bucket}-${node.value}`} className="flex items-center gap-2">
                          {i > 0 && <span className="text-[#94A3B8]">→</span>}
                          <span
                            className={`px-2.5 py-1 rounded-md border tabular-nums font-medium ${
                              node.matched
                                ? 'bg-[#047857] text-white border-[#047857]'
                                : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F1F5F9] border-[#CBD5E1] dark:border-[#334155]'
                            }`}
                          >
                            {node.value}
                            {node.matched ? ' ✓' : ''}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
              Nodes marked with ✓ exist in both lists and are matched &amp; erased during the probe
              phase.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
