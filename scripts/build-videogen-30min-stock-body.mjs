import { readFile, writeFile } from 'node:fs/promises';

const body = JSON.parse(await readFile(new URL('../videogen-dsa-30min-body.json', import.meta.url), 'utf8'));
body.visualStyle = { type: 'STOCK' };
body.workflowAgentContext = 'Create a polished approximately 30-minute Hindi educational DSA story video. Preserve the supplied narration verbatim. Use appropriate stock footage of learning, computers, code, puzzles, and problem-solving. Keep the story coherent around Aarav and Bittoo, and show accurate JavaScript code overlays when the narration explains them. Add Hindi captions, gentle music, slow visual pacing, and breathing room at practice moments. Landscape 16:9.';
await writeFile(new URL('../videogen-dsa-30min-stock-body.json', import.meta.url), `${JSON.stringify(body, null, 2)}\n`, 'utf8');
console.log('Created stock-footage body for the 30-minute Hindi DSA render.');
