import dotenv from 'dotenv';
import { createApp } from './app.js';
import { privacyKeys } from './services/privacy/crypto.js';
import { startMessageWorkers } from './services/whatsapp/messageWorkers.js';
import { rootPrisma } from './database/index.js';
import { startRetentionWorker } from './services/privacy/retentionWorker.js';
import { seedMenu } from './database/seeds/menu.js';
import { seedDocumentGuides } from './database/seeds/documentGuides.js';
import { startKnowledgeSeed } from './database/seeds/knowledge.js';

dotenv.config({ path: process.env.DOTENV_CONFIG_PATH || '.env' });

privacyKeys();
const app = createApp();
const PORT: number = Number(process.env.PORT) || 3000;

try {
  await seedMenu();
  await seedDocumentGuides();
} catch (error) {
  console.error('Falha ao carregar o menu e o guia de documentos:', error instanceof Error ? error.name : 'Erro desconhecido');
  await rootPrisma.$disconnect();
  process.exit(1);
}

const stopKnowledgeSeed = startKnowledgeSeed();
const stopWorkers = startMessageWorkers();
const stopRetention = startRetentionWorker();
const server = app.listen(PORT, async () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
let stopping = false;
const shutdown = () => {
  if (stopping) return; stopping = true;
  const closed = new Promise<void>(resolve => server.close(() => resolve()));
  const deadline = setTimeout(() => process.exit(1), 20_000); deadline.unref();
  void Promise.allSettled([closed, stopWorkers(), stopRetention(), stopKnowledgeSeed()]).then(() => rootPrisma.$disconnect()).then(() => { clearTimeout(deadline); process.exit(0); });
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
