import { Check, CheckCircle2, Copy, Download, FileCode2, FileText, Terminal } from 'lucide-react';
import { useState } from 'react';
import { generateDatasetPair } from '../algorithms/intersection';
import {
  DELIVERABLE_FILES,
  EVALUATION_AUDIT,
  VIVA_QUESTIONS,
} from '../content/deliverables';

function downloadFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const STREAMLIT_RUN_CMD = `mkdir -p .streamlit
mv config.toml .streamlit/config.toml
pip install -r requirements.txt
# Optional: compile native C++17 binary for hybrid race mode
g++ -std=c++17 -O2 main_cli.cpp -o cli
streamlit run app.py`;

export function DeliverablesView() {
  const [selectedFile, setSelectedFile] = useState<string>(DELIVERABLE_FILES[0].filename);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0);

  const activeFile =
    DELIVERABLE_FILES.find((f) => f.filename === selectedFile) ?? DELIVERABLE_FILES[0];

  const totalTeamMarks = EVALUATION_AUDIT.reduce((sum, item) => sum + item.maxMarks, 0);

  function handleCopy(id: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedFile(id);
    window.setTimeout(() => setCopiedFile(null), 1500);
  }

  function handleDownloadDataset(size: number) {
    const { a, b } = generateDatasetPair('ordinary', size, size, 42);
    const content = `${a.join(' ')}\n${b.join(' ')}\n`;
    downloadFile(`input_${size}.txt`, content);
  }

  function handleDownloadStreamlitBundle() {
    const targets = ['app.py', 'config.toml', 'requirements.txt'];
    targets.forEach((name, idx) => {
      const f = DELIVERABLE_FILES.find((item) => item.filename === name);
      if (!f) return;
      window.setTimeout(() => downloadFile(f.filename, f.content), idx * 250);
    });
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="pb-8 border-b border-[#E2E6EC] dark:border-[#1E293B] max-w-3xl space-y-2.5">
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#94A3B8] tracking-wide">
          Streamlit Dark Dashboard · Evaluation Sheet Audit · C++17 Files · Viva Prep
        </p>
        <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-[1.1]">
          Submission Deliverables &amp; Streamlit Kit
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4B5563] dark:text-[#CBD5E1]">
          Ready-to-run dark-mode Streamlit app structured like the reference Algorithm-project
          dashboard (Race Cards, glowing winner, Plotly visualizers, and optional C++17 binary
          bridge)—plus upgraded C++ source, pseudocode, report, and reproducible datasets.
        </p>
      </section>

      {/* Featured Streamlit Quick-Launch Kit */}
      <section className="bg-[#0B1020] text-[#F1F5F9] border border-[#1E293B] rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#FB7185]">
            <Terminal className="w-4 h-4" />
            <span>Streamlit Dark-Mode Dashboard · Reference Architecture</span>
          </div>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
            5-Tab Glassmorphic <code className="font-mono text-[#FECDD3]">app.py</code> Ready to Run
          </h2>
          <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-2xl">
            Includes Side-by-Side <strong>Algorithm Race Cards</strong> with glowing winner highlight
            and comparison bars, <strong>Step Playback + Hash-Bucket Collision Inspector</strong>,
            optional <strong>C++17 subprocess bridge</strong>, <strong>5-profile × 3-size × 5-run</strong>{' '}
            Plotly benchmarks, Complexity &amp; 12 automated tests, and Live Dataset Manager—with
            clean hidden Streamlit branding chrome.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownloadStreamlitBundle}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Streamlit Kit (3 files)</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy('st-cmd', STREAMLIT_RUN_CMD)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#E2E8F0] bg-[#1E293B] hover:bg-[#334155] border border-[#334155] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedFile === 'st-cmd' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Commands Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Run Commands</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#050811] border border-[#1E293B] rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#1E293B] text-[11px] font-mono text-[#94A3B8]">
            Quick Start (Terminal)
          </div>
          <pre className="p-4 text-[11.5px] leading-relaxed font-mono text-[#A7F3D0] overflow-x-auto">
            {STREAMLIT_RUN_CMD}
          </pre>
        </div>
      </section>

      {/* Upgraded Repository File Browser */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#111827] dark:text-[#F8FAFC]">
              All Source Code, Streamlit, Pseudocode &amp; Report Files
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
              Inspect, copy, or download individual files directly into your GitHub repository
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[1000, 10000, 100000].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleDownloadDataset(size)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-white dark:bg-[#111827] hover:bg-[#F3F4F6] dark:hover:bg-[#1E293B] border border-[#D8DDE6] dark:border-[#334155] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>input_{size}.txt</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* File list */}
          <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl overflow-hidden">
            {DELIVERABLE_FILES.map((file) => {
              const active = file.filename === activeFile.filename;
              const isCode =
                file.category === 'C++ Source' ||
                file.category === 'Build' ||
                file.category === 'Streamlit GUI';
              return (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setSelectedFile(file.filename)}
                  className={`w-full text-left px-4 py-3.5 border-b border-[#E2E6EC] dark:border-[#1E293B] last:border-b-0 transition-colors flex items-start gap-3 cursor-pointer ${
                    active
                      ? 'bg-[#8C1D24]/[0.06] dark:bg-[#E11D48]/15'
                      : 'hover:bg-[#F8F9FB] dark:hover:bg-[#1E293B]/60'
                  }`}
                >
                  {isCode ? (
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active
                          ? 'text-[#8C1D24] dark:text-[#FB7185]'
                          : 'text-[#6B7280] dark:text-[#94A3B8]'
                      }`}
                    />
                  ) : (
                    <FileText
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active
                          ? 'text-[#8C1D24] dark:text-[#FB7185]'
                          : 'text-[#6B7280] dark:text-[#94A3B8]'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-mono font-semibold truncate ${
                        active
                          ? 'text-[#8C1D24] dark:text-[#FB7185]'
                          : 'text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {file.filename}
                    </p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                      {file.category} · {file.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* File content preview */}
          <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-mono font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  {activeFile.filename}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                  {activeFile.summary}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-[#F8F9FB] dark:bg-[#0B1020] hover:bg-[#EEF2F6] dark:hover:bg-[#1E293B] border border-[#E2E6EC] dark:border-[#334155] rounded-lg cursor-pointer"
                >
                  {copiedFile === activeFile.filename ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#111827] dark:bg-[#8C1D24] hover:opacity-90 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="p-5 text-[11.5px] leading-relaxed text-[#1E293B] dark:text-[#E2E8F0] bg-[#F8F9FB] dark:bg-[#0B1020] overflow-x-auto max-h-[520px]">
              {activeFile.content}
            </pre>
          </div>
        </div>
      </section>

      {/* Evaluation Sheet Gap Audit (15 Team Marks) */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EC] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F8FAFC]">
              Evaluation Sheet Audit — Team Section ({totalTeamMarks} Marks)
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
              Compares <code className="font-mono">asaadyoussef14-wq/ArrayIntersection</code>{' '}
              against every rubric criterion from Dr. Ahmed Sleem’s sheet
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] dark:text-[#34D399]">
            <CheckCircle2 className="w-4 h-4" />
            <span>9 / 9 Criteria Addressed</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] dark:bg-[#0B1020] text-[#4B5563] dark:text-[#94A3B8] border-b border-[#E2E6EC] dark:border-[#1E293B]">
                <th className="text-left font-medium px-6 py-3">Criterion</th>
                <th className="text-center font-medium px-3 py-3">Max</th>
                <th className="text-left font-medium px-4 py-3">Original Repo Status</th>
                <th className="text-left font-medium px-4 py-3">What Was Missing / Weak</th>
                <th className="text-left font-medium px-6 py-3">Upgraded in This Project</th>
              </tr>
            </thead>
            <tbody className="leading-relaxed">
              {EVALUATION_AUDIT.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[#E2E6EC] dark:border-[#1E293B] last:border-b-0 align-top"
                >
                  <td className="px-6 py-3.5 font-semibold text-[#111827] dark:text-[#F8FAFC] whitespace-nowrap">
                    {row.criterion}
                  </td>
                  <td className="px-3 py-3.5 text-center font-mono text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                    {row.maxMarks}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        row.originalStatus === 'Done'
                          ? 'text-[#047857] dark:text-[#34D399]'
                          : row.originalStatus === 'Missing'
                          ? 'text-[#DC2626] dark:text-[#FB7185]'
                          : 'text-[#B45309] dark:text-[#FBBF24]'
                      }`}
                    >
                      {row.originalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#4B5563] dark:text-[#94A3B8] max-w-[280px]">
                    {row.originalNote}
                  </td>
                  <td className="px-6 py-3.5 text-[#111827] dark:text-[#E2E8F0] max-w-[300px]">
                    {row.upgradedNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Individual Evaluation / Viva Preparation */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#111827] dark:text-[#F8FAFC]">
            Individual Discussion &amp; Viva Preparation (5 Marks / Student)
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
            Understanding both designs (3 marks) + contribution and live discussion (2 marks).
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] dark:border-[#1E293B] rounded-xl divide-y divide-[#E2E6EC] dark:divide-[#1E293B]">
          {VIVA_QUESTIONS.map((item, idx) => {
            const open = openVivaIdx === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenVivaIdx(open ? null : idx)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F8F9FB] dark:hover:bg-[#1E293B]/60 transition-colors cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-[#8C1D24] dark:text-[#FB7185]">
                      {item.focus}
                    </p>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      {item.question}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#94A3B8] shrink-0">
                    {open ? 'Hide' : 'Show'}
                  </span>
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
