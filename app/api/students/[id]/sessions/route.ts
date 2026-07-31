import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query(
    "select id, student_id, started_at, ended_at, status, reviewed_by_psychologist from sessions where student_id = $1 order by started_at desc",
    [params.id]
  );
  return NextResponse.json(rows);
}
