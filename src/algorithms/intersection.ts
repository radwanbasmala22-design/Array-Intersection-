export interface AlgorithmMetrics {
  result: number[];
  prepMs: number;
  scanMs: number;
  totalMs: number;
  comparisons: number;
  operations: number;
  hashedSide?: 'A' | 'B';
  auxiliaryPeak: number;
}

export interface SortTraceStep {
  phase: 'init' | 'compare' | 'advance_i' | 'advance_j' | 'match_add' | 'match_skip_dup' | 'done';
  i: number;
  j: number;
  sortedA: number[];
  sortedB: number[];
  result: number[];
  comparisons: number;
  note: string;
}

export interface HashTraceStep {
  phase: 'init' | 'choose_smaller' | 'insert' | 'insert_dup' | 'probe_hit' | 'probe_miss' | 'done';
  hashedLabel: 'A' | 'B';
  buildArray: number[];
  probeArray: number[];
  buildIndex: number;
  probeIndex: number;
  hashSet: number[];
  result: number[];
  operations: number;
  note: string;
}

export interface CorrectnessCase {
  id: string;
  label: string;
  category: 'Standard' | 'Boundary' | 'Duplicates' | 'Signed' | 'Asymmetric';
  a: number[];
  b: number[];
  expected: number[];
  rationale: string;
}

export interface CorrectnessOutcome extends CorrectnessCase {
  sortResult: number[];
  hashResult: number[];
  hashAlwaysAResult: number[];
  passed: boolean;
  sortMs: number;
  hashMs: number;
}

export type BenchmarkProfile =
  | 'ordinary'
  | 'asymmetric'
  | 'highDuplicates'
  | 'disjoint'
  | 'alreadySorted';

export interface BenchmarkSizeConfig {
  label: string;
  n: number;
  m: number;
}

export interface SingleRunTiming {
  run: number;
  sortPrepMs: number;
  sortScanMs: number;
  sortTotalMs: number;
  hashPrepMs: number;
  hashScanMs: number;
  hashTotalMs: number;
  hashAlwaysAPrepMs: number;
  hashAlwaysAScanMs: number;
  hashAlwaysATotalMs: number;
}

export interface BenchmarkSizeResult {
  config: BenchmarkSizeConfig;
  overlapCount: number;
  verifiedMatch: boolean;
  runs: SingleRunTiming[];
  sortAvgMs: number;
  sortPrepAvgMs: number;
  sortScanAvgMs: number;
  sortStdMs: number;
  sortMinMs: number;
  sortMaxMs: number;
  hashAvgMs: number;
  hashPrepAvgMs: number;
  hashScanAvgMs: number;
  hashStdMs: number;
  hashMinMs: number;
  hashMaxMs: number;
  hashAlwaysAAvgMs: number;
  hashAlwaysAPrepAvgMs: number;
  hashAlwaysAScanAvgMs: number;
  sortPeakAux: number;
  hashPeakAux: number;
  hashAlwaysAPeakAux: number;
  fasterDesign: 'Sort + Two Pointers' | 'Hash Set (Smaller)' | 'Tie';
  speedupRatio: number;
}

export interface BenchmarkSuiteResult {
  profile: BenchmarkProfile;
  profileLabel: string;
  seed: number;
  runCount: number;
  executedAt: string;
  environment: string;
  rows: BenchmarkSizeResult[];
}

/**
 * Exact empirical measurements recorded in Youssef's GitHub repository:
 * https://github.com/asaadyoussef14-wq/ArrayIntersection/blob/main/results/results.csv
 * Compiled C++17 (`-O2`), 5 runs averaged, symmetric sizes n = m, uniform [0, 2n], seed 42.
 */
export const YOUSSEF_CPP_RESULTS = [
  { n: 1000, label: '1,000', sortMs: 0.104871, hashMs: 0.084147 },
  { n: 10000, label: '10,000', sortMs: 1.13777, hashMs: 0.920177 },
  { n: 100000, label: '100,000', sortMs: 13.5226, hashMs: 19.4144 },
];

/**
 * Deterministic Mulberry32 PRNG for reproducible input datasets.
 */
export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/**
 * Parses integer IDs from free-form text (comma, space, semicolon, or newline separated).
 */
export function parseIntegerList(raw: string): number[] {
  const matches = raw.match(/-?\d+/g);
  if (!matches) return [];
  return matches.map((m) => Number.parseInt(m, 10)).filter((v) => Number.isSafeInteger(v));
}

/**
 * Design A: Transform-and-Conquer — Sort + Two Pointers
 * Sorts copies of both arrays in ascending numerical order, then performs a linear
 * synchronized scan with duplicate suppression.
 * Note: JavaScript's Array.prototype.sort uses Timsort — O(n log n) worst case, O(n) on
 * already-sorted input. We sort copies so caller input arrays remain unmutated.
 */
export function sortTwoPointers(a: number[], b: number[]): AlgorithmMetrics {
  const t0 = performance.now();
  const sortedA = a.slice().sort((x, y) => x - y);
  const sortedB = b.slice().sort((x, y) => x - y);
  const t1 = performance.now();

  const result: number[] = [];
  let i = 0;
  let j = 0;
  let comparisons = 0;

  while (i < sortedA.length && j < sortedB.length) {
    comparisons++;
    if (sortedA[i] < sortedB[j]) {
      i++;
    } else if (sortedA[i] > sortedB[j]) {
      j++;
    } else {
      if (result.length === 0 || result[result.length - 1] !== sortedA[i]) {
        result.push(sortedA[i]);
      }
      i++;
      j++;
    }
  }
  const t2 = performance.now();

  return {
    result,
    prepMs: t1 - t0,
    scanMs: t2 - t1,
    totalMs: t2 - t0,
    comparisons,
    operations: comparisons,
    auxiliaryPeak: sortedA.length + sortedB.length,
  };
}

/**
 * Design B (Upgraded): Space-Time Trade-off — Hash Set on the SMALLER array
 * Guarantees O(min(n, m)) auxiliary hash-table memory and avoids building a huge set
 * when one list is much shorter than the other (n >> m or m >> n).
 */
export function hashSetSmaller(a: number[], b: number[]): AlgorithmMetrics {
  const buildFromA = a.length <= b.length;
  const small = buildFromA ? a : b;
  const large = buildFromA ? b : a;

  const t0 = performance.now();
  const seen = new Set<number>();
  let operations = 0;
  for (let i = 0; i < small.length; i++) {
    seen.add(small[i]);
    operations++;
  }
  const t1 = performance.now();

  const result: number[] = [];
  for (let j = 0; j < large.length; j++) {
    const val = large[j];
    operations++;
    if (seen.delete(val)) {
      result.push(val);
    }
  }
  const t2 = performance.now();

  return {
    result,
    prepMs: t1 - t0,
    scanMs: t2 - t1,
    totalMs: t2 - t0,
    comparisons: 0,
    operations,
    hashedSide: buildFromA ? 'A' : 'B',
    auxiliaryPeak: seen.size === 0 ? small.length : Math.max(small.length, seen.size),
  };
}

/**
 * Original Design B baseline (Youssef's initial repo):
 * Always builds the hash set from Array A, regardless of whether |A| > |B|.
 * Included strictly for apples-to-apples ablation on asymmetric inputs.
 */
export function hashSetAlwaysA(a: number[], b: number[]): AlgorithmMetrics {
  const t0 = performance.now();
  const seen = new Set<number>();
  let operations = 0;
  for (let i = 0; i < a.length; i++) {
    seen.add(a[i]);
    operations++;
  }
  const t1 = performance.now();

  const result: number[] = [];
  for (let j = 0; j < b.length; j++) {
    const val = b[j];
    operations++;
    if (seen.delete(val)) {
      result.push(val);
    }
  }
  const t2 = performance.now();

  return {
    result,
    prepMs: t1 - t0,
    scanMs: t2 - t1,
    totalMs: t2 - t0,
    comparisons: 0,
    operations,
    hashedSide: 'A',
    auxiliaryPeak: a.length,
  };
}

/**
 * Bonus Design C: Sort Smaller + Binary Search (Decrease-and-Conquer)
 * Sorts & deduplicates the SMALLER list (length k = min(n, m)), then performs binary
 * search for each element of the larger list, marking matched slots as used so every
 * common ID is returned exactly once.
 * Time: O((n + m) log min(n, m)) — strictly faster asymptotically than O(n log n + m log m)
 * when one list is much smaller than the other, while avoiding hash-table collisions.
 */
export function sortBinarySearch(a: number[], b: number[]): AlgorithmMetrics {
  const sortA = a.length <= b.length;
  const small = sortA ? a : b;
  const large = sortA ? b : a;

  const t0 = performance.now();
  const sortedSmall = small.slice().sort((x, y) => x - y);
  // Compact duplicates in-place into uniqueSmall
  const uniqueSmall: number[] = [];
  for (let i = 0; i < sortedSmall.length; i++) {
    if (i === 0 || sortedSmall[i] !== sortedSmall[i - 1]) {
      uniqueSmall.push(sortedSmall[i]);
    }
  }
  const used = new Uint8Array(uniqueSmall.length);
  const t1 = performance.now();

  const result: number[] = [];
  let comparisons = 0;
  for (let j = 0; j < large.length; j++) {
    const target = large[j];
    let lo = 0;
    let hi = uniqueSmall.length - 1;
    while (lo <= hi) {
      comparisons++;
      const mid = (lo + hi) >>> 1;
      const midVal = uniqueSmall[mid];
      if (midVal === target) {
        if (used[mid] === 0) {
          used[mid] = 1;
          result.push(target);
        }
        break;
      } else if (midVal < target) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
  }
  const t2 = performance.now();

  return {
    result,
    prepMs: t1 - t0,
    scanMs: t2 - t1,
    totalMs: t2 - t0,
    comparisons,
    operations: comparisons,
    hashedSide: sortA ? 'A' : 'B',
    auxiliaryPeak: uniqueSmall.length + used.length,
  };
}

export interface HashBucketSlot {
  bucket: number;
  keys: { value: number; matched: boolean }[];
}

export interface HashBucketSimulation {
  bucketCount: number;
  hashedLabel: 'A' | 'B';
  uniqueInserted: number;
  collisionCount: number;
  loadFactor: number;
  maxChain: number;
  buckets: HashBucketSlot[];
}

/**
 * Deterministic separate-chaining hash bucket visualizer.
 * Shows real bucket distribution, collision chains, load factor α, and matched/erased keys.
 */
export function simulateHashBuckets(
  a: number[],
  b: number[],
  bucketCount = 8,
  maxPreview = 28
): HashBucketSimulation {
  const slicedA = a.slice(0, maxPreview);
  const slicedB = b.slice(0, maxPreview);
  const buildFromA = slicedA.length <= slicedB.length;
  const small = buildFromA ? slicedA : slicedB;
  const large = buildFromA ? slicedB : slicedA;

  const probeSet = new Set(large);
  const uniqueSmall = Array.from(new Set(small));

  const buckets: HashBucketSlot[] = Array.from({ length: bucketCount }, (_, i) => ({
    bucket: i,
    keys: [],
  }));

  let collisionCount = 0;
  for (const val of uniqueSmall) {
    const idx = ((val % bucketCount) + bucketCount) % bucketCount;
    if (buckets[idx].keys.length > 0) collisionCount++;
    buckets[idx].keys.push({ value: val, matched: probeSet.has(val) });
  }

  const maxChain = buckets.reduce((mx, slot) => Math.max(mx, slot.keys.length), 0);

  return {
    bucketCount,
    hashedLabel: buildFromA ? 'A' : 'B',
    uniqueInserted: uniqueSmall.length,
    collisionCount,
    loadFactor: uniqueSmall.length / Math.max(1, bucketCount),
    maxChain,
    buckets,
  };
}

/**
 * Verifies exact set equality between two outputs, independent of element order,
 * and confirms neither output contains duplicate values.
 */
export function verifySameIntersectionSet(first: number[], second: number[]): boolean {
  const uniqueFirst = new Set(first);
  const uniqueSecond = new Set(second);
  if (uniqueFirst.size !== first.length || uniqueSecond.size !== second.length) {
    return false;
  }
  if (uniqueFirst.size !== uniqueSecond.size) return false;
  for (const v of uniqueFirst) {
    if (!uniqueSecond.has(v)) return false;
  }
  return true;
}

/**
 * Generates step-by-step trace for Design A (Sort + Two Pointers).
 */
export function traceSortTwoPointers(a: number[], b: number[], maxItems = 24): SortTraceStep[] {
  const sortedA = a.slice(0, maxItems).sort((x, y) => x - y);
  const sortedB = b.slice(0, maxItems).sort((x, y) => x - y);
  const steps: SortTraceStep[] = [];
  const result: number[] = [];
  let i = 0;
  let j = 0;
  let comparisons = 0;

  steps.push({
    phase: 'init',
    i: 0,
    j: 0,
    sortedA,
    sortedB,
    result: [],
    comparisons: 0,
    note: `Sorted copies created: |A| = ${sortedA.length}, |B| = ${sortedB.length}. Initialize pointers i = 0 and j = 0.`,
  });

  while (i < sortedA.length && j < sortedB.length) {
    comparisons++;
    const ai = sortedA[i];
    const bj = sortedB[j];

    if (ai < bj) {
      steps.push({
        phase: 'advance_i',
        i,
        j,
        sortedA,
        sortedB,
        result: [...result],
        comparisons,
        note: `A[${i}] (${ai}) < B[${j}] (${bj}) — advance i to ${i + 1}.`,
      });
      i++;
    } else if (ai > bj) {
      steps.push({
        phase: 'advance_j',
        i,
        j,
        sortedA,
        sortedB,
        result: [...result],
        comparisons,
        note: `A[${i}] (${ai}) > B[${j}] (${bj}) — advance j to ${j + 1}.`,
      });
      j++;
    } else if (result.length === 0 || result[result.length - 1] !== ai) {
      result.push(ai);
      steps.push({
        phase: 'match_add',
        i,
        j,
        sortedA,
        sortedB,
        result: [...result],
        comparisons,
        note: `Match! A[${i}] = B[${j}] = ${ai}. Append ${ai} to R, then advance both i and j.`,
      });
      i++;
      j++;
    } else {
      steps.push({
        phase: 'match_skip_dup',
        i,
        j,
        sortedA,
        sortedB,
        result: [...result],
        comparisons,
        note: `Match on duplicate ${ai} (already last element of R). Skip append, advance both i and j.`,
      });
      i++;
      j++;
    }
  }

  steps.push({
    phase: 'done',
    i,
    j,
    sortedA,
    sortedB,
    result: [...result],
    comparisons,
    note: `Scan finished after ${comparisons} comparisons. Unique intersection: {${result.join(', ')}}.`,
  });

  return steps;
}

/**
 * Generates step-by-step trace for Design B (Hash Set on smaller array).
 */
export function traceHashSetSmaller(a: number[], b: number[], maxItems = 24): HashTraceStep[] {
  const slicedA = a.slice(0, maxItems);
  const slicedB = b.slice(0, maxItems);
  const buildFromA = slicedA.length <= slicedB.length;
  const hashedLabel: 'A' | 'B' = buildFromA ? 'A' : 'B';
  const buildArray = buildFromA ? slicedA : slicedB;
  const probeArray = buildFromA ? slicedB : slicedA;

  const steps: HashTraceStep[] = [];
  const hashSet = new Set<number>();
  const result: number[] = [];
  let operations = 0;

  steps.push({
    phase: 'choose_smaller',
    hashedLabel,
    buildArray,
    probeArray,
    buildIndex: -1,
    probeIndex: -1,
    hashSet: [],
    result: [],
    operations: 0,
    note: `|A| = ${slicedA.length}, |B| = ${slicedB.length}. Select ${hashedLabel} (smaller or equal) to build the hash set for O(min(n, m)) space.`,
  });

  for (let i = 0; i < buildArray.length; i++) {
    const val = buildArray[i];
    operations++;
    const existed = hashSet.has(val);
    hashSet.add(val);
    steps.push({
      phase: existed ? 'insert_dup' : 'insert',
      hashedLabel,
      buildArray,
      probeArray,
      buildIndex: i,
      probeIndex: -1,
      hashSet: Array.from(hashSet),
      result: [...result],
      operations,
      note: existed
        ? `Insert ${hashedLabel}[${i}] = ${val} — already present in hash set S (ignored).`
        : `Insert ${hashedLabel}[${i}] = ${val} into hash set S. |S| = ${hashSet.size}.`,
    });
  }

  for (let j = 0; j < probeArray.length; j++) {
    const val = probeArray[j];
    operations++;
    const otherLabel = hashedLabel === 'A' ? 'B' : 'A';
    if (hashSet.delete(val)) {
      result.push(val);
      steps.push({
        phase: 'probe_hit',
        hashedLabel,
        buildArray,
        probeArray,
        buildIndex: -1,
        probeIndex: j,
        hashSet: Array.from(hashSet),
        result: [...result],
        operations,
        note: `Probe ${otherLabel}[${j}] = ${val} — HIT! Append ${val} to R and erase from S so duplicates are never emitted twice.`,
      });
    } else {
      steps.push({
        phase: 'probe_miss',
        hashedLabel,
        buildArray,
        probeArray,
        buildIndex: -1,
        probeIndex: j,
        hashSet: Array.from(hashSet),
        result: [...result],
        operations,
        note: `Probe ${otherLabel}[${j}] = ${val} — miss (not in S, or already matched & erased).`,
      });
    }
  }

  steps.push({
    phase: 'done',
    hashedLabel,
    buildArray,
    probeArray,
    buildIndex: -1,
    probeIndex: -1,
    hashSet: Array.from(hashSet),
    result: [...result],
    operations,
    note: `Finished in ${operations} hash operations. Unique intersection: {${result.join(', ')}}.`,
  });

  return steps;
}

export const CORRECTNESS_CASES: CorrectnessCase[] = [
  {
    id: 'spec-example',
    label: 'Handbook Example',
    category: 'Standard',
    a: [1, 4, 4, 7],
    b: [4, 2, 7, 7],
    expected: [4, 7],
    rationale: 'Official Project 09 specification example with duplicates in both lists.',
  },
  {
    id: 'empty-a',
    label: 'Empty List A',
    category: 'Boundary',
    a: [],
    b: [1, 2, 3],
    expected: [],
    rationale: 'Either input array may be empty; output must be empty.',
  },
  {
    id: 'empty-b',
    label: 'Empty List B',
    category: 'Boundary',
    a: [10, 20, 30],
    b: [],
    expected: [],
    rationale: 'Symmetric empty-input check for department B.',
  },
  {
    id: 'both-empty',
    label: 'Both Lists Empty',
    category: 'Boundary',
    a: [],
    b: [],
    expected: [],
    rationale: 'Degenerate zero-length case (n = 0, m = 0).',
  },
  {
    id: 'single-match',
    label: 'Single Element Match',
    category: 'Boundary',
    a: [42],
    b: [42],
    expected: [42],
    rationale: 'Smallest non-empty matching lists (n = 1, m = 1).',
  },
  {
    id: 'disjoint',
    label: 'Disjoint Lists',
    category: 'Standard',
    a: [1, 3, 5, 7],
    b: [2, 4, 6, 8],
    expected: [],
    rationale: 'No common IDs; ensures no false positives.',
  },
  {
    id: 'all-duplicates',
    label: 'All Same Value',
    category: 'Duplicates',
    a: [5, 5, 5, 5, 5],
    b: [5, 5, 5],
    expected: [5],
    rationale: 'Each common ID must appear exactly once despite heavy repetition.',
  },
  {
    id: 'multi-duplicates',
    label: 'Heavy Mixed Duplicates',
    category: 'Duplicates',
    a: [9, 2, 9, 2, 4, 4, 4, 1],
    b: [4, 4, 2, 2, 2, 9, 9, 8],
    expected: [2, 4, 9],
    rationale: 'Multiple repeated common values mixed with unique non-common IDs.',
  },
  {
    id: 'negatives-zero',
    label: 'Negative IDs & Zero',
    category: 'Signed',
    a: [-10, -1, 0, 5, -1],
    b: [0, -1, -10, 99],
    expected: [-10, -1, 0],
    rationale: 'Signed integer sorting (numeric, not lexicographic) and hash handling.',
  },
  {
    id: 'extremes',
    label: '32-bit INT Bounds',
    category: 'Signed',
    a: [-2147483648, 0, 2147483647],
    b: [2147483647, -2147483648, 123],
    expected: [-2147483648, 2147483647],
    rationale: 'Validates no integer subtraction overflow in comparator or hash collisions.',
  },
  {
    id: 'asymmetric-subset',
    label: 'Asymmetric Subset',
    category: 'Asymmetric',
    a: [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
    b: [7, 2, 7],
    expected: [2, 7],
    rationale: 'Confirms Design B hashes smaller list B (|B|=3) rather than A (|A|=10).',
  },
  {
    id: 'reverse-sorted',
    label: 'Reverse Ordered Inputs',
    category: 'Standard',
    a: [50, 40, 30, 20, 10],
    b: [60, 40, 20, 5],
    expected: [20, 40],
    rationale: 'Checks proper ordering when both inputs start descending.',
  },
];

export function runCorrectnessSuite(): CorrectnessOutcome[] {
  return CORRECTNESS_CASES.map((tc) => {
    const sortRes = sortTwoPointers(tc.a, tc.b);
    const hashRes = hashSetSmaller(tc.a, tc.b);
    const hashBaseRes = hashSetAlwaysA(tc.a, tc.b);

    const passed =
      verifySameIntersectionSet(sortRes.result, tc.expected) &&
      verifySameIntersectionSet(hashRes.result, tc.expected) &&
      verifySameIntersectionSet(hashBaseRes.result, tc.expected);

    return {
      ...tc,
      sortResult: [...sortRes.result].sort((x, y) => x - y),
      hashResult: [...hashRes.result].sort((x, y) => x - y),
      hashAlwaysAResult: [...hashBaseRes.result].sort((x, y) => x - y),
      passed,
      sortMs: sortRes.totalMs,
      hashMs: hashRes.totalMs,
    };
  });
}

export const BENCHMARK_PROFILES: Record<
  BenchmarkProfile,
  { label: string; description: string; sizes: BenchmarkSizeConfig[] }
> = {
  ordinary: {
    label: 'Symmetric Ordinary',
    description: 'Random unsorted IDs in [0, 2n], matching Youssef’s original C++ test distribution.',
    sizes: [
      { label: '1,000 × 1,000', n: 1000, m: 1000 },
      { label: '10,000 × 10,000', n: 10000, m: 10000 },
      { label: '100,000 × 100,000', n: 100000, m: 100000 },
    ],
  },
  asymmetric: {
    label: 'Asymmetric (n ≫ m)',
    description: 'Large list A with compact list B — highlights O(min(n, m)) smaller-array hashing advantage.',
    sizes: [
      { label: '5,000 × 50', n: 5000, m: 50 },
      { label: '50,000 × 200', n: 50000, m: 200 },
      { label: '150,000 × 500', n: 150000, m: 500 },
    ],
  },
  highDuplicates: {
    label: 'High Duplicates',
    description: 'IDs drawn from a narrow domain [0, 250] causing massive repetition across both lists.',
    sizes: [
      { label: '1,000 × 1,000', n: 1000, m: 1000 },
      { label: '10,000 × 10,000', n: 10000, m: 10000 },
      { label: '100,000 × 100,000', n: 100000, m: 100000 },
    ],
  },
  disjoint: {
    label: 'Disjoint Worst-Match',
    description: 'Even IDs in A and odd IDs in B — zero intersection, forcing full traversal of every element.',
    sizes: [
      { label: '1,000 × 1,000', n: 1000, m: 1000 },
      { label: '10,000 × 10,000', n: 10000, m: 10000 },
      { label: '100,000 × 100,000', n: 100000, m: 100000 },
    ],
  },
  alreadySorted: {
    label: 'Already Sorted',
    description: 'Pre-sorted ascending inputs — favors adaptive Timsort inside Design A.',
    sizes: [
      { label: '1,000 × 1,000', n: 1000, m: 1000 },
      { label: '10,000 × 10,000', n: 10000, m: 10000 },
      { label: '100,000 × 100,000', n: 100000, m: 100000 },
    ],
  },
};

export function generateDatasetPair(
  profile: BenchmarkProfile,
  n: number,
  m: number,
  seed: number
): { a: number[]; b: number[] } {
  const rng = createSeededRng(seed);
  const a = new Array<number>(n);
  const b = new Array<number>(m);
  const maxDim = Math.max(n, m, 1);

  switch (profile) {
    case 'ordinary': {
      const upper = 2 * maxDim;
      for (let i = 0; i < n; i++) a[i] = randInt(rng, 0, upper);
      for (let j = 0; j < m; j++) b[j] = randInt(rng, 0, upper);
      break;
    }
    case 'asymmetric': {
      const upper = Math.max(m * 4, 1000);
      for (let i = 0; i < n; i++) a[i] = randInt(rng, 0, upper);
      for (let j = 0; j < m; j++) b[j] = randInt(rng, 0, upper);
      break;
    }
    case 'highDuplicates': {
      for (let i = 0; i < n; i++) a[i] = randInt(rng, 0, 250);
      for (let j = 0; j < m; j++) b[j] = randInt(rng, 0, 250);
      break;
    }
    case 'disjoint': {
      for (let i = 0; i < n; i++) a[i] = randInt(rng, 0, maxDim) * 2;
      for (let j = 0; j < m; j++) b[j] = randInt(rng, 0, maxDim) * 2 + 1;
      break;
    }
    case 'alreadySorted': {
      const upper = 2 * maxDim;
      for (let i = 0; i < n; i++) a[i] = randInt(rng, 0, upper);
      for (let j = 0; j < m; j++) b[j] = randInt(rng, 0, upper);
      a.sort((x, y) => x - y);
      b.sort((x, y) => x - y);
      break;
    }
  }
  return { a, b };
}

function stats(values: number[]) {
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance =
    values.reduce((s, v) => s + (v - mean) * (v - mean), 0) / Math.max(1, values.length);
  return {
    mean,
    std: Math.sqrt(variance),
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

export function detectEnvironmentString(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown runtime';
  const cores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? `${navigator.hardwareConcurrency} logical CPU cores`
      : 'CPU cores unavailable';
  let engine = 'Browser JS Engine';
  if (ua.includes('Chrome')) engine = 'Chromium / V8';
  else if (ua.includes('Firefox')) engine = 'Firefox / SpiderMonkey';
  else if (ua.includes('Safari')) engine = 'Safari / JavaScriptCore';
  return `${engine} · ${cores}`;
}

/**
 * Executes a fair benchmark suite:
 * - Identical generated inputs passed to every design
 * - Data generation strictly OUTSIDE timing blocks
 * - Warm-up call per size to reduce JIT cold-start noise
 * - Verifies exact output set equality BEFORE recording times
 * - Records every individual run plus average, std dev, min, max, and phase splits
 */
export function runBenchmarkSuite(
  profile: BenchmarkProfile = 'ordinary',
  runCount = 5,
  seed = 42
): BenchmarkSuiteResult {
  const spec = BENCHMARK_PROFILES[profile];
  const rows: BenchmarkSizeResult[] = [];

  for (let sIdx = 0; sIdx < spec.sizes.length; sIdx++) {
    const config = spec.sizes[sIdx];
    const { a, b } = generateDatasetPair(profile, config.n, config.m, seed + sIdx * 997);

    // Warm-up & correctness verification gate
    const warmSort = sortTwoPointers(a, b);
    const warmHash = hashSetSmaller(a, b);
    const warmBase = hashSetAlwaysA(a, b);
    const verifiedMatch =
      verifySameIntersectionSet(warmSort.result, warmHash.result) &&
      verifySameIntersectionSet(warmSort.result, warmBase.result);

    const runs: SingleRunTiming[] = [];
    for (let r = 0; r < runCount; r++) {
      // Alternate execution order slightly across runs to minimize GC/cache ordering bias
      const rSort = r % 2 === 0 ? sortTwoPointers(a, b) : null;
      const rHash = hashSetSmaller(a, b);
      const rBase = hashSetAlwaysA(a, b);
      const rSortFinal = rSort ?? sortTwoPointers(a, b);

      runs.push({
        run: r + 1,
        sortPrepMs: rSortFinal.prepMs,
        sortScanMs: rSortFinal.scanMs,
        sortTotalMs: rSortFinal.totalMs,
        hashPrepMs: rHash.prepMs,
        hashScanMs: rHash.scanMs,
        hashTotalMs: rHash.totalMs,
        hashAlwaysAPrepMs: rBase.prepMs,
        hashAlwaysAScanMs: rBase.scanMs,
        hashAlwaysATotalMs: rBase.totalMs,
      });
    }

    const sTotal = stats(runs.map((x) => x.sortTotalMs));
    const sPrep = stats(runs.map((x) => x.sortPrepMs));
    const sScan = stats(runs.map((x) => x.sortScanMs));

    const hTotal = stats(runs.map((x) => x.hashTotalMs));
    const hPrep = stats(runs.map((x) => x.hashPrepMs));
    const hScan = stats(runs.map((x) => x.hashScanMs));

    const bTotal = stats(runs.map((x) => x.hashAlwaysATotalMs));
    const bPrep = stats(runs.map((x) => x.hashAlwaysAPrepMs));
    const bScan = stats(runs.map((x) => x.hashAlwaysAScanMs));

    const diffRatio =
      Math.max(sTotal.mean, hTotal.mean) / Math.max(0.0001, Math.min(sTotal.mean, hTotal.mean));
    let fasterDesign: BenchmarkSizeResult['fasterDesign'] = 'Tie';
    if (hTotal.mean < sTotal.mean * 0.98) fasterDesign = 'Hash Set (Smaller)';
    else if (sTotal.mean < hTotal.mean * 0.98) fasterDesign = 'Sort + Two Pointers';

    rows.push({
      config,
      overlapCount: warmSort.result.length,
      verifiedMatch,
      runs,
      sortAvgMs: sTotal.mean,
      sortPrepAvgMs: sPrep.mean,
      sortScanAvgMs: sScan.mean,
      sortStdMs: sTotal.std,
      sortMinMs: sTotal.min,
      sortMaxMs: sTotal.max,
      hashAvgMs: hTotal.mean,
      hashPrepAvgMs: hPrep.mean,
      hashScanAvgMs: hScan.mean,
      hashStdMs: hTotal.std,
      hashMinMs: hTotal.min,
      hashMaxMs: hTotal.max,
      hashAlwaysAAvgMs: bTotal.mean,
      hashAlwaysAPrepAvgMs: bPrep.mean,
      hashAlwaysAScanAvgMs: bScan.mean,
      sortPeakAux: config.n + config.m,
      hashPeakAux: Math.min(config.n, config.m),
      hashAlwaysAPeakAux: config.n,
      fasterDesign,
      speedupRatio: diffRatio,
    });
  }

  return {
    profile,
    profileLabel: spec.label,
    seed,
    runCount,
    executedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    environment: detectEnvironmentString(),
    rows,
  };
}

export function formatMs(val: number): string {
  if (val < 0.01) return `${val.toFixed(4)} ms`;
  if (val < 1) return `${val.toFixed(3)} ms`;
  return `${val.toFixed(2)} ms`;
}

export function benchmarkToCsv(suite: BenchmarkSuiteResult): string {
  const header = [
    'profile',
    'size_label',
    'n',
    'm',
    'overlap_count',
    'verified',
    'sort_avg_ms',
    'sort_prep_ms',
    'sort_scan_ms',
    'sort_std_ms',
    'hash_smaller_avg_ms',
    'hash_smaller_prep_ms',
    'hash_smaller_scan_ms',
    'hash_smaller_std_ms',
    'hash_always_a_avg_ms',
    'sort_peak_aux_elems',
    'hash_smaller_peak_aux_elems',
    'faster_design',
  ].join(',');

  const lines = suite.rows.map((r) =>
    [
      `"${suite.profileLabel}"`,
      `"${r.config.label}"`,
      r.config.n,
      r.config.m,
      r.overlapCount,
      r.verifiedMatch,
      r.sortAvgMs.toFixed(5),
      r.sortPrepAvgMs.toFixed(5),
      r.sortScanAvgMs.toFixed(5),
      r.sortStdMs.toFixed(5),
      r.hashAvgMs.toFixed(5),
      r.hashPrepAvgMs.toFixed(5),
      r.hashScanAvgMs.toFixed(5),
      r.hashStdMs.toFixed(5),
      r.hashAlwaysAAvgMs.toFixed(5),
      r.sortPeakAux,
      r.hashPeakAux,
      `"${r.fasterDesign}"`,
    ].join(',')
  );

  return [header, ...lines].join('\n');
}
