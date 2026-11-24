import { prisma } from '../../src/database/index.js';
import { pathToFileURL } from 'node:url';
import { seedDocumentGuides } from '../../src/database/seeds/documentGuides.js';

export { seedDocumentGuides } from '../../src/database/seeds/documentGuides.js';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDocumentGuides().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
}
