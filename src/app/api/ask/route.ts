import { NextRequest, NextResponse } from 'next/server';
import { embedTexts, generateAnswer } from '@/lib/openai';
import { searchSimilar } from '@/lib/vector-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed. Use POST with JSON body.' }, { status: 405 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = String(body.question || '');
    const documentId = body.documentId ? String(body.documentId) : undefined;
    if (!question) return NextResponse.json({ error: 'Missing question' }, { status: 400 });

    const [queryEmbedding] = await embedTexts([question]);
    const results = searchSimilar(queryEmbedding, 5, { documentId });
    const context = results.map(r => `[#${r.record.chunkIndex}] ${r.record.text}`).join('\n\n');
    const answer = await generateAnswer(context, question);
    return NextResponse.json({ answer, citations: results.map(r => ({ chunkIndex: r.record.chunkIndex, score: r.score })) });
  } catch (err: any) {
    console.error('Ask error', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}


