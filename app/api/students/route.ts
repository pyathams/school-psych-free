import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  const { rows } = await query("select * from students order by name asc");
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { rows } = await query(
    `insert into students (name, age, grade_class, school) values ($1, $2, $3, $4) returning *`,
    [body.name, body.age ?? null, body.grade_class ?? null, body.school ?? null]
  );
  return NextResponse.json(rows[0]);
}
