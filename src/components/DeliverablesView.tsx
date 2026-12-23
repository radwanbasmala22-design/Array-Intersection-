import { Check, CheckCircle2, Copy, Download, FileCode2, FileText } from 'lucide-react';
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

export function DeliverablesView() {
  const [selectedFile, setSelectedFile] = useState<string>(DELIVERABLE_FILES[0].filename);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0);

  const activeFile =
    DELIVERABLE_FILES.find((f) => f.filename === selectedFile) ?? DELIVERABLE_FILES[0];

  const totalTeamMarks = EVALUATION_AUDIT.reduce((sum, item) => sum + item.maxMarks, 0);

  function handleCopy(filename: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedFile(filename);
    window.setTimeout(() => setCopiedFile(null), 1500);
  }

  function handleDownloadDataset(size: number) {
    const { a, b } = generateDatasetPair('ordinary', size, size, 42);
    const content = `${a.join(' ')}\n${b.join(' ')}\n`;
    downloadFile(`input_${size}.txt`, content);
  }

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="pb-8 border-b border-[#E2E6EC] max-w-3xl space-y-2.5">
        <p className="text-xs font-medium text-[#6B7280] tracking-wide">
          Evaluation Sheet Audit · Upgraded Repository Files · Viva Prep
        </p>
        <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-bold tracking-tight text-[#111827] leading-[1.1]">
          Submission Deliverables &amp; Audit
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4B5563]">
          Side-by-side audit of Youssef’s original GitHub repository against the official ECU 20-mark
          evaluation sheet—plus ready-to-download upgraded C++17 source files, detailed pseudocode,
          report, and reproducible datasets.
        </p>
      </section>

      {/* Evaluation Sheet Gap Audit (15 Team Marks) */}
      <section className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              Evaluation Sheet Audit — Team Section ({totalTeamMarks} Marks)
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Compares <code className="font-mono">asaadyoussef14-wq/ArrayIntersection</code>{' '}
              against every rubric criterion from Dr. Ahmed Sleem’s sheet
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
            <CheckCircle2 className="w-4 h-4" />
            <span>9 / 9 Criteria Addressed</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] text-[#4B5563] border-b border-[#E2E6EC]">
                <th className="text-left font-medium px-6 py-3">Criterion</th>
                <th className="text-center font-medium px-3 py-3">Max</th>
                <th className="text-left font-medium px-4 py-3">Original Repo Status</th>
                <th className="text-left font-medium px-4 py-3">What Was Missing / Weak</th>
                <th className="text-left font-medium px-6 py-3">Upgraded in This Project</th>
              </tr>
            </thead>
            <tbody className="leading-relaxed">
              {EVALUATION_AUDIT.map((row) => (
                <tr key={row.id} className="border-b border-[#E2E6EC] last:border-b-0 align-top">
                  <td className="px-6 py-3.5 font-semibold text-[#111827] whitespace-nowrap">
                    {row.criterion}
                  </td>
                  <td className="px-3 py-3.5 text-center font-mono text-[#111827] tabular-nums">
                    {row.maxMarks}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        row.originalStatus === 'Done'
                          ? 'text-[#047857]'
                          : row.originalStatus === 'Missing'
                          ? 'text-[#DC2626]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {row.originalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#4B5563] max-w-[280px]">{row.originalNote}</td>
                  <td className="px-6 py-3.5 text-[#111827] max-w-[300px]">{row.upgradedNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Upgraded Repository File Browser */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#111827]">
              Upgraded Source Code, Pseudocode &amp; Report
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Drop these files directly into your GitHub repository to replace the minimal originals
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[1000, 10000, 100000].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleDownloadDataset(size)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#374151] bg-white dark:bg-[#111827] hover:bg-[#F3F4F6] border border-[#D8DDE6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>input_{size}.txt</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* File list */}
          <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
            {DELIVERABLE_FILES.map((file) => {
              const active = file.filename === activeFile.filename;
              const isCode = file.category === 'C++ Source' || file.category === 'Build';
              return (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setSelectedFile(file.filename)}
                  className={`w-full text-left px-4 py-3.5 border-b border-[#E2E6EC] last:border-b-0 transition-colors flex items-start gap-3 cursor-pointer ${
                    active ? 'bg-[#8C1D24]/[0.06]' : 'hover:bg-[#F8F9FB]'
                  }`}
                >
                  {isCode ? (
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-[#8C1D24]' : 'text-[#6B7280]'
                      }`}
                    />
                  ) : (
                    <FileText
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-[#8C1D24]' : 'text-[#6B7280]'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-mono font-semibold truncate ${
                        active ? 'text-[#8C1D24]' : 'text-[#111827]'
                      }`}
                    >
                      {file.filename}
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">{file.title}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* File content preview */}
          <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-mono font-semibold text-[#111827]">
                  {activeFile.filename}
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">{activeFile.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#374151] bg-[#F8F9FB] hover:bg-[#EEF2F6] border border-[#E2E6EC] rounded-lg cursor-pointer"
                >
                  {copiedFile === activeFile.filename ? (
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
                <button
                  type="button"
                  onClick={() => downloadFile(activeFile.filename, activeFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="p-5 text-[11.5px] leading-relaxed text-[#1E293B] bg-[#F8F9FB] overflow-x-auto max-h-[480px]">
              {activeFile.content}
            </pre>
          </div>
        </div>
      </section>

      {/* Individual Evaluation / Viva Preparation (5 Marks per student) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#111827]">
            Individual Discussion &amp; Viva Preparation (5 Marks / Student)
          </h2>
          <p className="text-xs text-[#6B7280] mt-1">
            Understanding both designs (3 marks) + contribution and live discussion (2 marks). Every
            team member should be comfortable answering these questions.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-[#E2E6EC] rounded-xl divide-y divide-[#E2E6EC]">
          {VIVA_QUESTIONS.map((item, idx) => {
            const open = openVivaIdx === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenVivaIdx(open ? null : idx)}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F8F9FB] transition-colors cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-[#8C1D24]">{item.focus}</p>
                    <p className="text-sm font-semibold text-[#111827]">{item.question}</p>
                  </div>
                  <span className="text-xs font-medium text-[#6B7280] shrink-0">
                    {open ? 'Hide' : 'Show'}
                  </span>
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#374151] leading-relaxed">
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
