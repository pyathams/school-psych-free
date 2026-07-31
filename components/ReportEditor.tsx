"use client";

import { useState } from "react";
import { api, Report } from "@/lib/api";
import { Check, FileDown, FileText, ShieldAlert } from "lucide-react";

const SECTIONS: { key: keyof Report; label: string; hint?: string }[] = [
  { key: "session_summary", label: "Session Summary" },
  { key: "key_topics", label: "Key Topics" },
  { key: "student_emotions", label: "Student Emotions" },
  { key: "observed_behaviors", label: "Observed Behaviors" },
  { key: "protective_factors", label: "Protective Factors" },
  {
    key: "items_to_monitor",
    label: "Items to Monitor",
    hint: "AI-observed patterns only — not a diagnosis or risk assessment. Use your professional judgment.",
  },
  { key: "soap_note", label: "SOAP Note" },
  { key: "followup_questions", label: "Suggested Follow-up Questions" },
  { key: "coping_activities", label: "Suggested Coping Activities" },
  { key: "student_handout", label: "Student Handout" },
  { key: "parent_summary", label: "Parent Summary" },
  { key: "teacher_summary", label: "Teacher Summary" },
];

export default function ReportEditor({
  initialReport,
  sessionId,
  approved,
}: {
  initialReport: Report;
  sessionId: string;
  approved: boolean;
}) {
  const [report, setReport] = useState<Report>(initialReport);
  const [saving, setSaving] = useState(false);
  const [isApproved, setIsApproved] = useState(approved);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  function updateField(key: keyof Report, value: string) {
    setReport((r) => ({ ...r, [key]: value }));
  }

  async function handleSaveEdits() {
    setSaving(true);
    try {
      const updated = await api.updateReport(report.id, report);
      setReport(updated);
      setSavedAt(new Date());
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    await handleSaveEdits();
    await api.approveSession(sessionId);
    setIsApproved(true);
  }

  return (
    <div>
      <div className="sticky top-0 z-10 bg-canvas/95 backdrop-blur-sm border-b border-slate-200 py-4 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          {isApproved ? (
            <span className="flex items-center gap-1.5 text-moss font-medium">
              <Check size={16} /> Reviewed &amp; saved
            </span>
          ) : (
            <span className="text-slate-500">Draft — review before saving</span>
          )}
          {savedAt && !isApproved && (
            <span className="text-slate-400">· edits saved {savedAt.toLocaleTimeString()}</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSaveEdits}
            disabled={saving}
            className="text-sm px-4 py-2 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Save edits
          </button>
          {!isApproved && (
            <button
              onClick={handleApprove}
              className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-full bg-moss text-canvas hover:bg-slate-800"
            >
              <Check size={15} /> Approve &amp; save
            </button>
          )}
          {isApproved && (
            <>
              <a
                href={api.exportWordUrl(report.id)}
                className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-50"
              >
                <FileText size={15} /> Word
              </a>
              <a
                href={api.exportPdfUrl(report.id)}
                className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-50"
              >
                <FileDown size={15} /> PDF
              </a>
            </>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2 mb-6 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
        <ShieldAlert size={15} className="shrink-0 mt-0.5 text-slate-400" />
        <p>
          This report was drafted by AI from the session transcript. It does not contain a
          diagnosis or risk assessment — that judgment is yours. Review and edit every section
          before approving.
        </p>
      </div>

      <div className="space-y-6">
        {SECTIONS.map(({ key, label, hint }) => (
          <div key={key}>
            <div className="flex items-baseline justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700">{label}</label>
            </div>
            {hint && <p className="text-xs text-alert/80 mb-1.5">{hint}</p>}
            <textarea
              value={(report[key] as string) || ""}
              onChange={(e) => updateField(key, e.target.value)}
              disabled={isApproved}
              rows={key === "session_summary" || key === "soap_note" ? 6 : 3}
              className="w-full text-sm border border-slate-200 rounded-lg px-3.5 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-moss/30 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
