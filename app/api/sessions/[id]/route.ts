import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query("select * from sessions where id = $1", [params.id]);
  if (rows.length === 0) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const session = rows[0];

  const reportRows = await query("select id from reports where session_id = $1", [params.id]);
  const report_id = reportRows.rows[0]?.id ?? null;

  return NextResponse.json({ ...session, report_id });
}
