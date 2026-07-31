"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Student } from "@/lib/api";
import { Plus, Search } from "lucide-react";

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", grade_class: "", school: "" });

  useEffect(() => {
    api.listStudents().then(setStudents).catch(console.error);
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const created = await api.createStudent({
      name: form.name,
      age: form.age ? Number(form.age) : undefined,
      grade_class: form.grade_class,
      school: form.school,
    });
    setStudents((prev) => [...prev, created]);
    setShowForm(false);
    setForm({ name: "", age: "", grade_class: "", school: "" });
  }

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="max-w-3xl mx-auto px-6 py-14">
      <header className="mb-10 flex items-end justify-between">
        <div>
          <p className="text-slate-600 text-sm tracking-wide uppercase mb-1">Session Notes</p>
          <h1 className="font-display text-3xl font-semibold text-slate-800">
            Your Students
          </h1>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-moss text-canvas px-4 py-2.5 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Plus size={16} /> Add student
        </button>
      </header>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search students…"
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-moss/40"
        />
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-8 p-5 rounded-xl border border-slate-200 bg-white grid grid-cols-2 gap-3"
        >
          <input required placeholder="Full name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="col-span-2 border border-slate-200 rounded-md px-3 py-2 text-sm" />
          <input placeholder="Age" value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm" />
          <input placeholder="Class / Grade" value={form.grade_class}
            onChange={(e) => setForm({ ...form, grade_class: e.target.value })}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm" />
          <input placeholder="School" value={form.school}
            onChange={(e) => setForm({ ...form, school: e.target.value })}
            className="col-span-2 border border-slate-200 rounded-md px-3 py-2 text-sm" />
          <button type="submit"
            className="col-span-2 bg-slate-800 text-canvas rounded-md py-2 text-sm font-medium mt-1">
            Create profile
          </button>
        </form>
      )}

      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.map((s) => (
          <li key={s.id}>
            <Link
              href={`/students/${s.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="font-medium text-slate-800">{s.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {[s.grade_class, s.school].filter(Boolean).join(" · ") || "No class info"}
                </p>
              </div>
              <span className="text-slate-300 text-lg">→</span>
            </Link>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-5 py-10 text-center text-slate-400 text-sm">
            No students yet. Add your first profile to get started.
          </li>
        )}
      </ul>
    </main>
  );
}
