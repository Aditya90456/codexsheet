import { readFile, writeFile } from 'node:fs/promises';

const sourcePath = new URL('../videogen-dsa-30min-body.json', import.meta.url);
const extensionPath = new URL('../videogen-dsa-1hr-extension.txt', import.meta.url);
const outputPath = new URL('../videogen-dsa-1hr-body.json', import.meta.url);

const body = JSON.parse(await readFile(sourcePath, 'utf8'));
const extension = (await readFile(extensionPath, 'utf8')).trim();
body.script = `${body.script.trim()}\n\n${extension}`;
body.voiceSpeed = 0.82;
body.visualPacing = 'SLOW';
body.visualStyle = { type: 'STOCK' };
body.workflowAgentContext = 'Create a cohesive approximately one-hour Hindi educational course video from the supplied narration. Preserve the entire script verbatim and use the chapter breaks as section transitions. Use suitable stock footage of young people learning, computers, code, puzzles, and problem-solving to support the story. Alternate these scenes with clear browser-based JavaScript editor demonstrations; keep any displayed code accurate, large, and readable. Cover the Two Sum Map approach, sorted two-pointer pair sum, fixed and variable sliding windows, unique substring, frequency counting, anagram checking, and prefix-sum Map walkthrough. Add Hindi captions, gentle background music, slow visual pacing, and brief breathing room at practice prompts. Landscape 16:9.';

await writeFile(outputPath, `${JSON.stringify(body, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  outputPath: outputPath.pathname,
  scriptWords: body.script.split(/\s+/u).filter(Boolean).length,
  scriptCharacters: body.script.length,
  voiceSpeed: body.voiceSpeed,
}, null, 2));
