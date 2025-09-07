import fs from 'node:fs';
import path from 'node:path';

export type VectorRecord = {
  id: string;
  documentId: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
};

export type SearchResult = {
  record: VectorRecord;
  score: number;
};

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'vectors.json');

function ensureStore(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) fs.writeFileSync(STORE_FILE, JSON.stringify({ records: [] }, null, 2));
}

function loadStore(): { records: VectorRecord[] } {
  ensureStore();
  const content = fs.readFileSync(STORE_FILE, 'utf-8');
  return JSON.parse(content) as { records: VectorRecord[] };
}

function saveStore(data: { records: VectorRecord[] }): void {
  ensureStore();
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function upsertDocumentVectors(documentId: string, vectors: Omit<VectorRecord, 'id'>[]): void {
  const store = loadStore();
  const withoutDoc = store.records.filter(r => r.documentId !== documentId);
  const withIds: VectorRecord[] = vectors.map((v, i) => ({ ...v, id: `${documentId}:${i}` }));
  saveStore({ records: [...withoutDoc, ...withIds] });
}

export function deleteDocumentVectors(documentId: string): void {
  const store = loadStore();
  saveStore({ records: store.records.filter(r => r.documentId !== documentId) });
}

export function searchSimilar(queryEmbedding: number[], topK: number, filter?: { documentId?: string }): SearchResult[] {
  const store = loadStore();
  const records = filter?.documentId ? store.records.filter(r => r.documentId === filter.documentId) : store.records;
  const results: SearchResult[] = records.map(r => ({ record: r, score: cosineSimilarity(queryEmbedding, r.embedding) }));
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

export function listDocuments(): string[] {
  const store = loadStore();
  return Array.from(new Set(store.records.map(r => r.documentId)));
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb) || 1;
  return dot / denom;
}


