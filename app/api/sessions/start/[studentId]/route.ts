import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: { studentId: string } }) {
  const { rows } = await query(
    "insert into sessions (student_id, status) values ($1, 'recording') returning *",
    [params.studentId]
  );
  return NextResponse.json(rows[0]);
}
