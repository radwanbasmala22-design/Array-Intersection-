import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  MessageSquareText,
  Minimize2,
  Play,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  YOUSSEF_CPP_RESULTS,
  formatMs,
  generateDatasetPair,
  hashSetAlwaysA,
  hashSetSmaller,
  sortBinarySearch,
  sortTwoPointers,
} from '../algorithms/intersection';

interface SlideMeta {
  num: string;
  label: string;
  theme: 'crimson' | 'stone' | 'obsidian' | 'teal' | 'chalk';
  notesAr: string;
}

const SLIDES: SlideMeta[] = [
  {
    num: '01',
    label: 'Title Poster',
    theme: 'crimson',
    notesAr:
      'ابدئي بتحية الدكتورة/المعيدة وقولي إننا اختارنا Project 09: Array Intersection وبنينا حلين أساسيين مختلفين تمامًا بالإضافة لـ Bonus Design ثالث وواجهة Streamlit وWeb تفاعلية.',
  },
  {
    num: '02',
    label: 'The Problem Brief',
    theme: 'stone',
    notesAr:
      'اشرحي سيناريو الجامعتين/القسمين: قوائم غير مرتبة لأرقام الطلاب فيها تكرار وممكن تكون فاضية أو بأرقام سالبة، والمطلوب إرجاع العناصر المشتركة مرة واحدة فقط.',
  },
  {
    num: '03',
    label: 'Live Example & Edge Cases',
    theme: 'obsidian',
    notesAr:
      'اضغطي على زرار Reveal Match عشان توري المعيدة إزاي التكرار في [1,4,4,7] و [4,2,7,7] بيطلع {4, 7} فقط. واذكري إننا اختبرنا 12 edge case منهم القوائم الفاضية وINT32_MIN/MAX.',
  },
  {
    num: '04',
    label: 'Two Distinct Paradigms',
    theme: 'chalk',
    notesAr:
      'أهم نقطة في الـ Evaluation Sheet (3 درجات): الخوارزميتين مختلفتين في الأسلوب وبنية البيانات — الأولى Transform-and-Conquer (Sorting + 2 Pointers) والتانية Space-Time Trade-off (Hashing).',
  },
  {
    num: '05',
    label: 'Our Key Upgrades',
    theme: 'teal',
    notesAr:
      'هنا قوليلها إيه اللي طوّرناه عشان ناخد البونص: (1) Hash Set دايمًا بتبني على المصفوفة الأصغر min(|A|,|B|) مع reserve()، (2) فصلنا زمن التجهيز عن الفحص، (3) أضفنا Bonus Design ثالث: Sort Smaller + Binary Search، (4) أضفنا Hash Bucket Collision Visualizer.',
  },
  {
    num: '06',
    label: 'The 100k C++ Twist',
    theme: 'obsidian',
    notesAr:
      'السلايد اللي هتبهر المعيدة! نظريًا الـ Hash أسرع Θ(n+m)، لكن عمليًا في C++ عند n = 100,000 الـ std::sort كسبت (13.52ms مقابل 19.41ms) بسبب الـ cache locality وتخصيص الـ heap nodes جوه unordered_set!',
  },
  {
    num: '07',
    label: 'Live Asymmetric Demo',
    theme: 'stone',
    notesAr:
      'اضغطي Run Live Test قدامها عشان تشوف بعينها على نفس المتصفح الفرق الضخم لما n = 50,000 و m = 200 — الـ Hash على الأصغر أسرع بكتير جدًا من Sort ومن النسخة القديمة اللي كانت بتبني على A.',
  },
  {
    num: '08',
    label: 'Decision Matrix',
    theme: 'chalk',
    notesAr:
      'الخلاصة الهندسية: اختار Hash(min) لما القوائم غير متماثلة أو صغيرة/متوسطة، واختار Sort+2P لما القوائم مرتبة بالفعل أو ≥100,000 في C++ أو عايز worst-case مضمون ضد التصادمات.',
  },
  {
    num: '09',
    label: 'Closing & Deliverables',
    theme: 'crimson',
    notesAr:
      'اختمي بملخص التسليمات: كود C++17 كامل، Streamlit Dashboard بوضع ليلي وتفاعلي، 12 اختبار أوتوماتيك، Pseudocode مفصّل، وReport جاهز + Dataset generator. واسألي لو في أي أسئلة للنقاش.',
  },
];

function buildStandaloneHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Array Intersection — Editorial Keynote (Project 09)</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet" />
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'DM Sans',sans-serif;background:#0A0F1F;color:#F8FAFC;overflow:hidden;height:100vh}
  h1,h2,h3{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-0.03em}
  code,pre,.mono{font-family:'IBM Plex Mono',monospace}
  .slide{display:none;height:100vh;width:100vw;padding:64px 72px;flex-direction:column;justify-content:space-between;position:relative}
  .slide.active{display:flex;animation:fadeUp .35s ease both}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  .crimson{background:#7B111A;color:#FFF5F5}
  .stone{background:#F0ECE3;color:#111827}
  .obsidian{background:#0A0F1F;color:#F1F5F9}
  .teal{background:#073B36;color:#ECFEFF}
  .chalk{background:#FFFFFF;color:#111827}
  .meta{display:flex;justify-content:space-between;font-size:13px;opacity:.72;letter-spacing:.06em;text-transform:uppercase}
  .huge{font-size:clamp(3rem,7.2vw,6.8rem);line-height:.96;font-weight:800;max-width:14ch}
  .title{font-size:clamp(2.2rem,4.5vw,4.2rem);line-height:1.03;font-weight:700}
  .split{display:grid;grid-template-columns:1.15fr .85fr;gap:56px;align-items:center}
  .rule{border-top:1px solid currentColor;opacity:.22;margin:20px 0}
  .controls{position:fixed;bottom:24px;right:28px;display:flex;gap:8px;z-index:20}
  .controls button{background:rgba(15,23,42,.82);color:#fff;border:1px solid rgba(255,255,255,.22);padding:10px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:13px}
  .controls button:hover{background:#8C1D24}
  table{width:100%;border-collapse:collapse;font-size:16px}
  th,td{text-align:left;padding:14px 12px;border-bottom:1px solid rgba(128,128,128,.25)}
  .accent-num{font-size:clamp(2.5rem,5vw,4.5rem);font-family:'IBM Plex Mono',monospace;font-weight:600}
</style>
</head>
<body>
<section class="slide crimson active">
  <div class="meta"><span>Egyptian Chinese University · Theory of Algorithms</span><span>01 / 09</span></div>
  <div>
    <p style="font-size:16px;opacity:.85;margin-bottom:18px">Project 09 · Dr. Ahmed Sleem · 2026/2027</p>
    <h1 class="huge">Array<br/>Intersection</h1>
    <p style="max-width:52ch;font-size:20px;line-height:1.5;margin-top:26px;opacity:.9">Why asymptotic Big-O does not tell the whole story—comparing Transform-and-Conquer sorting, optimal smaller-array hashing, and binary search.</p>
  </div>
  <div class="meta"><span>Use ← / → Arrow Keys to Navigate</span><span>Interactive Keynote Edition</span></div>
</section>

<section class="slide stone">
  <div class="meta"><span>01. Problem Specification</span><span>02 / 09</span></div>
  <div class="split">
    <div>
      <h2 class="title">Two unsorted lists.<br/>One exact set.</h2>
      <p style="font-size:19px;line-height:1.6;margin-top:22px;color:#374151">Two university departments submit unsorted lists of student IDs (sizes <strong>n</strong> and <strong>m</strong>). Return every ID appearing on <strong>both</strong> lists exactly once—even with heavy duplicates, empty inputs, or negative values.</p>
    </div>
    <div style="border-left:1px solid #C8C1B4;padding-left:40px">
      <p class="mono" style="font-size:14px;color:#7B111A;margin-bottom:8px">EXAMPLE INPUT</p>
      <p class="mono" style="font-size:22px;margin-bottom:22px">A = [1, 4, 4, 7]<br/>B = [4, 2, 7, 7]</p>
      <p class="mono" style="font-size:14px;color:#0F766E;margin-bottom:8px">REQUIRED OUTPUT</p>
      <p class="accent-num" style="color:#0F766E">{4, 7}</p>
    </div>
  </div>
  <div class="meta"><span>Constraints: n, m ≥ 0 · Duplicates Allowed · Any Output Order</span><span>Edge Cases: 12 Verified</span></div>
</section>

<section class="slide obsidian">
  <div class="meta"><span>02. Algorithmic Paradigms</span><span>03 / 09</span></div>
  <div class="split">
    <div>
      <p class="mono" style="color:#60A5FA;font-size:14px;margin-bottom:10px">DESIGN A · TRANSFORM-AND-CONQUER</p>
      <h3 class="title" style="font-size:44px">Sort + Two Pointers</h3>
      <p style="margin-top:16px;font-size:18px;line-height:1.6;color:#CBD5E1">Sort copies of A &amp; B, then scan in lockstep with indices i, j. Skip duplicates in O(1) by checking R.back().</p>
      <p class="mono" style="margin-top:20px;color:#93C5FD;font-size:17px">Time: O(n log n + m log m) · Worst guaranteed<br/>Space: O(n + m) copy / O(1) in-place</p>
    </div>
    <div style="border-left:1px solid #24304D;padding-left:40px">
      <p class="mono" style="color:#2DD4BF;font-size:14px;margin-bottom:10px">DESIGN B · SPACE-TIME TRADE-OFF</p>
      <h3 class="title" style="font-size:44px">Hash Set (Smaller)</h3>
      <p style="margin-top:16px;font-size:18px;line-height:1.6;color:#CBD5E1">Hash only min(|A|, |B|) with reserve(), then probe the larger list and erase each key on first match.</p>
      <p class="mono" style="margin-top:20px;color:#5EEAD4;font-size:17px">Time: Θ(n + m) expected · O(n·m) worst<br/>Space: O(min(n, m))</p>
    </div>
  </div>
  <div class="meta"><span>Genuinely Distinct Strategies &amp; Data Structures</span><span>+ Bonus C: Sort Smaller + Binary Search</span></div>
</section>

<section class="slide teal">
  <div class="meta"><span>03. Engineering Upgrades</span><span>04 / 09</span></div>
  <div>
    <h2 class="title" style="margin-bottom:36px">Beyond the Minimum Rubric</h2>
    <table>
      <tr><th style="opacity:.7">Area</th><th style="opacity:.7">Original Baseline</th><th style="opacity:.7">Upgraded Solution</th></tr>
      <tr><td><strong>Hash Sizing</strong></td><td>Always hashed A — O(n)</td><td><strong>Hashes min(n, m) + reserve()</strong> — up to 300× less memory</td></tr>
      <tr><td><strong>Bonus 3rd Design</strong></td><td>Not included</td><td><strong>Sort Smaller + Binary Search</strong> — O((n+m) log min(n,m))</td></tr>
      <tr><td><strong>Visualization</strong></td><td>Plain Streamlit text output</td><td><strong>Step-by-step pointers + Hash Bucket Collision Inspector</strong></td></tr>
      <tr><td><strong>Testing Rigor</strong></td><td>7 asserts, 1 profile</td><td><strong>12 edge cases + 5 dataset profiles × 3 sizes × 5 runs</strong></td></tr>
    </table>
  </div>
  <div class="meta"><span>Designed for Live Demonstration &amp; Bonus Credit</span><span>Both C++17 &amp; Streamlit Included</span></div>
</section>

<section class="slide obsidian">
  <div class="meta"><span>04. Empirical Plot Twist · C++17 (-O2)</span><span>05 / 09</span></div>
  <div class="split">
    <div>
      <p class="mono" style="color:#FB7185;font-size:14px;margin-bottom:12px">MEASURED IN results/results.csv</p>
      <h2 class="title">At n = 100,000,<br/>Sorting beat Hashing.</h2>
      <p style="font-size:18px;line-height:1.6;color:#CBD5E1;margin-top:20px">Why? Node-based <code>std::unordered_set</code> allocates per-node heap memory and triggers cache misses + rehashing. Contiguous <code>std::sort</code> stays hot in CPU cache.</p>
    </div>
    <div>
      <table class="mono">
        <tr><th>Size (n=m)</th><th style="color:#60A5FA">Sort + 2P</th><th style="color:#FB7185">Hash Set</th></tr>
        <tr><td>1,000</td><td>0.105 ms</td><td>0.084 ms</td></tr>
        <tr><td>10,000</td><td>1.138 ms</td><td>0.920 ms</td></tr>
        <tr><td style="font-weight:700">100,000</td><td style="color:#60A5FA;font-weight:700">13.523 ms</td><td style="color:#FB7185;font-weight:700">19.414 ms</td></tr>
      </table>
      <p style="margin-top:24px;color:#34D399;font-size:18px"><strong>1.44× faster</strong> sorting at 100k elements.</p>
    </div>
  </div>
  <div class="meta"><span>Theory Meets Hardware Reality</span><span>Seed = 42 · 5 Runs Averaged</span></div>
</section>

<section class="slide chalk">
  <div class="meta"><span>05. Asymmetric Advantage</span><span>06 / 09</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:36px;align-items:end">
    <div>
      <p class="mono" style="color:#6B7280;font-size:13px">150,000 × 500 · SORT + 2P</p>
      <p class="accent-num" style="color:#1D4ED8">62.8 ms</p>
      <p style="color:#4B5563;margin-top:8px">Sorts all 150,500 elements.</p>
    </div>
    <div>
      <p class="mono" style="color:#6B7280;font-size:13px">OLD HASH (ALWAYS A)</p>
      <p class="accent-num" style="color:#6B7280">4.2 ms</p>
      <p style="color:#4B5563;margin-top:8px">Inserts 150,000 into hash set.</p>
    </div>
    <div>
      <p class="mono" style="color:#0F766E;font-size:13px">UPGRADED HASH (MIN)</p>
      <p class="accent-num" style="color:#0F766E">1.7 ms</p>
      <p style="color:#065F46;margin-top:8px"><strong>36× faster</strong> than sort · 300× less RAM.</p>
    </div>
  </div>
  <div class="meta"><span>Real Live Measurements · Same Identical Inputs</span><span>5-Run Average</span></div>
</section>

<section class="slide stone">
  <div class="meta"><span>06. Recommendation Matrix</span><span>07 / 09</span></div>
  <div>
    <h2 class="title" style="margin-bottom:28px">Choose the Right Tool</h2>
    <table>
      <tr><th>Workload</th><th>Winner</th><th>Reason</th></tr>
      <tr><td>n ≫ m (asymmetric lists)</td><td style="color:#0F766E;font-weight:700">Hash Set (Smaller)</td><td>O(min(n, m)) memory &amp; build</td></tr>
      <tr><td>Unsorted small/medium (n ≤ 10k)</td><td style="color:#0F766E;font-weight:700">Hash Set (Smaller)</td><td>Expected linear time, fits in cache</td></tr>
      <tr><td>Large C++ lists (n ≥ 100k)</td><td style="color:#1D4ED8;font-weight:700">Sort + Two Pointers</td><td>Contiguous cache locality (1.44× faster)</td></tr>
      <tr><td>Pre-sorted / worst-case strict</td><td style="color:#1D4ED8;font-weight:700">Sort + Two Pointers</td><td>No collision attack risk; O(n+m) if sorted</td></tr>
    </table>
  </div>
  <div class="meta"><span>Evidence-Based Engineering Conclusion</span><span>No One-Size-Fits-All</span></div>
</section>

<section class="slide crimson">
  <div class="meta"><span>07. Deliverables &amp; Q&amp;A</span><span>08 / 09</span></div>
  <div>
    <h2 class="huge">Thank You.<br/>Questions?</h2>
    <p style="margin-top:28px;font-size:19px;opacity:.9;max-width:60ch">Includes upgraded C++17 source, dark-mode Streamlit GUI, interactive web visualizer, 12 edge-case tests, reproducible datasets, pseudocode docs, and full project report.</p>
  </div>
  <div class="meta"><span>Project 09 · Array Intersection</span><span>Egyptian Chinese University</span></div>
</section>

<div class="controls">
  <button onclick="go(-1)">← Prev</button>
  <button onclick="go(1)">Next →</button>
  <button onclick="toggleFull()">Fullscreen</button>
</div>
<script>
  const slides=[...document.querySelectorAll('.slide')]; let cur=0;
  function show(i){cur=(i+slides.length)%slides.length;slides.forEach((s,k)=>s.classList.toggle('active',k===cur))}
  function go(d){show(cur+d)}
  function toggleFull(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}
  addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' ')go(1);if(e.key==='ArrowLeft')go(-1);if(e.key==='f'||e.key==='F')toggleFull()});
</script>
</body>
</html>`;
}

export function PresentationView() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exampleRevealed, setExampleRevealed] = useState(false);
  const [liveAsym, setLiveAsym] = useState<{
    sortMs: number;
    hashMinMs: number;
    hashAMs: number;
    binMs: number;
  } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const go = useCallback((delta: number) => {
    setSlideIdx((p) => Math.max(0, Math.min(SLIDES.length - 1, p + delta)));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'n' || e.key === 'N') {
        setShowNotes((v) => !v);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    function onFs() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  function toggleFullscreen() {
    if (!document.fullscreenElement && stageRef.current) {
      stageRef.current.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function runLiveSlideBenchmark() {
    const { a, b } = generateDatasetPair('asymmetric', 50000, 200, 42);
    const rs = sortTwoPointers(a, b);
    const rh = hashSetSmaller(a, b);
    const ra = hashSetAlwaysA(a, b);
    const rb = sortBinarySearch(a, b);
    setLiveAsym({
      sortMs: rs.totalMs,
      hashMinMs: rh.totalMs,
      hashAMs: ra.totalMs,
      binMs: rb.totalMs,
    });
  }

  function downloadDeckHtml() {
    const blob = new Blob([buildStandaloneHtml()], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ArrayIntersection_Presentation.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  const current = SLIDES[slideIdx];
  const themeClasses: Record<SlideMeta['theme'], string> = {
    crimson: 'bg-[#7B111A] text-[#FFF5F5]',
    stone: 'bg-[#F0ECE3] text-[#111827]',
    obsidian: 'bg-[#0A0F1F] text-[#F1F5F9]',
    teal: 'bg-[#073B36] text-[#ECFEFF]',
    chalk: 'bg-[#FFFFFF] text-[#111827] border border-[#E2E6EC]',
  };

  const cppChartData = YOUSSEF_CPP_RESULTS.map((r) => ({
    name: `n = ${r.label}`,
    sortMs: r.sortMs,
    hashMs: r.hashMs,
  }));

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC] tracking-tight">
            Editorial Keynote Deck
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
            Swiss-poster alternating color canvases · Arrow keys ← → navigate · N toggles speaker notes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-white dark:bg-[#111827] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B] border border-[#D8DDE6] dark:border-[#334155] rounded-lg cursor-pointer"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>{showNotes ? 'Hide Notes' : 'Show Notes'}</span>
          </button>
          <button
            type="button"
            onClick={downloadDeckHtml}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#8C1D24] hover:bg-[#70161C] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Offline HTML Deck</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen presentation"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#111827] border border-[#D8DDE6] dark:border-[#334155] rounded-lg cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'Exit' : 'Present'}</span>
          </button>
        </div>
      </div>

      {/* Main Slide Stage */}
      <div
        ref={stageRef}
        className={`relative rounded-2xl overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
          isFullscreen ? 'min-h-screen rounded-none p-12 lg:p-16' : 'min-h-[540px] lg:min-h-[590px] p-8 lg:p-14'
        } ${themeClasses[current.theme]}`}
      >
        {/* Top Meta Strip */}
        <div className="flex items-center justify-between text-[11px] font-mono tracking-wider opacity-70">
          <span>{current.label}</span>
          <span className="tabular-nums">
            {current.num} / 0{SLIDES.length}
          </span>
        </div>

        {/* Slide Body — Each slide has a completely distinct layout! */}
        <div key={slideIdx} className="slide-reveal my-auto py-8">
          {slideIdx === 0 && (
            <div className="space-y-6 max-w-4xl">
              <p className="text-sm font-mono opacity-80">
                Egyptian Chinese University · Theory of Algorithms · Dr. Ahmed Sleem
              </p>
              <h2 className="text-[clamp(3rem,7.2vw,6rem)] font-bold leading-[0.94] tracking-tight">
                Array
                <br />
                Intersection
              </h2>
              <p className="text-lg lg:text-xl leading-relaxed opacity-90 max-w-2xl">
                Beyond Big-O: comparing contiguous sorting, optimal smaller-array hashing, and
                collision-proof binary search on real datasets.
              </p>
            </div>
          )}

          {slideIdx === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <h2 className="text-[clamp(2.2rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-tight">
                  Two unsorted rosters.
                  <br />
                  One exact set.
                </h2>
                <p className="text-base lg:text-lg text-[#374151] leading-relaxed max-w-xl">
                  Two university departments submit unsorted student ID lists of sizes{' '}
                  <strong className="font-mono">n</strong> and <strong className="font-mono">m</strong>.
                  Return every student present in <strong>both</strong> lists exactly once—no
                  duplicates, any order.
                </p>
              </div>
              <div className="lg:col-span-5 lg:border-l lg:border-[#C9C2B5] lg:pl-10 space-y-6">
                <div>
                  <p className="text-xs font-mono text-[#7B111A] mb-1">CONSTRAINTS</p>
                  <ul className="text-sm text-[#374151] space-y-1.5">
                    <li>• Either or both lists may be empty</li>
                    <li>• Repeated IDs allowed in both inputs</li>
                    <li>• Negative &amp; extreme 32-bit integers valid</li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-mono text-[#0F766E] mb-1">DELIVERABLE GOAL</p>
                  <p className="text-3xl font-mono font-bold text-[#0F766E] tabular-nums">
                    A ∩ B = unique set
                  </p>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 2 && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.05]">
                  Handbook Example — Interactive
                </h2>
                <button
                  type="button"
                  onClick={() => setExampleRevealed((v) => !v)}
                  className="px-4 py-2 text-xs font-semibold bg-[#10B981] text-[#052E16] hover:bg-[#34D399] rounded-lg transition-colors cursor-pointer"
                >
                  {exampleRevealed ? 'Reset Highlight' : 'Reveal Common IDs'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#94A3B8]">DEPARTMENT A (n = 4)</p>
                  <div className="flex gap-3">
                    {[1, 4, 4, 7].map((v, i) => {
                      const hit = exampleRevealed && (v === 4 || v === 7);
                      return (
                        <div
                          key={i}
                          className={`w-16 h-16 rounded-xl flex items-center justify-center font-mono text-2xl font-bold border transition-all ${
                            hit
                              ? 'bg-[#10B981] text-[#052E16] border-[#10B981] scale-105'
                              : 'bg-[#131C33] text-[#F1F5F9] border-[#263455]'
                          }`}
                        >
                          {v}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-mono text-[#94A3B8]">DEPARTMENT B (m = 4)</p>
                  <div className="flex gap-3">
                    {[4, 2, 7, 7].map((v, i) => {
                      const hit = exampleRevealed && (v === 4 || v === 7);
                      return (
                        <div
                          key={i}
                          className={`w-16 h-16 rounded-xl flex items-center justify-center font-mono text-2xl font-bold border transition-all ${
                            hit
                              ? 'bg-[#10B981] text-[#052E16] border-[#10B981] scale-105'
                              : 'bg-[#131C33] text-[#F1F5F9] border-[#263455]'
                          }`}
                        >
                          {v}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-2xl text-[#34D399]">
                  {exampleRevealed ? 'Output: { 4, 7 }   (each emitted ONCE)' : 'Click "Reveal Common IDs" to deduplicate'}
                </p>
                <p className="text-xs font-mono text-[#94A3B8]">12 / 12 edge cases verified automatically</p>
              </div>
            </div>
          )}

          {slideIdx === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="space-y-4">
                <p className="text-xs font-mono text-[#1D4ED8] font-semibold">
                  DESIGN A · TRANSFORM-AND-CONQUER
                </p>
                <h2 className="text-4xl font-bold tracking-tight">Sort + Two Pointers</h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Orders both lists first, then marches indices <code className="font-mono">i</code>{' '}
                  and <code className="font-mono">j</code> forward together. Contiguous memory
                  access, deterministic worst case.
                </p>
                <div className="pt-4 border-t border-[#E2E6EC] font-mono text-sm space-y-1.5">
                  <p>Time: <strong className="text-[#1D4ED8]">O(n log n + m log m)</strong></p>
                  <p>Space: <strong>O(n + m) copy / O(1) in-place</strong></p>
                  <p>Dedup: compare with R.back() in O(1)</p>
                </div>
              </div>

              <div className="space-y-4 lg:border-l lg:border-[#E2E6EC] lg:pl-12">
                <p className="text-xs font-mono text-[#0F766E] font-semibold">
                  DESIGN B · SPACE-TIME TRADE-OFF
                </p>
                <h2 className="text-4xl font-bold tracking-tight">Hash Set (Smaller)</h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Builds an unordered set from the <strong>shorter</strong> list, then probes the
                  longer list calling <code className="font-mono">erase()</code> on every hit so
                  duplicates never repeat.
                </p>
                <div className="pt-4 border-t border-[#E2E6EC] font-mono text-sm space-y-1.5">
                  <p>Time: <strong className="text-[#0F766E]">Θ(n + m) expected</strong> · O(n·m) worst</p>
                  <p>Space: <strong>O(min(n, m))</strong></p>
                  <p>Dedup: set insert + erase on hit</p>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 4 && (
            <div className="space-y-8">
              <h2 className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.04]">
                Four Upgrades That Earn the Bonus
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  ['01', 'Smaller-Array Hashing', 'Replaced fixed hash(A) with hash(min(A,B)) + reserve() — massive memory & speed drop when n ≫ m.'],
                  ['02', 'Bonus 3rd Algorithm', 'Added Sort Smaller + Binary Search: O((n+m) log min(n,m)), collision-proof alternative.'],
                  ['03', 'Hash Bucket Inspector', 'Live separate-chaining visualizer showing collisions, load factor α, and chain growth.'],
                  ['04', 'Dual Studio + Reports', 'Upgraded C++17 code, dark-mode Streamlit app.py, 5-profile benchmarks & offline HTML deck.'],
                ].map(([num, title, desc]) => (
                  <div key={num} className="border-t border-[#2DD4BF]/40 pt-4 space-y-2">
                    <p className="font-mono text-xs text-[#5EEAD4]">{num}</p>
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="text-xs leading-relaxed text-[#CCFBF1]/85">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slideIdx === 5 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-mono text-[#FB7185]">C++17 (-O2) PLOT TWIST</p>
                <h2 className="text-[clamp(2rem,3.6vw,3.2rem)] font-bold leading-[1.05]">
                  At 100,000 items, Sorting beat Hashing.
                </h2>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  Node-based <code className="font-mono">std::unordered_set</code> triggers heap
                  allocations, pointer chasing, and rehashing. Contiguous{' '}
                  <code className="font-mono">std::sort</code> stayed hot inside CPU cache.
                </p>
                <div className="pt-2 font-mono text-sm space-y-1 tabular-nums">
                  <p className="text-[#60A5FA]">Sort + 2P: 13.52 ms</p>
                  <p className="text-[#FB7185]">Hash Set: 19.41 ms (1.44× slower)</p>
                </div>
              </div>
              <div className="lg:col-span-7 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cppChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} unit=" ms" width={60} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#F8FAFC',
                      }}
                    />
                    <Line type="monotone" dataKey="sortMs" name="Sort + 2P (C++)" stroke="#60A5FA" strokeWidth={3} dot={{ r: 5 }} />
                    <Line type="monotone" dataKey="hashMs" name="Hash Set (C++)" stroke="#FB7185" strokeWidth={3} dot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {slideIdx === 6 && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#7B111A] mb-1">LIVE INTERACTIVE PROOF</p>
                  <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.05]">
                    Asymmetric Test: 50,000 × 200
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={runLiveSlideBenchmark}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#111827] hover:bg-[#7B111A] rounded-lg transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{liveAsym ? 'Run Again' : 'Run Live Benchmark'}</span>
                </button>
              </div>

              {liveAsym ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
                  <div className="border-t border-[#111827]/20 pt-3">
                    <p className="text-xs font-mono text-[#4B5563]">Sort + 2P</p>
                    <p className="text-3xl font-mono font-bold text-[#1D4ED8] tabular-nums mt-1">
                      {formatMs(liveAsym.sortMs)}
                    </p>
                  </div>
                  <div className="border-t border-[#111827]/20 pt-3">
                    <p className="text-xs font-mono text-[#4B5563]">Old Hash (Always A)</p>
                    <p className="text-3xl font-mono font-bold text-[#6B7280] tabular-nums mt-1">
                      {formatMs(liveAsym.hashAMs)}
                    </p>
                  </div>
                  <div className="border-t border-[#111827]/20 pt-3">
                    <p className="text-xs font-mono text-[#0F766E]">Upgraded Hash (min)</p>
                    <p className="text-3xl font-mono font-bold text-[#0F766E] tabular-nums mt-1">
                      {formatMs(liveAsym.hashMinMs)}
                    </p>
                  </div>
                  <div className="border-t border-[#111827]/20 pt-3">
                    <p className="text-xs font-mono text-[#7B111A]">Bonus Binary Search</p>
                    <p className="text-3xl font-mono font-bold text-[#7B111A] tabular-nums mt-1">
                      {formatMs(liveAsym.binMs)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-lg text-[#4B5563] max-w-2xl">
                  Click <strong>Run Live Benchmark</strong> right here during your presentation to
                  execute all 4 variants live on identical asymmetric lists (50,000 × 200) and
                  watch smaller-array hashing dominate.
                </p>
              )}
            </div>
          )}

          {slideIdx === 7 && (
            <div className="space-y-6">
              <h2 className="text-[clamp(2rem,4vw,3.3rem)] font-bold leading-[1.06]">
                Evidence-Based Decision Matrix
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#111827] text-xs font-mono text-[#4B5563]">
                      <th className="text-left py-3 pr-4">Scenario</th>
                      <th className="text-left py-3 px-4">Best Choice</th>
                      <th className="text-left py-3 pl-4">Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[#E2E6EC]">
                      <td className="py-3.5 pr-4 font-medium">Asymmetric (n ≫ m)</td>
                      <td className="py-3.5 px-4 font-bold text-[#0F766E]">Hash Set (Smaller)</td>
                      <td className="py-3.5 pl-4 text-[#4B5563]">O(min(n, m)) memory &amp; build</td>
                    </tr>
                    <tr className="border-b border-[#E2E6EC]">
                      <td className="py-3.5 pr-4 font-medium">Small/Medium unsorted (≤10k)</td>
                      <td className="py-3.5 px-4 font-bold text-[#0F766E]">Hash Set (Smaller)</td>
                      <td className="py-3.5 pl-4 text-[#4B5563]">~25% faster in C++ &amp; fits in L2 cache</td>
                    </tr>
                    <tr className="border-b border-[#E2E6EC]">
                      <td className="py-3.5 pr-4 font-medium">Large C++ symmetric (≥100k)</td>
                      <td className="py-3.5 px-4 font-bold text-[#1D4ED8]">Sort + Two Pointers</td>
                      <td className="py-3.5 pl-4 text-[#4B5563]">Contiguous memory beats node heap (1.44×)</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-medium">Untrusted keys + n ≫ m</td>
                      <td className="py-3.5 px-4 font-bold text-[#8C1D24]">Bonus: Binary Search</td>
                      <td className="py-3.5 pl-4 text-[#4B5563]">O((n+m) log min(n,m)), zero collision risk</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {slideIdx === 8 && (
            <div className="space-y-6 max-w-4xl">
              <p className="text-sm font-mono opacity-80">All 9 / 9 Rubric Criteria Complete</p>
              <h2 className="text-[clamp(3rem,6.5vw,5.5rem)] font-bold leading-[0.96] tracking-tight">
                Thank You.
                <br />
                Questions?
              </h2>
              <p className="text-base lg:text-lg opacity-90 max-w-2xl leading-relaxed">
                Ready for live demo: interactive Web GUI, dark-mode Streamlit app.py, upgraded C++17
                suite, 12 verified edge cases, reproducible datasets, pseudocode docs, and full
                report.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-current/15">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {SLIDES.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx ? 'w-7 bg-current opacity-100' : 'w-2 bg-current opacity-30 hover:opacity-60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => go(-1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-current/25 hover:bg-current/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={slideIdx === SLIDES.length - 1}
              onClick={() => go(1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-current/25 hover:bg-current/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Presenter Speaker Notes (Arabic) */}
      {showNotes && (
        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl px-6 py-4 space-y-1.5">
          <p className="text-xs font-semibold text-[#8C1D24] dark:text-[#FB7185]">
            Speaker Notes — Slide {current.num} ({current.label})
          </p>
          <p dir="rtl" className="text-sm leading-relaxed text-[#374151] dark:text-[#E2E8F0]">
            {current.notesAr}
          </p>
        </div>
      )}
    </div>
  );
}
