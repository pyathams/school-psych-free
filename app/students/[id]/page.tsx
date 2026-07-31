"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, Student, SessionRecord, Goal } from "@/lib/api";
import SessionRecorder from "@/components/SessionRecorder";
import { ArrowLeft, Target } from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  recording: "Recording",
  transcribing: "Transcribing",
  generating: "Drafting report",
  ready_for_review: "Ready for review",
  reviewed: "Reviewed",
  saved: "Saved",
};

export default function StudentProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<Student | null>(null);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState("");

  useEffect(() => {
    if (!id) return;
    api.getStudent(id).then(setStudent);
    api.listSessions(id).then(setSessions);
    api.listGoals(id).then(setGoals);
  }, [id]);

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!newGoal.trim()) return;
    const goal = await api.createGoal(id, newGoal.trim());
    setGoals((g) => [...g, goal]);
    setNewGoal("");
  }

  const mostRecentSummary = sessions.length > 0 ? sessions[0] : null;

  if (!student) return null;

  return (
    <main className="max-w-3xl mx-auto px-6 py-14">
      <Link href="/" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 mb-8">
        <ArrowLeft size={14} /> All students
      </Link>

      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-slate-800">{student.name}</h1>
        <p className="text-sm text-slate-500 mt-1">
          {[student.age && `${student.age} yrs`, student.grade_class, student.school]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>

      <section className="mb-8">
        <SessionRecorder studentId={student.id} />
      </section>

      <section className="mb-10">
        <h2 className="flex items-center gap-2 text-sm font-medium text-slate-600 uppercase tracking-wide mb-3">
          <Target size={14} /> Active goals
        </h2>
        <ul className="space-y-2 mb-3">
          {goals.filter((g) => g.status === "active").map((g) => (
            <li key={g.id} className="text-sm bg-white border border-slate-200 rounded-lg px-4 py-2.5">
              {g.description}
            </li>
          ))}
          {goals.length === 0 && (
            <li className="text-sm text-slate-400">No goals set yet.</li>
          )}
        </ul>
        <form onSubmit={handleAddGoal} className="flex gap-2">
          <input
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Add a goal…"
            className="flex-1 border border-slate-200 rounded-md px-3 py-2 text-sm bg-white"
          />
          <button type="submit" className="bg-slate-800 text-canvas rounded-md px-4 text-sm font-medium">
            Add
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-sm font-medium text-slate-600 uppercase tracking-wide mb-3">
          Session history
        </h2>
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
          {sessions.map((s) => (
            <li key={s.id}>
              <Link
                href={`/sessions/${s.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm text-slate-700">
                  {new Date(s.started_at).toLocaleString()}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  {STATUS_LABEL[s.status] || s.status}
                </span>
              </Link>
            </li>
          ))}
          {sessions.length === 0 && (
            <li className="px-5 py-8 text-center text-sm text-slate-400">
              No sessions recorded yet.
            </li>
          )}
        </ul>
      </section>
    </main>
  );
}
