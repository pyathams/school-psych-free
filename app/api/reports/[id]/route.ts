import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

const EDITABLE_FIELDS = [
  "session_summary", "key_topics", "student_emotions", "observed_behaviors",
  "protective_factors", "items_to_monitor", "soap_note", "followup_questions",
  "coping_activities", "student_handout", "parent_summary", "teacher_summary",
];

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query("select * from reports where id = $1", [params.id]);
  if (rows.length === 0) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const updates = EDITABLE_FIELDS.filter((f) => f in body);
  if (updates.length === 0) {
    const { rows } = await query("select * from reports where id = $1", [params.id]);
    return NextResponse.json(rows[0]);
  }

  const setClause = updates.map((f, i) => `${f} = $${i + 2}`).join(", ");
  const values = updates.map((f) => body[f]);

  const { rows } = await query(
    `update reports set ${setClause}, edited_by_psychologist = true, updated_at = now() where id = $1 returning *`,
    [params.id, ...values]
  );
  if (rows.length === 0) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}
