import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { z } from 'zod';
import { prisma } from '../index.js';
import { getEmbedding } from '../../services/ollama/ollamaClient.js';

const corpus = new URL('../data/cdcData.json', import.meta.url);
const articleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  keywords: z.array(z.string()).default([]),
  distincao: z.string().nullish(),
});

export async function seedKnowledge(signal?: AbortSignal) {
  const articles = z.array(articleSchema).parse(JSON.parse(await readFile(corpus, 'utf8')));
  const existing = await prisma.knowledgeBase.findMany({ select: { title: true } });
  const titles = new Set(existing.map(article => article.title));
  let inserted = 0;
  for (const article of articles) {
    signal?.throwIfAborted();
    if (titles.has(article.title)) continue;

    const embedding = await getEmbedding(article.content, signal);
    if (!Array.isArray(embedding) || embedding.length !== 1024 || !embedding.every(Number.isFinite)) {
      throw new TypeError('O seed do CDC exige embeddings de 1024 dimensões com valores finitos.');
    }
    signal?.throwIfAborted();
    const vector = `[${embedding.join(',')}]`;
    const distincao = article.distincao ?? null;
    // Gera o vetor fora da transação. O lock protege apenas a verificação e a inserção.
    inserted += await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(19781119, 21)::text`;
      return tx.$executeRaw`
        INSERT INTO "KnowledgeBase" (id, title, content, keywords, distincao, embedding)
        SELECT ${randomUUID()}, ${article.title}, ${article.content},
          ARRAY(SELECT jsonb_array_elements_text(${JSON.stringify(article.keywords)}::jsonb)), ${distincao}, ${vector}::vector
        WHERE NOT EXISTS (SELECT 1 FROM "KnowledgeBase" WHERE title = ${article.title})
      `;
    });
    titles.add(article.title);
  }
  return inserted;
}

export function startKnowledgeSeed() {
  const controller = new AbortController();
  const { signal } = controller;
  const finished = (async () => {
    while (!signal.aborted) {
      try {
        const inserted = await seedKnowledge(signal);
        console.info(`Carga inicial do CDC verificada. Artigos adicionados: ${inserted}.`);
        return;
      } catch (error) {
        if (signal.aborted) return;
        const reason = error instanceof TypeError ? error.message : error instanceof Error ? error.name : 'Erro desconhecido';
        console.warn(`Carga inicial do CDC incompleta (${reason}). Confira o banco e o Ollama. Nova tentativa em 30 segundos.`);
      }
      await delay(30_000, undefined, { signal, ref: false }).catch(() => {});
    }
  })();
  return async () => {
    controller.abort();
    await finished;
  };
}
