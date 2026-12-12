import fs from 'node:fs/promises';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

const root = process.cwd();
const assets = path.join(root, 'ai_course_video_assets');
const notes = JSON.parse(await fs.readFile(path.join(root, 'ai_course_aarav_bitto_notes.json'), 'utf8'));
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Codex';
pptx.subject = 'Free mini-course introducing AI literacy';
pptx.title = 'AI Basics with Aarav and Bitto';
pptx.company = 'CodexSheet';
pptx.lang = 'en-IN';
pptx.theme = {
  headFontFace: 'Segoe UI',
  bodyFontFace: 'Segoe UI',
  lang: 'en-IN',
};

for (let i = 0; i < notes.length; i++) {
  const slide = pptx.addSlide();
  slide.background = { color: 'F5F9FF' };
  slide.addImage({ path: path.join(assets, `scene_${String(i + 1).padStart(2, '0')}.png`), x: 0, y: 0, w: 13.333, h: 7.5 });
  const speakerNote = [
    notes[i].narration,
    notes[i].presenter_note ? `\n${notes[i].presenter_note}` : '',
  ].join('');
  slide.addNotes(speakerNote);
}

await pptx.writeFile({ fileName: path.join(root, 'ai_course_aarav_bitto_source.pptx') });
console.log('Created ai_course_aarav_bitto_source.pptx');
