import { prisma } from '../index.js';
import { DOCUMENT_GUIDES } from '../../services/documents/documentGuides.js';

export async function seedDocumentGuides() {
  await prisma.documentGuide.createMany({ data: DOCUMENT_GUIDES, skipDuplicates: true });
}
