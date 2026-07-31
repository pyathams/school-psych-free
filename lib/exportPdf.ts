import PDFDocument from "pdfkit";

const SECTION_ORDER: [string, string][] = [
  ["session_summary", "Session Summary"],
  ["key_topics", "Key Topics"],
  ["student_emotions", "Student Emotions"],
  ["observed_behaviors", "Observed Behaviors"],
  ["protective_factors", "Protective Factors"],
  ["items_to_monitor", "Items to Monitor"],
  ["soap_note", "SOAP Note"],
  ["followup_questions", "Suggested Follow-up Questions"],
  ["coping_activities", "Suggested Coping Activities"],
  ["student_handout", "Student Handout"],
  ["parent_summary", "Parent Summary"],
  ["teacher_summary", "Teacher Summary"],
];

export function buildPdfReport(
  report: Record<string, any>,
  studentName: string,
  sessionDate: Date
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 54 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).text(`Counseling Session Report — ${studentName}`, { underline: false });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor("#555").text(`Session Date: ${sessionDate.toLocaleString()}`, { italics: true } as any);
    doc.text(
      "This report was drafted with AI assistance and reviewed/approved by the school psychologist prior to export."
    );
    doc.fillColor("#000");
    doc.moveDown(1);

    for (const [key, heading] of SECTION_ORDER) {
      const content = report[key];
      if (!content) continue;
      doc.fontSize(13).text(heading, { underline: true });
      doc.moveDown(0.2);
      doc.fontSize(10.5).text(String(content), { align: "left" });
      doc.moveDown(0.8);
    }

    doc.end();
  });
}
