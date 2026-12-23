import { ArrowRight } from 'lucide-react';
import {
  BenchmarkSuiteResult,
  YOUSSEF_CPP_RESULTS,
  formatMs,
} from '../algorithms/intersection';
import { ViewKey } from './Header';

interface ConclusionViewProps {
  suite: BenchmarkSuiteResult | null;
  onNavigate: (view: ViewKey) => void;
}

const DECISION_MATRIX = [
  {
    scenario: 'One list is much smaller (n ≫ m or m ≫ n)',
    recommended: 'Design B · Hash Set (Smaller)',
    tone: 'text-[#0F766E]',
    evidence: 'Hashes only min(n, m) elements; cuts auxiliary memory and build work dramatically.',
  },
  {
    scenario: 'Small to medium symmetric unsorted lists (n ≤ 10,000)',
    recommended: 'Design B · Hash Set (Smaller)',
    tone: 'text-[#0F766E]',
    evidence: 'Fits inside CPU L1/L2 cache; C++ benchmark showed 0.084 ms vs 0.105 ms (1.25× faster).',
  },
  {
    scenario: 'Large symmetric C++ lists (n ≥ 100,000) with node-based set',
    recommended: 'Design A · Sort + Two Pointers',
    tone: 'text-[#1D4ED8]',
    evidence: 'Contiguous memory beats std::unordered_set heap allocation: 13.52 ms vs 19.41 ms (1.44× faster).',
  },
  {
    scenario: 'Lists are already sorted (or sorted output is required)',
    recommended: 'Design A · Sort + Two Pointers',
    tone: 'text-[#1D4ED8]',
    evidence: 'Skips sorting cost, yielding O(n + m) linear scan with O(1) extra space.',
  },
  {
    scenario: 'Strict worst-case latency guarantee / untrusted keys',
    recommended: 'Design A · Sort + Two Pointers',
    tone: 'text-[#1D4ED8]',
    evidence: 'Guarantees O(n log n + m log m); avoids adversarial O(n · m) hash collision attacks.',
  },
  {
    scenario: 'Tight memory budget when inputs may be mutated',
    recommended: 'Design A · In-Place Sort + 2P',
    tone: 'text-[#1D4ED8]',
    evidence: 'Zero hash table or copy arrays needed; only O(log n) sort stack space.',
  },
];

export function ConclusionView({ suite, onNavigate }: ConclusionViewProps) {
  const latestLarge = suite?.rows[suite.rows.length - 1];

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="pb-8 border-b border-[#E2E6EC] max-w-3xl space-y-2.5">
        <p className="text-xs font-medium text-[#6B7280] tracking-wide">
          Evidence-Based Comparison &amp; Justified Recommendation
        </p>
        <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#111827] leading-[1.1]">
          Conclusion &amp; Engineering Trade-offs
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4B5563]">
          Asymptotic Big-O notation tells only half the story. Real runtime data reveals an
          important crossover between cache-friendly contiguous sorting and heap-allocated hash
          tables.
        </p>
      </section>

      {/* Primary Empirical Finding */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#111827]">
            Why Did Sorting Beat Hashing at n = 100,000 in C++?
          </h2>
          <p className="text-sm text-[#374151] leading-relaxed">
            On paper, <strong className="text-[#0F766E]">Hash Set</strong> has superior average
            complexity (<code className="font-mono">Θ(n + m)</code>) compared to{' '}
            <strong className="text-[#1D4ED8]">Sort + Two Pointers</strong> (
            <code className="font-mono">O(n log n + m log m)</code>). Yet in Youssef’s compiled
            C++17 benchmark (<code className="font-mono">results/results.csv</code>), the winner
            flipped between <code className="font-mono">10,000</code> and{' '}
            <code className="font-mono">100,000</code> elements:
          </p>
          <ul className="space-y-2 text-sm text-[#374151] leading-relaxed list-disc pl-5">
            <li>
              At <strong>n = 1,000</strong> and <strong>n = 10,000</strong>, the hash table stays
              small enough for CPU cache, outperforming <code className="font-mono">std::sort</code>{' '}
              by <strong>~24–25%</strong>.
            </li>
            <li>
              At <strong>n = 100,000</strong>, <code className="font-mono">std::unordered_set</code>{' '}
              performs up to 100,000 separate heap node allocations, triggers rehashing (unless{' '}
              <code className="font-mono">reserve()</code> is called), and chases pointers across
              RAM—taking <strong>19.41 ms</strong> versus <strong>13.52 ms</strong> for contiguous{' '}
              <code className="font-mono">std::sort</code> (<strong>1.44× slower</strong>).
            </li>
            <li>
              In our upgraded <code className="font-mono">Intersection.h</code>, we add{' '}
              <code className="font-mono">seen.reserve(small.size())</code> and always hash{' '}
              <code className="font-mono">min(|A|, |B|)</code> to eliminate unnecessary rehashing
              and cut peak memory on asymmetric inputs.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#111827]">
              Repository C++17 Evidence (results.csv)
            </h3>
            <table className="w-full text-xs font-mono border-collapse">
              <thead>
                <tr className="text-[#6B7280] border-b border-[#E2E6EC]">
                  <th className="text-left py-2">Size (n=m)</th>
                  <th className="text-right py-2 text-[#1D4ED8]">Sort + 2P</th>
                  <th className="text-right py-2 text-[#8C1D24]">Hash Set</th>
                </tr>
              </thead>
              <tbody>
                {YOUSSEF_CPP_RESULTS.map((r) => (
                  <tr key={r.n} className="border-b border-[#E2E6EC] last:border-b-0 tabular-nums">
                    <td className="py-2.5 text-[#111827]">{r.label}</td>
                    <td className="py-2.5 text-right font-semibold text-[#1D4ED8]">
                      {r.sortMs.toFixed(3)} ms
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#8C1D24]">
                      {r.hashMs.toFixed(3)} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {latestLarge ? (
            <div className="pt-4 border-t border-[#E2E6EC] text-xs text-[#4B5563] space-y-1">
              <p className="font-semibold text-[#111827]">
                Latest Live Browser Run ({suite?.profileLabel} · {latestLarge.config.label})
              </p>
              <p className="font-mono tabular-nums">
                Sort: {formatMs(latestLarge.sortAvgMs)} · Hash (min):{' '}
                {formatMs(latestLarge.hashAvgMs)}
              </p>
              <p>
                Winner: <strong className="text-[#111827]">{latestLarge.fasterDesign}</strong> (
                {latestLarge.speedupRatio.toFixed(2)}×)
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('benchmarks')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#8C1D24] bg-[#8C1D24]/5 hover:bg-[#8C1D24]/10 rounded-lg transition-colors cursor-pointer"
            >
              <span>Run live benchmark to compare</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Scenario Decision Matrix */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EC]">
          <h2 className="text-base font-semibold text-[#111827]">
            Justified Recommendation — When to Choose Each Design
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] text-xs text-[#4B5563] border-b border-[#E2E6EC]">
                <th className="text-left font-medium px-6 py-3">Workload / Constraint</th>
                <th className="text-left font-medium px-6 py-3">Recommended Design</th>
                <th className="text-left font-medium px-6 py-3">Justification</th>
              </tr>
            </thead>
            <tbody className="text-xs leading-relaxed">
              {DECISION_MATRIX.map((row) => (
                <tr key={row.scenario} className="border-b border-[#E2E6EC] last:border-b-0">
                  <td className="px-6 py-3.5 font-medium text-[#111827]">{row.scenario}</td>
                  <td className={`px-6 py-3.5 font-semibold whitespace-nowrap ${row.tone}`}>
                    {row.recommended}
                  </td>
                  <td className="px-6 py-3.5 text-[#4B5563]">{row.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Final Verdict */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#111827]">Final Recommendation</h2>
        <p className="text-sm text-[#374151] leading-relaxed">
          For the <strong>university workshop ID matching scenario</strong>—where both department
          lists are unsorted and moderate in size (typically hundreds to tens of thousands of
          students)—<strong>upgraded Design B (Hash Set built on the smaller list with reserve())</strong>{' '}
          is the strongest default because it runs in expected linear time{' '}
          <code className="font-mono">Θ(n + m)</code> and minimizes peak memory to{' '}
          <code className="font-mono">O(min(n, m))</code>. If the university scales to{' '}
          <strong>100,000+ records in C++</strong>, requires <strong>sorted output</strong>, or
          needs <strong>strict worst-case latency guarantees</strong>, switch to{' '}
          <strong>Design A (Sort + Two Pointers)</strong>.
        </p>
      </section>
    </div>
  );
}
