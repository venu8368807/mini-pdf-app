import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromPdf, chunkText } from '@/lib/pdf';
import { embedTexts } from '@/lib/openai';
import { upsertDocumentVectors } from '@/lib/vector-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed. Use POST with multipart/form-data.' }, { status: 405 });
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const documentId = (form.get('documentId') as string) || crypto.randomUUID();
    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await extractTextFromPdf(buffer);
    if (!text || text.length < 10) {
      return NextResponse.json({ error: 'Failed to extract text from PDF' }, { status: 400 });
    }
    const chunks = chunkText(text, { chunkSize: 800, chunkOverlap: 150 });
    const embeddings = await embedTexts(chunks);

    const vectors = chunks.map((text, idx) => ({ documentId, chunkIndex: idx, text, embedding: embeddings[idx] }));
    upsertDocumentVectors(documentId, vectors);

    return NextResponse.json({ documentId, chunks: chunks.length });
  } catch (err: any) {
    console.error('Upload error', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}


