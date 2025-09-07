import pdfParse from 'pdf-parse';

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const result = await pdfParse(buffer);
  const text = result.text || '';
  return normalizeWhitespace(text);
}

export function chunkText(text: string, options?: { chunkSize?: number; chunkOverlap?: number }): string[] {
  const chunkSize = options?.chunkSize ?? 800;
  const chunkOverlap = options?.chunkOverlap ?? 150;
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let start = 0;
  while (start < words.length) {
    const end = Math.min(words.length, start + chunkSize);
    chunks.push(words.slice(start, end).join(' '));
    if (end === words.length) break;
    start = Math.max(0, end - chunkOverlap);
  }
  return chunks.filter(c => c.trim().length > 0);
}

function normalizeWhitespace(input: string): string {
  return input.replace(/[\r\t]+/g, ' ').replace(/[ ]{2,}/g, ' ').replace(/\n{2,}/g, '\n').trim();
}


