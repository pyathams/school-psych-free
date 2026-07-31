import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  await query(
    "update sessions set reviewed_by_psychologist = true, status = 'saved' where id = $1",
    [params.id]
  );
  await query(
    "update reports set edited_by_psychologist = true where session_id = $1",
    [params.id]
  );
  return NextResponse.json({ status: "saved" });
}
