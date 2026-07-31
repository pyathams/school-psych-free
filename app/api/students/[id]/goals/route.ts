import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query("select * from goals where student_id = $1 order by created_at asc", [params.id]);
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { rows } = await query(
    "insert into goals (student_id, description) values ($1, $2) returning *",
    [params.id, body.description]
  );
  return NextResponse.json(rows[0]);
}
