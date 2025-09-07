import OpenAI from 'openai';

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });
  return response.data.map(e => e.embedding as number[]);
}

export async function generateAnswer(context: string, question: string): Promise<string> {
  const system = 'You are a helpful assistant. Use ONLY the provided context to answer. If the answer is not in the context, say you do not know.';
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: system },
    { role: 'user', content: `Context:\n${context}\n\nQuestion: ${question}` },
  ];
  const chat = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.2,
    messages,
  });
  return chat.choices[0]?.message?.content ?? '';
}


