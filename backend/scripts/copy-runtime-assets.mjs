import { copyFile, mkdir } from 'node:fs/promises';

const source = new URL('../src/database/data/', import.meta.url);
const target = new URL('../dist/database/data/', import.meta.url);
await mkdir(target, { recursive: true });
for (const file of ['legalRules.json', 'cdcData.json']) {
  await copyFile(new URL(file, source), new URL(file, target));
}
