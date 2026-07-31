/**
 * Free-tier AI via Groq (https://console.groq.com — free API key, no card required).
 *
 * Replaces the local faster-whisper + Ollama setup:
 *  - transcribeAudio(): Groq-hosted Whisper large-v3-turbo
 *  - generateReport(): Groq-hosted Llama 3.3 70B, which also handles the
 *    Indonesian/English translation step inline (no separate translation
 *    call needed) via the prompt instructions below.
 *
 * PRIVACY NOTE: audio and transcript text are sent to Groq's API for
 * processing. Audio itself is never written to disk anywhere in this
 * app — it's transcribed in-memory and discarded immediately after.
 */

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

export async function transcribeAudio(audioBuffer: Buffer, filename: string): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([audioBuffer]), filename);
  form.append("model", "whisper-large-v3-turbo");
  // Not pinning `language` lets Whisper auto-detect Indonesian, English, or
  // code-switched speech within the same session.

  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Groq transcription failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return data.text as string;
}

const SYSTEM_PROMPT = `You are a documentation assistant for a school psychologist.
You help organize a counseling session transcript into professional, editable
documentation. You are NOT a clinician and you do not make clinical decisions.

The transcript you receive may be in Indonesian, English, or a mix of both.
Translate and write your entire output in clear, professional English.

STRICT RULES YOU MUST FOLLOW:
- Never diagnose any mental health condition or disorder.
- Never assess or state a level of suicide, self-harm, or safety risk.
- Never make a clinical recommendation or clinical decision.
- Your output is a first draft only; a licensed school psychologist will
  review and edit every section before it is used.
- Under "items_to_monitor", describe only observable patterns in the
  student's own words/behavior, never a diagnostic label or risk rating.
- Keep "student_handout", "parent_summary", and "teacher_summary" in plain,
  warm, non-clinical language appropriate for their audience.

Respond with ONLY a JSON object with exactly these keys (no markdown fences,
no commentary outside the JSON):
{
  "session_summary": "...", "key_topics": "...", "student_emotions": "...",
  "observed_behaviors": "...", "protective_factors": "...",
  "items_to_monitor": "...", "soap_note": "...",
  "followup_questions": "...", "coping_activities": "...",
  "student_handout": "...", "parent_summary": "...", "teacher_summary": "..."
}`;

export async function generateReport(
  transcript: string,
  previousSummary: string = "",
  activeGoals: string = ""
): Promise<Record<string, string>> {
  let context = "";
  if (previousSummary) context += `\nPrevious session summary (for context only):\n${previousSummary}\n`;
  if (activeGoals) context += `\nActive goals (for context only):\n${activeGoals}\n`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `${context}\nSession transcript:\n"""${transcript}"""` },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq report generation failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const raw = data.choices[0].message.content as string;

  let parsed: Record<string, string>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = { session_summary: raw };
  }
  parsed._raw = raw;
  return parsed;
}
