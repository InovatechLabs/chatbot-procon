import { pathToFileURL } from 'node:url';
import { prisma } from '../../src/database/index.js';
import { seedMenu } from '../../src/database/seeds/menu.js';

export { buildMenu, seedMenu } from '../../src/database/seeds/menu.js';
export type { SeedStep, SeedOption } from '../../src/database/seeds/menu.js';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedMenu().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
}
