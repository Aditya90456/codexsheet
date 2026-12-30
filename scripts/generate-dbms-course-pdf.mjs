import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "src/dbms-course-data.json"), "utf8"));
const destination = path.join(root, "public/dbms-daily-assignments-and-notes.pdf");

const ascii = (value) => String(value)
  .replaceAll("→", "->")
  .replaceAll("–", "-")
  .replaceAll("—", "-")
  .replaceAll("’", "'")
  .replaceAll("‘", "'")
  .replaceAll("“", '"')
  .replaceAll("”", '"')
  .replaceAll("×", "x")
  .normalize("NFKD")
  .replace(/[^\x20-\x7E]/g, "");

const escapePdf = (value) => ascii(value).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
const wrap = (value, limit = 88) => {
  const words = ascii(value).split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (current && `${current} ${word}`.length > limit) {
      lines.push(current);
      current = word;
    } else current = current ? `${current} ${word}` : word;
  }
  if (current) lines.push(current);
  return lines;
};

function makePage({ eyebrow, title, subtitle = "", blocks = [] }, pageNumber) {
  const commands = [
    "0.055 0.071 0.114 rg 0 0 612 792 re f",
    "0.62 0.59 1 rg 44 743 4 24 re f",
    `BT /F2 9 Tf 58 755 Td (${escapePdf(eyebrow.toUpperCase())}) Tj ET`,
    `BT /F2 22 Tf 44 705 Td (${escapePdf(title)}) Tj ET`,
  ];
  let y = 681;
  if (subtitle) {
    for (const line of wrap(subtitle, 91)) {
      commands.push(`BT /F1 10 Tf 44 ${y} Td (${escapePdf(line)}) Tj ET`);
      y -= 14;
    }
    y -= 7;
  }
  for (const block of blocks) {
    if (block.type === "heading") {
      y -= 8;
      commands.push(`BT /F2 13 Tf 44 ${y} Td (${escapePdf(block.text)}) Tj ET`);
      y -= 20;
    } else if (block.type === "field") {
      commands.push(`BT /F2 9 Tf 48 ${y} Td (${escapePdf(block.label)}) Tj ET`);
      y -= 17;
    } else {
      const prefix = block.type === "bullet" ? "- " : "";
      for (const line of wrap(`${prefix}${block.text}`, block.type === "bullet" ? 82 : 88)) {
        commands.push(`BT /F1 10 Tf 48 ${y} Td (${escapePdf(line)}) Tj ET`);
        y -= 14;
      }
      y -= block.type === "bullet" ? 5 : 4;
    }
  }
  commands.push("0.22 0.25 0.33 RG 44 42 m 568 42 l S");
  commands.push(`BT /F1 8 Tf 44 27 Td (CODEXSHEET DBMS COURSE - FREE VIDEO REFERENCE - RS. 100 COURSE) Tj ET`);
  commands.push(`BT /F1 8 Tf 550 27 Td (${pageNumber}) Tj ET`);
  return commands.join("\n");
}

const pages = [];
pages.push(makePage({
  eyebrow: "CODEXSHEET LEARN / DBMS",
  title: "DBMS Notes + 30-Day Assignments",
  subtitle: "A practical, original study companion. The linked reference video is free to watch; this CodexSheet course is priced at Rs. 100.",
  blocks: [
    { type: "heading", text: "How to use this workbook" },
    { type: "bullet", text: "Study one notes section, then complete that day's task in a notebook or SQL editor." },
    { type: "bullet", text: "Write assumptions beside your answers. Database questions often depend on the rules you choose." },
    { type: "bullet", text: "At the end of each week, review earlier work and correct it before adding new topics." },
    { type: "heading", text: "Course map" },
    ...data.modules.map((module) => ({ type: "bullet", text: `${module.id}. ${module.title} - ${module.summary}` })),
    { type: "field", label: "Name: __________________________________________    Start date: __________________" },
    { type: "heading", text: "Reference video" },
    { type: "bullet", text: "Open the supplied YouTube video from the course page. It is free to watch; this workbook is an independent study guide." },
  ],
}, 1));

for (const module of data.modules) {
  pages.push(makePage({
    eyebrow: `NOTES / MODULE ${module.id}`,
    title: module.title,
    subtitle: module.summary,
    blocks: module.notes.map((text) => ({ type: "bullet", text })),
  }, pages.length + 1));
}

for (let index = 0; index < data.assignments.length; index += 3) {
  const set = data.assignments.slice(index, index + 3);
  const first = set[0].day;
  const last = set.at(-1).day;
  pages.push(makePage({
    eyebrow: "DAILY PRACTICE / 30 DAYS",
    title: `Assignment days ${String(first).padStart(2, "0")}-${String(last).padStart(2, "0")}`,
    subtitle: "Suggested pace: one focused session each day. Show your reasoning, not only the final answer.",
    blocks: set.flatMap((assignment) => [
      { type: "heading", text: `Day ${String(assignment.day).padStart(2, "0")} - ${assignment.title}` },
      { type: "text", text: assignment.task },
      { type: "field", label: "Done: [ ]    Questions / corrections: ______________________________________________" },
    ]),
  }, pages.length + 1));
}

const objects = [];
const pageObjectIds = pages.map((_, index) => 6 + index * 2);
objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
objects[2] = `<< /Type /Pages /Count ${pages.length} /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] >>`;
objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>";
pages.forEach((content, index) => {
  const pageId = 6 + index * 2;
  const streamId = pageId + 1;
  const stream = `${content}\n`;
  objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${streamId} 0 R >>`;
  objects[streamId] = `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}endstream`;
});

const pdfParts = ["%PDF-1.4\n%CODEXSHEET\n"];
const offsets = [0];
let byteOffset = Buffer.byteLength(pdfParts[0], "ascii");
for (let id = 1; id < objects.length; id += 1) {
  const object = `${id} 0 obj\n${objects[id]}\nendobj\n`;
  offsets[id] = byteOffset;
  pdfParts.push(object);
  byteOffset += Buffer.byteLength(object, "ascii");
}
const xrefOffset = byteOffset;
const xref = [`xref\n0 ${objects.length}\n`, "0000000000 65535 f \n"];
for (let id = 1; id < objects.length; id += 1) xref.push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
xref.push(`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
pdfParts.push(xref.join(""));
fs.writeFileSync(destination, Buffer.from(pdfParts.join(""), "ascii"));
console.log(`Wrote ${destination} (${pages.length} pages)`);
