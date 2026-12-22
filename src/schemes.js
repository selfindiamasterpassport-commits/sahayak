import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(here, '..', 'data');

export const DEFAULT_SCHEMES_PATH = path.join(dataDir, 'schemes.json');
export const QUESTIONS_PATH = path.join(dataDir, 'questions.json');
export const DOCUMENTS_PATH = path.join(dataDir, 'documents.json');

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function loadSchemes(file = DEFAULT_SCHEMES_PATH) {
  const schemes = readJson(file);
  if (!Array.isArray(schemes)) throw new Error('schemes.json must contain an array');
  for (const s of schemes) {
    if (!s.id || !s.name || !Array.isArray(s.rules)) {
      throw new Error(`Invalid scheme entry: ${JSON.stringify(s).slice(0, 80)}`);
    }
  }
  return schemes;
}

export function loadQuestions(file = QUESTIONS_PATH) {
  const doc = readJson(file);
  if (!Array.isArray(doc.sections)) throw new Error('questions.json must contain a sections array');
  return doc;
}

export function loadDocuments(file = DOCUMENTS_PATH) {
  const docs = readJson(file);
  if (!Array.isArray(docs)) throw new Error('documents.json must contain an array');
  return docs;
}

// Flatten question sections into the order they should be asked.
export function questionList(questionsDoc) {
  return questionsDoc.sections.flatMap((s) => s.questions ?? []);
}
