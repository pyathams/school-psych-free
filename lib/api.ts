// Same-origin API routes — no separate backend URL needed since everything
// deploys together on Vercel.

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(path, {
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  return res;
}

export interface Student {
  id: string;
  name: string;
  age?: number;
  grade_class?: string;
  school?: string;
  created_at: string;
}

export interface Goal {
  id: string;
  description: string;
  status: string;
  created_at: string;
  target_date?: string;
}

export interface SessionRecord {
  id: string;
  student_id: string;
  started_at: string;
  ended_at?: string;
  status: string;
  reviewed_by_psychologist: boolean;
}

export interface Report {
  id: string;
  session_id: string;
  session_summary?: string;
  key_topics?: string;
  student_emotions?: string;
  observed_behaviors?: string;
  protective_factors?: string;
  items_to_monitor?: string;
  soap_note?: string;
  followup_questions?: string;
  coping_activities?: string;
  student_handout?: string;
  parent_summary?: string;
  teacher_summary?: string;
  edited_by_psychologist: boolean;
  updated_at: string;
}

export const api = {
  listStudents: (): Promise<Student[]> => request("/api/students"),
  getStudent: (id: string): Promise<Student> => request(`/api/students/${id}`),
  createStudent: (data: Partial<Student>): Promise<Student> =>
    request("/api/students", { method: "POST", body: JSON.stringify(data) }),
  listSessions: (studentId: string): Promise<SessionRecord[]> =>
    request(`/api/students/${studentId}/sessions`),
  listGoals: (studentId: string): Promise<Goal[]> =>
    request(`/api/students/${studentId}/goals`),
  createGoal: (studentId: string, description: string): Promise<Goal> =>
    request(`/api/students/${studentId}/goals`, {
      method: "POST",
      body: JSON.stringify({ description }),
    }),

  getSession: (sessionId: string): Promise<SessionRecord & { report_id: string | null }> =>
    request(`/api/sessions/${sessionId}`),

  startSession: (studentId: string): Promise<SessionRecord> =>
    request(`/api/sessions/start/${studentId}`, { method: "POST" }),

  // Combined upload + transcribe + generate, since audio is never persisted
  // to disk — it's processed in-memory in one request.
  processSession: async (sessionId: string, blob: Blob): Promise<Report> => {
    const form = new FormData();
    form.append("file", blob, "session.webm");
    return request(`/api/sessions/${sessionId}/process`, { method: "POST", body: form });
  },

  approveSession: (sessionId: string) =>
    request(`/api/sessions/${sessionId}/approve`, { method: "POST" }),

  updateReport: (reportId: string, updates: Partial<Report>): Promise<Report> =>
    request(`/api/reports/${reportId}`, { method: "PUT", body: JSON.stringify(updates) }),

  exportWordUrl: (reportId: string) => `/api/reports/${reportId}/export/word`,
  exportPdfUrl: (reportId: string) => `/api/reports/${reportId}/export/pdf`,
};
