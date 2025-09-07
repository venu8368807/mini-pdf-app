Mini PDF Q&A App (Next.js + OpenAI)

Setup

1) Requirements
- Node 18+
- An OpenAI API key

2) Install

```bash
npm install
```

3) Configure env

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`.

4) Run

```bash
npm run dev
```

Usage

1) Open `http://localhost:3000`.
2) Upload a PDF. The server extracts text, chunks, embeds, and stores locally under `data/vectors.json`.
3) Ask a question. The app embeds your query, retrieves top chunks, and answers with RAG.

Approach

- PDF text is extracted server-side using `pdf-parse`.
- The text is split into overlapping chunks.
- Embeddings are generated via OpenAI `text-embedding-3-small`.
- A simple local JSON vector store persists vectors per document id.
- Questions embed the query, retrieve top-k chunks via cosine similarity, and call a chat model (`gpt-4o-mini`) with the retrieved context.

Security Notes

- API routes run on the server and require an API key in server env.
- This demo uses a local JSON store and is not multi-user hardened.

Notes

- If you deploy, replace the JSON vector store with a managed vector DB (e.g., Pinecone, Weaviate, Pgvector).
- For larger PDFs, adjust chunking in `src/lib/pdf.ts`.
- Models used: `text-embedding-3-small` for embeddings, `gpt-4o-mini` for answers.


