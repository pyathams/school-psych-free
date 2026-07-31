import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { buildWordReport } from "@/lib/exportWord";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await query(
    `select r.*, s.started_at, st.name as student_name
     from reports r
     join sessions s on s.id = r.session_id
     join students st on st.id = s.student_id
     where r.id = $1`,
    [params.id]
  );
  if (rows.length === 0) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  const row = rows[0];

  const buffer = await buildWordReport(row, row.student_name, new Date(row.started_at));

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${row.student_name.replace(/\s+/g, "_")}_session_report.docx"`,
    },
  });
}
