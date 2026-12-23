import { Check, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CORRECTNESS_CASES } from '../algorithms/intersection';
import { DELIVERABLE_FILES } from '../content/deliverables';

export function AnalysisView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortPseudo = useMemo(
    () => DELIVERABLE_FILES.find((f) => f.filename === 'SORT_PSEUDOCODE.md')?.content ?? '',
    []
  );
  const hashPseudo = useMemo(
    () => DELIVERABLE_FILES.find((f) => f.filename === 'HASH_PSEUDOCODE.md')?.content ?? '',
    []
  );

  // Theoretical normalized operation curves for n = m
  const growthCurveData = useMemo(() => {
    const sizes = [100, 500, 1000, 5000, 10000, 25000, 50000, 100000];
    return sizes.map((n) => ({
      n: n >= 1000 ? `${n / 1000}k` : String(n),
      'Sort + 2P: 2n log2(n) + 2n': Math.round(2 * n * Math.log2(n) + 2 * n),
      'Hash Set (avg): 2n': 2 * n,
    }));
  }, []);

  function copyCode(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="pb-8 border-b border-[#E2E6EC] max-w-3xl space-y-2.5">
        <p className="text-xs font-medium text-[#6B7280] tracking-wide">
          Problem Analysis · Algorithm Design · Time &amp; Space Complexity
        </p>
        <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#111827] leading-[1.1]">
          Specification &amp; Complexity Analysis
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4B5563]">
          Complete theoretical foundation aligned with the Project 09 handbook brief and the
          evaluation rubric—covering edge cases, line-by-line pseudocode, preprocessing derivations,
          and auxiliary memory bounds.
        </p>
      </section>

      {/* 1. Problem Analysis */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-[#111827]">01. Problem Analysis</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6">
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[#8C1D24]">Inputs</h3>
            <p className="text-sm text-[#374151] leading-relaxed">
              Two unsorted integer arrays <code className="font-mono">A[0..n−1]</code> and{' '}
              <code className="font-mono">B[0..m−1]</code> representing student IDs from two
              university departments.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[#8C1D24]">Output</h3>
            <p className="text-sm text-[#374151] leading-relaxed">
              The set of common values appearing on both lists, with each value emitted{' '}
              <strong>exactly once</strong>, in any order.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[#8C1D24]">Constraints</h3>
            <p className="text-sm text-[#374151] leading-relaxed">
              <code className="font-mono">n, m ≥ 0</code>. Either or both arrays may be empty.
              Duplicates and negative signed integers are permitted.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[#8C1D24]">Official Example</h3>
            <p className="text-sm font-mono text-[#111827] leading-relaxed">
              A = [1, 4, 4, 7]
              <br />
              B = [4, 2, 7, 7]
              <br />
              Output = {'{4, 7}'}
            </p>
          </div>
        </div>

        {/* Edge Cases Table */}
        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E6EC]">
            <h3 className="text-sm font-semibold text-[#111827]">
              Documented Edge Cases ({CORRECTNESS_CASES.length} Verified)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F9FB] text-[#4B5563] border-b border-[#E2E6EC]">
                  <th className="text-left font-medium px-6 py-3">Edge Case</th>
                  <th className="text-left font-medium px-4 py-3">Category</th>
                  <th className="text-left font-medium px-6 py-3">Why It Matters</th>
                </tr>
              </thead>
              <tbody>
                {CORRECTNESS_CASES.map((tc) => (
                  <tr key={tc.id} className="border-b border-[#E2E6EC] last:border-b-0">
                    <td className="px-6 py-2.5 font-medium text-[#111827] whitespace-nowrap">
                      {tc.label}
                    </td>
                    <td className="px-4 py-2.5 text-[#6B7280]">{tc.category}</td>
                    <td className="px-6 py-2.5 text-[#374151]">{tc.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Algorithm Designs & Pseudocode */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-semibold text-[#111827]">
            02. Two Distinct Algorithm Designs &amp; Pseudocode
          </h2>
          <p className="text-sm text-[#4B5563]">
            Both designs solve the identical specification using fundamentally different strategies
            and data structures—not cosmetic edits.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Design A Card */}
          <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#1D4ED8]">
                  Design A · Sort + Two Pointers
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Technique: Transform-and-Conquer (Pre-sorting)
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyCode('sort-pseudo', sortPseudo)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#374151] bg-[#F8F9FB] hover:bg-[#EEF2F6] border border-[#E2E6EC] rounded-lg cursor-pointer"
              >
                {copiedId === 'sort-pseudo' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-5 text-[11.5px] leading-relaxed text-[#1E293B] bg-[#F8F9FB] overflow-x-auto max-h-[420px]">
              {`ALGORITHM SortIntersect(A, B):
  // Preprocessing: preserve caller lists, sort ascending
  sortedA = COPY(A);  SORT(sortedA)   // O(n log n)
  sortedB = COPY(B);  SORT(sortedB)   // O(m log m)

  i = 0;  j = 0;  R = []

  // Synchronized two-pointer scan — O(n + m)
  WHILE i < LENGTH(sortedA) AND j < LENGTH(sortedB):
    IF sortedA[i] < sortedB[j]:
      i = i + 1
    ELSE IF sortedA[i] > sortedB[j]:
      j = j + 1
    ELSE:
      IF R is empty OR R[LAST] != sortedA[i]:
        APPEND sortedA[i] TO R
      i = i + 1
      j = j + 1

  RETURN R`}
            </pre>
            <div className="px-6 py-4 border-t border-[#E2E6EC] text-xs text-[#4B5563] leading-relaxed">
              <strong className="text-[#111827]">Key invariant:</strong> Because both lists are
              sorted, duplicate values are adjacent. Checking{' '}
              <code className="font-mono">R[LAST] != sortedA[i]</code> suppresses duplicates in O(1)
              time without an auxiliary set.
            </div>
          </div>

          {/* Design B Card */}
          <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#0F766E]">
                  Design B · Hash Set (Smaller Array)
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Technique: Space-Time Trade-off (Hashing)
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyCode('hash-pseudo', hashPseudo)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#374151] bg-[#F8F9FB] hover:bg-[#EEF2F6] border border-[#E2E6EC] rounded-lg cursor-pointer"
              >
                {copiedId === 'hash-pseudo' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-5 text-[11.5px] leading-relaxed text-[#1E293B] bg-[#F8F9FB] overflow-x-auto max-h-[420px]">
              {`ALGORITHM HashIntersect(A, B):
  // Choose smaller list -> optimal O(min(n, m)) space
  IF LENGTH(A) <= LENGTH(B):
    small = A;  large = B
  ELSE:
    small = B;  large = A

  // Preprocessing: build hash set (deduplicates small)
  S = EMPTY HASH SET
  RESERVE(S, LENGTH(small))           // avoid rehashing
  FOR EACH x IN small:
    INSERT(S, x)                      // O(1) expected

  // Probe phase: match & erase guarantees uniqueness
  R = []
  FOR EACH y IN large:
    IF y IN S:                        // O(1) expected
      APPEND y TO R
      REMOVE(S, y)

  RETURN R`}
            </pre>
            <div className="px-6 py-4 border-t border-[#E2E6EC] text-xs text-[#4B5563] leading-relaxed">
              <strong className="text-[#111827]">Upgrade over original repo:</strong> Youssef’s
              initial code always hashed <code className="font-mono">A</code>. Hashing the smaller
              list cuts space and build cost dramatically whenever{' '}
              <code className="font-mono">n ≫ m</code> or <code className="font-mono">m ≫ n</code>.
            </div>
          </div>
        </div>
      </section>

      {/* 3. Time & Space Complexity Derivations */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-[#111827]">
          03. Time &amp; Space Complexity Derivations
        </h2>

        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-[#F8F9FB] text-xs text-[#4B5563] border-b border-[#E2E6EC]">
                  <th className="text-left font-medium px-6 py-3">Dimension</th>
                  <th className="text-left font-medium px-6 py-3 text-[#1D4ED8]">
                    Design A · Sort + Two Pointers
                  </th>
                  <th className="text-left font-medium px-6 py-3 text-[#0F766E]">
                    Design B · Hash Set (Smaller Array)
                  </th>
                </tr>
              </thead>
              <tbody className="text-xs leading-relaxed">
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Preprocessing Phase</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    Sort A + Sort B = O(n log n + m log m)
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    Build set on min(A, B) = O(min(n, m)) avg
                  </td>
                </tr>
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Main Scan / Probe Phase</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    Each step increments i, j, or both → ≤ n + m steps = O(n + m)
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    Scan max(A, B) with O(1) expected lookup+erase = O(max(n, m)) avg
                  </td>
                </tr>
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Total Time (Average)</td>
                  <td className="px-6 py-3.5 font-mono font-semibold text-[#1D4ED8]">
                    O(n log n + m log m)
                  </td>
                  <td className="px-6 py-3.5 font-mono font-semibold text-[#0F766E]">
                    Θ(n + m)
                  </td>
                </tr>
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Total Time (Worst Case)</td>
                  <td className="px-6 py-3.5 font-mono text-[#111827]">
                    O(n log n + m log m) (guaranteed by Introsort / Timsort)
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#B45309]">
                    O(n · m) if adversarial keys collapse into one bucket
                  </td>
                </tr>
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Best Case</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    O(n + m) with adaptive sort on pre-sorted inputs
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    Θ(n + m) (must still read every element once)
                  </td>
                </tr>
                <tr className="border-b border-[#E2E6EC]">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Auxiliary Space</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    O(n + m) non-mutating copies (or O(1) extra if sorted in place)
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">
                    O(min(n, m)) hash table (original repo used O(n))
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-3.5 font-medium text-[#111827]">Output Space</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">O(min(n, m))</td>
                  <td className="px-6 py-3.5 font-mono text-[#374151]">O(min(n, m))</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Asymptotic Operation Growth Chart */}
        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Theoretical Operation Growth (n = m)
            </h3>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Compares asymptotic operation counts before accounting for CPU cache locality, heap
              allocations, or hash bucket overhead
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthCurveData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" />
                <XAxis dataKey="n" tick={{ fontSize: 11, fill: '#4B5563' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#4B5563' }}
                  width={68}
                  tickFormatter={(v) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
                />
                <Tooltip
                  formatter={(value) => Number(value).toLocaleString()}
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
                  dataKey="Sort + 2P: 2n log2(n) + 2n"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="Hash Set (avg): 2n"
                  stroke="#0F766E"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
