"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { api, Report, SessionRecord } from "@/lib/api";
import ReportEditor from "@/components/ReportEditor";
import { ArrowLeft } from "lucide-react";

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [session, setSession] = useState<(SessionRecord & { report_id: string | null }) | null>(null);
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getSession(id).then(async (s) => {
      setSession(s);
      const reportId = searchParams.get("reportId") || s.report_id;
      if (reportId) {
        const r = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000"}/reports/${reportId}`
        ).then((res) => res.json());
        setReport(r);
      }
    });
  }, [id, searchParams]);

  if (!session) return null;

  return (
    <main className="max-w-3xl mx-auto px-6 py-14">
      <Link
        href={`/students/${session.student_id}`}
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 mb-6"
      >
        <ArrowLeft size={14} /> Back to student
      </Link>

      <h1 className="font-display text-2xl font-semibold text-slate-800 mb-1">
        Session Report
      </h1>
      <p className="text-sm text-slate-500 mb-8">
        {new Date(session.started_at).toLocaleString()}
      </p>

      {report ? (
        <ReportEditor
          initialReport={report}
          sessionId={session.id}
          approved={session.reviewed_by_psychologist}
        />
      ) : (
        <p className="text-sm text-slate-500">
          No report yet for this session — it may still be processing.
        </p>
      )}
    </main>
  );
}
