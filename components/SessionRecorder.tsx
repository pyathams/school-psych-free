"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Mic, Square, Loader2 } from "lucide-react";

type Phase = "idle" | "recording" | "processing";

export default function SessionRecorder({ studentId }: { studentId: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const sessionIdRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const router = useRouter();

  async function handleStart() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const session = await api.startSession(studentId);
      sessionIdRef.current = session.id;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;

      setPhase("recording");
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
    } catch (err) {
      setError(
        "Could not access the microphone. Check browser permissions and try again."
      );
    }
  }

  async function handleEnd() {
    const recorder = mediaRecorderRef.current;
    const sessionId = sessionIdRef.current;
    if (!recorder || !sessionId) return;

    if (timerRef.current) clearInterval(timerRef.current);

    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });
    recorder.stop();
    recorder.stream.getTracks().forEach((t) => t.stop());
    await stopped;

    const blob = new Blob(chunksRef.current, { type: "audio/webm" });

    try {
      setPhase("processing");
      const report = await api.processSession(sessionId, blob);
      router.push(`/sessions/${sessionId}?reportId=${report.id}`);
    } catch (err) {
      setError("Something went wrong processing the session. Recording wasn't saved (audio isn't stored) — please start a new session and try again.");
      setPhase("idle");
    }
  }

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col items-center gap-4">
      {phase === "idle" && (
        <button
          onClick={handleStart}
          className="flex items-center gap-2 bg-moss text-canvas px-6 py-3 rounded-full font-medium hover:bg-slate-800 transition-colors"
        >
          <Mic size={18} /> Start session
        </button>
      )}

      {phase === "recording" && (
        <>
          <div className="flex items-center gap-2 text-alert">
            <span className="w-2 h-2 rounded-full bg-alert animate-pulse" />
            <span className="text-sm font-medium">Recording · {formatTime(elapsed)}</span>
          </div>
          <button
            onClick={handleEnd}
            className="flex items-center gap-2 bg-slate-800 text-canvas px-6 py-3 rounded-full font-medium hover:bg-alert transition-colors"
          >
            <Square size={16} /> End session
          </button>
        </>
      )}

      {phase === "processing" && (
        <div className="flex flex-col items-center gap-2 text-slate-600 py-4">
          <Loader2 size={22} className="animate-spin" />
          <p className="text-sm">
            Transcribing and drafting the report — this can take a minute…
          </p>
        </div>
      )}

      {error && <p className="text-sm text-alert text-center">{error}</p>}

      <p className="text-xs text-slate-400 text-center max-w-sm">
        Audio is sent to Groq's API for transcription and is never stored — only the
        resulting text transcript and report are saved.
      </p>
    </div>
  );
}
