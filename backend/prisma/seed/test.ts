import { pathToFileURL } from 'node:url';
import { prisma } from '../../src/database/index.js';
import { seedKnowledge } from '../../src/database/seeds/knowledge.js';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedKnowledge().then(inserted => console.info(`Artigos adicionados: ${inserted}.`))
    .catch(error => {
      console.error('Falha ao carregar o CDC:', error instanceof Error ? error.name : 'Erro desconhecido');
      process.exitCode = 1;
    }).finally(() => prisma.$disconnect());
}
