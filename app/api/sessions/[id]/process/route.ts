import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { transcribeAudio, generateReport } from "@/lib/ai";

// Free-tier Vercel functions cap around 60s — this covers most short
// counseling-session clips via Groq's fast Whisper endpoint. Very long
// recordings (many minutes) may need to be split into shorter clips.
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const sessionId = params.id;

  const sessionRes = await query("select * from sessions where id = $1", [sessionId]);
  if (sessionRes.rows.length === 0) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const session = sessionRes.rows[0];

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No audio file provided" }, { status: 400 });

  const audioBuffer = Buffer.from(await file.arrayBuffer());

  // 1. Transcribe (in-memory only — the buffer is never written to disk)
  await query("update sessions set status = 'transcribing' where id = $1", [sessionId]);
  const transcript = await transcribeAudio(audioBuffer, file.name || "session.webm");

  await query(
    "update sessions set transcript_raw = $1, ended_at = now(), status = 'generating' where id = $2",
    [transcript, sessionId]
  );

  // 2. Prior context: most recent previous session's summary + active goals
  const prevReportRes = await query(
    `select r.session_summary from reports r
     join sessions s on s.id = r.session_id
     where s.student_id = $1 and s.id != $2
     order by s.started_at desc limit 1`,
    [session.student_id, sessionId]
  );
  const previousSummary = prevReportRes.rows[0]?.session_summary || "";

  const goalsRes = await query(
    "select description from goals where student_id = $1 and status = 'active'",
    [session.student_id]
  );
  const goalsText = goalsRes.rows.map((g: any) => `- ${g.description}`).join("\n");

  // 3. Generate structured report draft (Groq handles translation inline)
  const ai = await generateReport(transcript, previousSummary, goalsText);

  const insertRes = await query(
    `insert into reports (
      session_id, session_summary, key_topics, student_emotions, observed_behaviors,
      protective_factors, items_to_monitor, soap_note, followup_questions,
      coping_activities, student_handout, parent_summary, teacher_summary, ai_generated_raw
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning *`,
    [
      sessionId,
      ai.session_summary || null,
      ai.key_topics || null,
      ai.student_emotions || null,
      ai.observed_behaviors || null,
      ai.protective_factors || null,
      ai.items_to_monitor || null,
      ai.soap_note || null,
      ai.followup_questions || null,
      ai.coping_activities || null,
      ai.student_handout || null,
      ai.parent_summary || null,
      ai.teacher_summary || null,
      ai._raw || null,
    ]
  );

  await query("update sessions set status = 'ready_for_review' where id = $1", [sessionId]);

  return NextResponse.json(insertRes.rows[0]);
}
