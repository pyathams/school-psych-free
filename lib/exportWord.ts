import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";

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

export async function buildWordReport(
  report: Record<string, any>,
  studentName: string,
  sessionDate: Date
): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: `Counseling Session Report — ${studentName}`,
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Session Date: ${sessionDate.toLocaleString()}`, italics: true }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "This report was drafted with AI assistance and reviewed/approved by the school psychologist prior to export.",
          italics: true,
        }),
      ],
    }),
    new Paragraph({ text: "" }),
  ];

  for (const [key, heading] of SECTION_ORDER) {
    const content = report[key];
    if (!content) continue;
    children.push(new Paragraph({ text: heading, heading: HeadingLevel.HEADING_2 }));
    for (const line of String(content).split("\n")) {
      children.push(new Paragraph({ text: line }));
    }
  }

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}
