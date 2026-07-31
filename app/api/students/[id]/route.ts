import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query("select * from students where id = $1", [params.id]);
  if (rows.length === 0) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}
